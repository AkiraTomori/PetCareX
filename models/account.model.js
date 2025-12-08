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

module.exports.registerUser = async (userData) => {
  try {
    const db = await getDb();

    await db
      .request()
      .input("email", sql.VarChar, userData.email)
      .input("password", sql.VarChar, userData.password)
      .input("citizen_id_card", sql.Char, userData.citizen_id_card) // Thêm dòng này
      .input("phone_number", sql.Char, userData.phone_number)
      .input("full_name", sql.NVarChar, userData.full_name)
      .input("gender", sql.NVarChar, userData.gender)
      .input("date_of_birth", sql.Date, userData.date_of_birth) // Thêm dòng này
      .execute("sp_RegisterUser");

    return { success: true };
  } catch (error) {
    console.error("Lỗi registerUser:", error);
    throw error;
  }
};
