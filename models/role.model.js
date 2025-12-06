const sql = require("mssql");
const getDb = require("../config/database.config");

module.exports.findAllRoles = async () => {
  const db = await getDb();
  const result = await db.request().query(`
      SELECT*
      FROM Role
      where role_name != 'client' and role_name != 'admin'
    `);
  return result.recordset; // có thì trả về dòng, không thì null
};

module.exports.findRoleById = async (roleId) => {
  const db = await getDb();
  const result = await db
    .request()
    .input("role_id", sql.VarChar, roleId)
    .query(`SELECT * FROM Role WHERE role_id = @role_id`);
  return result.recordset[0];
};
