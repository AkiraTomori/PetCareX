const sql = require("mssql");
const getDb = require("../config/database.config");

module.exports.getRawInvoiceData = async () => {
  try {
    const db = await getDb();
    
    const result = await db.request().execute("sp_GetRawInvoiceData");
    
    return result.recordset;
  } catch (error) {
    console.error("Lỗi khi gọi sp_GetRawInvoiceData:", error);
    throw error;
  }
};