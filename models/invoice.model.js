const sql = require("mssql");
const getDb = require("../config/database.config");

module.exports.findAllProductInvoices = async () => {
  const db = await getDb();
  const result = await db.request().query(`
        SELECT *
        FROM Invoice AS I
        JOIN Customer AS C
            ON I.customer_id = C.customer_id
        JOIN Staff AS S
            ON I.staff_id = S.staff_id
        JOIN Branch AS B
            ON I.branch_id = B.branch_id
        WHERE I.invoice_type = 'product'
    `);
  return result.recordset;
};

module.exports.findAllInvoiceProducts = async (invoiceId) => {
  try {
    const db = await getDb();
    const result = await db
      .request()
      .input("InvoiceId", sql.Int, invoiceId)
      .execute("sp_GetProductInvoiceDetail");

    return result.recordset;
  } catch (error) {
    throw error;
  }
};

module.exports.findInvoicePagination = async (page, limit, invoice_type, filters = {}) => {
  const db = await getDb();

  const request = db.request();

  // Các tham số cơ bản
  request.input("Page", sql.Int, page);
  request.input("Limit", sql.Int, limit);
  request.input("invoice_type", sql.VarChar, invoice_type);

  // Các tham số lọc (filters)
  // Lưu ý: Nếu filters.keyword null hoặc undefined, SQL sẽ nhận NULL
  request.input("SearchText", sql.NVarChar, filters.keyword || null);
  request.input("BranchId", sql.VarChar, filters.branch_id || null);
  request.input("Status", sql.NVarChar, filters.invoice_status || null);
  
  // Xử lý Date: đảm bảo đúng kiểu DateTime của SQL
  request.input("StartDate", sql.DateTime, filters.start_date || null);
  request.input("EndDate", sql.DateTime, filters.end_date || null);

  const result = await request.execute("sp_GetInvoicePagination");

  return {
    invoices: result.recordsets[0], // Danh sách kết quả
    total: result.recordsets[1][0].Total, // Tổng số lượng
  };
};

module.exports.getExamInvoiceDetail = async (invoiceId) => {
  try {
    const db = await getDb();
    const result = await db
      .request()
      .input("InvoiceId", sql.Int, invoiceId)
      .execute("sp_GetInvoiceDetail_Exam");

    // recordsets[0] là thông tin chung, recordsets[1] là danh sách dịch vụ
    return {
      info: result.recordsets[0][0],
      items: result.recordsets[1],
    };
  } catch (error) {
    throw error;
  }
};

module.exports.getInoculationInvoiceDetail = async (invoiceId) => {
  try {
    const db = await getDb();
    const result = await db
      .request()
      .input("InvoiceId", sql.Int, invoiceId)
      .execute("sp_GetInvoiceDetail_Inoculation");

    // recordsets[0] là thông tin chung, recordsets[1] là danh sách dịch vụ
    return {
      info: result.recordsets[0][0],
      items: result.recordsets[1],
    };
  } catch (error) {
    throw error;
  }
};

module.exports.updateInvoicePayment = async (data) => {
  try {
    const db = await getDb();
    await db
      .request()
      .input("InvoiceId", sql.Int, data.id)
      .input("StaffId", sql.Int, data.staffId)
      .input("PaymentMethod", sql.NVarChar(20), data.paymentMethod)
      .input("Status", sql.VarChar(20), data.status).query(`
        UPDATE Invoice 
        SET staff_id = @StaffId,
            payment_method = @PaymentMethod,
            invoice_status = @Status
        WHERE invoice_id = @InvoiceId
      `);
    return true;
  } catch (error) {
    throw error;
  }
};

