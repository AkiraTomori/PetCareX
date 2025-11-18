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

module.exports.verifyAdminToken = async (email, id, role) => {
  const db = await getDb();
  const result = await db
    .request()
    .input("email", sql.VarChar, email)
    .input("account_id", sql.Int, id)
    .input("role_id", sql.Int, role).query(`
      SELECT*
      FROM Account
      WHERE email = @email and account_id = @account_id and role_id = @role_id 
    `);
  return result.recordset[0] || null; // có thì trả về dòng, không thì null
};
