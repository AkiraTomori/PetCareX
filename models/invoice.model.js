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
  const db = await getDb();

  const result = await db
    .request()
    .input("invoiceId", sql.Int, invoiceId)
    .query(`
      SELECT
        -- ProductInvoiceDetail
        PID.invoice_id,
        PID.no,
        PID.quantity,

        -- Invoice
        I.created_at,
        I.payment_method,
        I.invoice_status,
        I.total_price,
        I.invoice_type,

        -- Customer
        C.customer_id,
        C.full_name       AS customer_full_name,
        C.phone_number    AS customer_phone_number,
        CA.email          AS customer_email,

        -- Staff
        S.staff_id,
        S.full_name       AS staff_full_name,

        -- Branch
        B.branch_id,
        B.branch_name,
        B.address         AS branch_address,
        B.phone_number    AS branch_phone_number,

        -- Product
        P.product_id,
        P.product_name,
        P.product_price,
        P.product_type,

        -- Food
        F.min_age         AS food_min_age,
        F.max_age         AS food_max_age,
        F.species         AS food_species,
        F.breed           AS food_breed,
        F.weight          AS food_weight,
        F.entry_date      AS food_entry_date,
        F.expiry_date     AS food_expiry_date,

        -- Medicine
        M.min_age         AS med_min_age,
        M.max_age         AS med_max_age,
        M.species         AS med_species,
        M.breed           AS med_breed,
        M.origin          AS med_origin,
        M.entry_date      AS med_entry_date,
        M.expiry_date     AS med_expiry_date,

        -- Accessory
        A.material        AS acc_material,
        A.color           AS acc_color,
        A.size            AS acc_size
      FROM ProductInvoiceDetail AS PID
      JOIN Invoice  AS I ON PID.invoice_id = I.invoice_id
      JOIN Customer AS C ON I.customer_id = C.customer_id
      JOIN Account  AS CA ON C.account_id  = CA.account_id
      JOIN Staff    AS S ON I.staff_id    = S.staff_id
      JOIN Branch   AS B ON I.branch_id   = B.branch_id
      JOIN Product  AS P ON PID.product_id = P.product_id

      LEFT JOIN Food      AS F
        ON P.product_id = F.product_id
       AND P.product_type = 'food'

      LEFT JOIN Medicine  AS M
        ON P.product_id = M.product_id
       AND P.product_type = 'medicine'

      LEFT JOIN Accessory AS A
        ON P.product_id = A.product_id
       AND P.product_type = 'accessory'

      WHERE PID.invoice_id = @invoiceId;
    `);

  return result.recordset;
};

module.exports.findInvoicePagination = async (page, limit, invoice_type) => {
  const db = await getDb();

  const result = await db
    .request()
    .input("Page", sql.Int, page)
    .input("Limit", sql.Int, limit)
    .input("invoice_type", sql.NVarChar, invoice_type)
    .execute("sp_GetExaminationPagination");

  return {
    invoices: result.recordsets[0], // Kết quả bảng 1 (Danh sách)
    total: result.recordsets[1][0].Total, // Kết quả bảng 2 (Tổng số)
  };
};

module.exports.getExamInvoiceDetail = async (invoiceId) => {
  try {
    const db = await getDb();
    const result = await db.request()
      .input("InvoiceId", sql.Int, invoiceId)
      .execute("sp_GetInvoiceDetail_Exam");

    // recordsets[0] là thông tin chung, recordsets[1] là danh sách dịch vụ
    return {
      info: result.recordsets[0][0], 
      items: result.recordsets[1]    
    };
  } catch (error) {
    throw error;
  }
};

module.exports.updateInvoicePayment = async (data) => {
  try {
    const db = await getDb();
    await db.request()
      .input("InvoiceId", sql.Int, data.id)
      .input("StaffId", sql.Int, data.staffId)
      .input("PaymentMethod", sql.NVarChar(20), data.paymentMethod)
      .input("Status", sql.VarChar(20), data.status)
      .query(`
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

/**
 * Tạo hóa đơn mua sản phẩm
 * @param {Object} invoiceData - Thông tin hóa đơn
 * @returns {Promise<number>} Invoice ID vừa tạo
 */
module.exports.createProductInvoice = async function(invoiceData) {
  try {
    const db = await getDb();
    
    // Chuyển products array thành JSON string
    const productsJson = JSON.stringify(invoiceData.products);
    
    const result = await db.request()
      .input('customer_id', sql.Int, invoiceData.customer_id)
      .input('staff_id', sql.Int, invoiceData.staff_id || null)
      .input('branch_id', sql.VarChar(10), invoiceData.branch_id)
      .input('payment_method', sql.NVarChar(20), invoiceData.payment_method)
      .input('invoice_status', sql.NVarChar(20), invoiceData.invoice_status)
      .input('total_price', sql.Decimal(15, 2), invoiceData.total_price)
      .input('products', sql.NVarChar(sql.MAX), productsJson)
      .execute('sp_CreateProductInvoice');
    
    return result.recordset[0].invoice_id;
  } catch (error) {
    console.error("Error in createProductInvoice:", error);
    throw error;
  }
};