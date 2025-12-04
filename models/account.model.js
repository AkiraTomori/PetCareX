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

module.exports.verifyAdminToken = async (email, id) => {
  const db = await getDb();
  const result = await db
    .request()
    .input("email", sql.VarChar, email)
    .input("account_id", sql.Int, id).query(`
      SELECT 
        A.*, 
        R.role_code
      FROM Account AS A
      JOIN Role AS R 
        ON A.role_id = R.role_id
      WHERE 
        A.email = @email 
        AND A.account_id = @account_id
    `);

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
