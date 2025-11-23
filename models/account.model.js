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

// roleModel.js (hoặc staffModel.js)
module.exports.countEmailByBase = async (baseEmail) => {
  const db = await getDb();
  const [local, domain] = baseEmail.toLowerCase().split("@");

  const result = await db
    .request()
    .input("local", sql.NVarChar, local)
    .input("domain", sql.NVarChar, domain).query(`
      SELECT COUNT(*) AS cnt
      FROM Account
      WHERE email = @local + '@' + @domain
         OR email LIKE @local + '[0-9]%' + '@' + @domain
    `);

  return result.recordset[0].cnt; // chỉ trả về số lượng
};