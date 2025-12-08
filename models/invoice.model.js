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

