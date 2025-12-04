const sql = require("mssql");
const getDb = require("../config/database.config");

module.exports.findAllStaff = async () => {
  const db = await getDb();
  const result = await db.request().query(`
      SELECT *
      From Staff AS S
      JOIN Account AS A
        ON S.account_id = A.account_id

  `);
  return result.recordset;
};

module.exports.findInfoStaffById = async (staffId) => {
  const db = await getDb();
  const result = await db.request().input("staffId", sql.Int, staffId).query(`
      SELECT *
      From Staff AS S
      JOIN Account AS A
        ON S.account_id = A.account_id
      WHERE S.staff_id = @staffId
  `);
  return result.recordset[0];
};
