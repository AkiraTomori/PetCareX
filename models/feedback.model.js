const sql = require("mssql");
const getDb = require("../config/database.config");

module.exports.findAllFeedbacks = async () => {
  const db = await getDb();
  const result = await db.request().query(`
        SELECT TOP 10 F.*, I.invoice_type, C.full_name AS customer_name
        FROM Feedback AS F
        JOIN Invoice AS I ON F.invoice_id = I.invoice_id
        JOIN Customer AS C ON I.customer_id = C.customer_id
        ORDER BY F.service_quality DESC, F.created_at DESC
    `);
  return result.recordset;
};