module.exports.updateInvoicePaymentInoculation = async (data) => {
  try {
    const db = await getDb();

    // NOTE: status nên thống nhất 'paid' | 'pending' | 'cancelled'
    const status = (data.status || "").trim();

    const result = await db
      .request()
      .input("InvoiceId", sql.Int, Number(data.id))
      .input("StaffId", sql.Int, data.staffId ? Number(data.staffId) : null)
      .input("PaymentMethod", sql.NVarChar(20), data.paymentMethod || null)
      .input("Status", sql.VarChar(20), status).query(`
        BEGIN TRY
          BEGIN TRANSACTION;

          -- 1) Check invoice tồn tại + đúng loại inoculation
          IF NOT EXISTS (
            SELECT 1
            FROM Invoice
            WHERE invoice_id = @InvoiceId
              AND invoice_type = 'inoculation'
          )
          BEGIN
            RAISERROR (N'Hóa đơn tiêm không tồn tại hoặc không đúng loại inoculation.', 16, 1);
          END

          -- 2) Validate status
          IF (@Status NOT IN ('paid', 'pending', 'cancelled'))
          BEGIN
            RAISERROR (N'Trạng thái không hợp lệ.', 16, 1);
          END

          DECLARE @BranchId VARCHAR(10);
          SELECT @BranchId = branch_id
          FROM Invoice
          WHERE invoice_id = @InvoiceId;

          -- 3) Nếu paid -> bắt buộc có staff
          IF (@Status = 'paid' AND (@StaffId IS NULL OR @StaffId = 0))
          BEGIN
            RAISERROR (N'Vui lòng chọn nhân viên thu ngân trước khi thanh toán.', 16, 1);
          END

          -- 4) Nếu có staff -> staff phải đang làm ở đúng chi nhánh invoice (end_date IS NULL)
          IF (@StaffId IS NOT NULL AND @StaffId <> 0)
          BEGIN
            IF NOT EXISTS (
              SELECT 1
              FROM TransferHistory th
              WHERE th.staff_id = @StaffId
                AND th.branch_id = @BranchId
                AND th.end_date IS NULL
            )
            BEGIN
              RAISERROR (N'Nhân viên không thuộc chi nhánh của hóa đơn (không có lịch sử làm việc đang hiệu lực).', 16, 1);
              RETURN;
            END
          END

          -- 5) Update
          UPDATE Invoice
          SET staff_id = NULLIF(@StaffId, 0),
              payment_method = @PaymentMethod,
              invoice_status = @Status
          WHERE invoice_id = @InvoiceId
            AND invoice_type = 'inoculation';

          COMMIT TRANSACTION;

          SELECT 1 AS Success, N'Cập nhật hóa đơn tiêm thành công!' AS Message;
        END TRY
        BEGIN CATCH
          IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
          SELECT 0 AS Success, ERROR_MESSAGE() AS Message;
        END CATCH
      `);

    // result.recordset[0] => {Success, Message}
    return result.recordset?.[0] || { Success: 0, Message: "Unknown error" };
  } catch (error) {
    throw error;
  }
};

/**
 * Tạo hóa đơn mua sản phẩm
 * @param {Object} invoiceData - Thông tin hóa đơn
 * @returns {Promise<number>} Invoice ID vừa tạo
 */
module.exports.createProductInvoice = async function (invoiceData) {
  try {
    const db = await getDb();

    // Chuyển products array thành JSON string
    const productsJson = JSON.stringify(invoiceData.products);

    const result = await db
      .request()
      .input("customer_id", sql.Int, invoiceData.customer_id)
      .input("staff_id", sql.Int, invoiceData.staff_id || null)
      .input("branch_id", sql.VarChar(10), invoiceData.branch_id)
      .input("payment_method", sql.NVarChar(20), invoiceData.payment_method)
      .input("invoice_status", sql.NVarChar(20), invoiceData.invoice_status)
      .input("total_price", sql.Decimal(15, 2), invoiceData.total_price)
      .input("products", sql.NVarChar(sql.MAX), productsJson)
      .execute("sp_CreateProductInvoice");

    return result.recordset[0].invoice_id;
  } catch (error) {
    console.error("Error in createProductInvoice:", error);
    throw error;
  }
};

module.exports.getUserInvoices = async (
  userId,
  page = 1,
  limit = 10,
  invoiceType = null
) => {
  try {
    const db = await getDb();
    const result = await db
      .request()
      .input("Page", sql.Int, page)
      .input("Limit", sql.Int, limit)
      .input("user_id", sql.Int, userId)
      .input("invoice_type", sql.VarChar(20), invoiceType) // Có thể truyền null để lấy tất cả
      .execute("sp_GetInvoicesByCustomerPagination");

    const invoices = result.recordsets[0];
    const totalCount = result.recordsets[1][0]
      ? result.recordsets[1][0].Total
      : 0;

    return {
      data: invoices,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: totalCount,
        totalPages: Math.ceil(totalCount / limit),
      },
    };
  } catch (error) {
    throw error;
  }
};

/**
 * Update shot status for a specific shot in InoculationPackageShot
 * @param {Object} data - Shot information
 * @param {number} data.invoiceId - Invoice ID
 * @param {number} data.no - Detail number
 * @param {number} data.vaccineId - Vaccine ID
 * @param {number} data.petId - Pet ID
 * @param {string} data.newStatus - New status ('done', 'scheduled', 'available', 'pending')
 * @returns {Promise<Object>} Result with Success and Message
 */
module.exports.updateShotStatus = async (data) => {
  try {
    const db = await getDb();
    const result = await db
      .request()
      .input("InvoiceId", sql.Int, data.invoiceId)
      .input("No", sql.Int, data.no)
      .input("VaccineId", sql.Int, data.vaccineId)
      .input("PetId", sql.Int, data.petId)
      .input("NewStatus", sql.NVarChar(20), data.newStatus)
      .execute("sp_UpdateShotStatus");

    return result.recordset?.[0] || { Success: 0, Message: "Unknown error" };
  } catch (error) {
    throw error;
  }
};

