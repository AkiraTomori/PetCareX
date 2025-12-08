const sql = require("mssql");
const getDb = require("../config/database.config");

module.exports.findAllCustomers = async () => {
  const db = await getDb();
  const result = await db.request().query(`
        SELECT*
        FROM Customer C
    `);
  return result.recordset;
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
