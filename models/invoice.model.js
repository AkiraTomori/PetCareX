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
  const result = await db.request().query(`
        SELECT *
        FROM ProductInvoiceDetail AS PID
        JOIN Product AS P
            ON PID.product_id = P.product_id
        JOIN Food AS F
            ON P.product_id = F.product_id
        JOIN Medicine AS M
            ON P.product_id = M.product_id
        JOIN Accessory AS A
            ON P.product_id = A.product_id
        WHERE PID.invoice_id = ${invoiceId}
    `);
  return result.recordset;
};