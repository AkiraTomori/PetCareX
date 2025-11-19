const sql = require("mssql");
const getDb = require("../config/database.config");

module.exports.insertService = async (finalData) => {
  const db = await getDb();

  let { name, status, description } = finalData;
  await db
    .request()
    .input("service_name", sql.NVarChar, name)
    .input("status", sql.VarChar, status)
    .input("description", sql.NVarChar, description).query(`
      INSERT INTO Service (service_name, status, description)
      VALUES (@service_name, @status, @description)
    `);
};

module.exports.findServiceWithName = async (name) => {
  const db = await getDb();
  const result = await db.request().input("service_name", sql.NVarChar, name)
    .query(`
      SELECT*
      FROM Service
      where service_name = @service_name
    `);
  return result.recordset[0]; // có thì trả về dòng, không thì null
};

module.exports.insertServiceBranch = async (service_id, branch_id) => {
  const db = await getDb();
  const result = await db
    .request()
    .input("service_id", sql.Int, service_id)
    .input("branch_id", sql.Int, branch_id).query(`
      INSERT INTO ServiceBranch (service_id, branch_id)
      VALUES (@service_id, @branch_id)
    `);
};

module.exports.findAllService = async () => {
  const db = await getDb();
  const result = await db.request().query(`
      SELECT*
      FROM Service
    `);
  return result.recordset; // có thì trả về dòng, không thì null
};
