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
