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

module.exports.getVetRevenueAtCurrentBranch = async (reportDateFrom = null, reportDateTo = null) => {
  try {
    const db = await getDb();
    
    const request = db.request();
    
    if (reportDateFrom) {
      request.input('ReportDateFrom', sql.Date, reportDateFrom);
    }
    
    if (reportDateTo) {
      request.input('ReportDateTo', sql.Date, reportDateTo);
    }
    
    const result = await request.execute("sp_GetVetRevenueAtCurrentBranch");
    
    return result.recordset;
  } catch (error) {
    console.error("Lỗi khi gọi sp_GetVetRevenueAtCurrentBranch:", error);
    throw error;
  }
};