const sql = require("mssql");
const getDb = require("../config/database.config");

module.exports.getCustomerStatistics = async (
  branch_id = null,
  days_inactive = 90
) => {
  try {
    const db = await getDb();
    const result = await db
      .request()
      .input("branch_id", sql.VarChar(10), branch_id)
      .input("days_inactive", sql.Int, days_inactive)
      .execute("sp_getCustomerStatistics");
    return result.recordset[0];
  } catch (error) {
    console.error("Lỗi khi lấy thống kê khách hàng:", error);
    throw error;
  }
};
module.exports.findCustomersPagination = async (page, limit, filters = {}) => {
  try {
    const db = await getDb();

    const request = db.request();
    request.input("Page", page);
    request.input("Limit", limit);
    request.input("SearchText", filters.keyword || null);
    request.input("MembershipId", filters.membership_id || null);

    const result = await request.execute("sp_GetCustomersPagination");

    return {
      customerList: result.recordsets[0],
      total: result.recordsets[1][0].Total,
    };
  } catch (error) {
    console.error("Lỗi Model findCustomersPagination:", error);
    throw error;
  }
};
module.exports.findCustomerWithID = async (id) => {
  try {
    const db = await getDb();

    const result = await db
      .request()
      .input("customer_id", sql.Int, id)
      .execute("sp_FindCustomerByID");

    return result.recordset[0];
  } catch (error) {
    console.error("Lỗi khi tìm khách hàng:", error);
    throw error;
  }
};

module.exports.findCustomerWithPhone = async (phone) => {
  try {
    const db = await getDb();

    const result = await db
      .request()
      .input("phone_number", sql.Char(10), phone)
      .execute("sp_FindCustomerByPhone");

    return result.recordset[0];
  } catch (error) {
    console.error("Lỗi khi tìm khách hàng:", error);
    throw error;
  }
};

module.exports.deleteCustomerFull = async (customerID) => {
  try {
    const db = await getDb();

    await db
      .request()
      .input("customer_id", sql.Int, customerID)
      .execute("sp_DeleteCustomerFull");
  } catch (error) {
    console.error("Lỗi khi xóa toàn bộ thông tin khách hàng:", error);
    throw error;
  }
};

module.exports.getDetailCustomerAccount = async (id) => {
  try {
    const db = await getDb();

    const result = await db
      .request()
      .input("customer_id", sql.Int, id)
      .execute("sp_GetDetailCustomerAccount");

    return result.recordset[0];
  } catch (error) {
    console.error("Lỗi khi lấy chi tiết khách hàng:", error);
    throw error;
  }
};

module.exports.getPetsByCustomerID = async (customerID) => {
  try {
    const db = await getDb();

    const result = await db
      .request()
      .input("customer_id", sql.Int, customerID)
      .execute("sp_GetPetsByCustomerID");

    return result.recordset;
  } catch (error) {
    console.error("Lỗi khi lấy danh sách thú cưng:", error);
    throw error;
  }
};

module.exports.getDetailCustomerAccountByAccountId = async (accountId) => {
  try {
    const db = await getDb();
    const result = await db
      .request()
      .input("account_id", sql.Int, accountId)
      .execute("sp_GetDetailCustomerAccountByAccountId");
    return result.recordset[0];
  } catch (error) {
    console.error("Lỗi khi lấy chi tiết khách hàng theo account ID:", error);
    throw error;
  }
};

module.exports.updateCustomerProfile = async (account_id, profileData) => {
  try {
    const db = await getDb();

    const result = await db
      .request()
      .input("AccountId", sql.Int, account_id)
      .input("FullName", sql.NVarChar(50), profileData.full_name)
      .input("CitizenIdCard", sql.Char(12), profileData.citizen_id_card)
      .input("DateOfBirth", sql.Date, profileData.date_of_birth)
      .input("Gender", sql.NVarChar(10), profileData.gender)
      .output("Success", sql.Bit)
      .output("Message", sql.NVarChar(255))
      .execute("sp_UpdateCustomerProfile");
    return {
      success: result.output.Success,
      message: result.output.Message,
    };
  } catch (error) {
    console.error("Error in updateCustomerProfile model:", error);
    return {
      success: false,
      message: "Lỗi kết nối cơ sở dữ liệu khi cập nhật hồ sơ.",
    };
  }
};

module.exports.getAllMembershipLevel = async () => {
  try {
    const db = await getDb();
    const result = await db.request().execute("sp_GetAllMembershipLevels");
    return result.recordset;
  } catch (error) {
    console.error("Lỗi khi lấy danh sách cấp độ thành viên:", error);
    throw error;
  }
};

module.exports.createCustomerInfo = async (customerData) => {
  try {
    const db = await getDb();
    const result = await db
      .request()
      .input("FullName", sql.NVarChar(50), customerData.full_name)
      .input("PhoneNumber", sql.Char(10), customerData.phone_number)
      .execute("sp_CreateCustomerInfo");
    return result.recordset[0];
  } catch (error) {
    throw error;
  }
};

module.exports.getCustomerMembershipStatistics = async (
  year,
  periodType,
  periodValue
) => {
  try {
    const db = await getDb();

    const result = await db
      .request()
      .input("Year", sql.Int, year)
      .input("PeriodType", sql.VarChar(20), periodType) // 'all', 'quarter', 'month'
      // Nếu periodValue là null/undefined thì truyền null vào SQL
      .input("PeriodValue", sql.Int, periodValue || null)
      .execute("sp_GetCustomerStatisticsOfMembership");

    // SQL trả về nhiều bảng, ta lấy theo thứ tự index
    return {
      kpi: result.recordsets[0][0], // Bảng 1: KPI (Chỉ lấy dòng đầu tiên)
      distribution: result.recordsets[1], // Bảng 2: Dữ liệu biểu đồ tròn
      trend: result.recordsets[2], // Bảng 3: Dữ liệu biểu đồ đường
      customers: result.recordsets[3], // Bảng 4: Danh sách chi tiết
    };
  } catch (error) {
    console.error("Lỗi Model getCustomerMembershipStatistics:", error);
    throw error;
  }
};
