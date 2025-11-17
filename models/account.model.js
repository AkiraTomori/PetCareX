const sql = require("mssql");
const getDb = require("../config/database.config");

module.exports.findEmail = async (email) => {
  const db = await getDb();
  const result = await db.request().input("email", sql.VarChar, email).query(`
      SELECT*
      FROM Account
      WHERE email = @email
    `);
  return result.recordset[0] || null; // có thì trả về dòng, không thì null
};
