const sql = require("mssql");
const getDb = require("../config/database.config");

module.exports.findEmail = async (email) => {
  const db = await getDb();

  const result = await db
    .request()
    .input("email", sql.VarChar, email)
    .execute("sp_FindAccountByEmail");

  return result.recordset[0] || null;
};

module.exports.verifyAdminToken = async (email, id) => {
  const db = await getDb();
  const result = await db
    .request()
    .input("email", sql.VarChar, email)
    .input("AccountId", sql.Int, id)
    .execute("sp_VerifyAdminToken");

  return result.recordset[0] || null;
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

module.exports.insertAccount = async (accountData) => {
  const db = await getDb();
  await db
    .request()
    .input("account_id", sql.Int, accountData.account_id)
    .input("email", sql.VarChar, accountData.email)
    .input("password", sql.VarChar, accountData.password).query(`
      INSERT INTO Account (account_id, email, password)
      VALUES (@account_id, @email, @password); 
    `);
};

module.exports.getMaxAccountId = async () => {
  const db = await getDb();
  const result = await db
    .request()
    .query(` Select MAX(account_id) AS maxId FROM Account; `);
  return result.recordset[0].maxId;
};
