const sql = require("mssql");
const getDb = require("../config/database.config");

module.exports.insertService = async (finalData) => {
  const db = await getDb();

  let { service_id, service_name, service_status, service_description } =
    finalData;
  await db
    .request()
    .input("service_id", sql.VarChar, service_id)
    .input("service_name", sql.NVarChar, service_name)
    .input("service_status", sql.VarChar, service_status)
    .input("service_description", sql.NVarChar, service_description).query(`
      INSERT INTO Service (service_id, service_name, service_status, service_description)
      VALUES (@service_id, @service_name, @service_status, @service_description)
    `);
};

module.exports.updateService = async (serviceID, finalData) => {
  const db = await getDb();

  let { service_name, service_status, service_description } = finalData;

  await db
    .request()
    .input("service_id", sql.VarChar, serviceID)
    .input("service_name", sql.NVarChar, service_name)
    .input("service_status", sql.VarChar, service_status)
    .input("service_description", sql.NVarChar, service_description).query(`
      UPDATE Service
      SET 
        service_name   = @service_name,
        service_status        = @service_status,
        service_description    = @service_description
      WHERE service_id = @service_id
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

module.exports.findServiceWithID = async (id) => {
  const db = await getDb();
  const result = await db.request().input("service_id", sql.VarChar, id).query(`
      SELECT*
      FROM Service
      where service_id = @service_id
    `);
  return result.recordset[0]; // có thì trả về dòng, không thì null
};

module.exports.insertBranchService = async (service_id, branch_id) => {
  const db = await getDb();
  await db
    .request()
    .input("service_id", sql.VarChar, service_id)
    .input("branch_id", sql.VarChar, branch_id).query(`
      INSERT INTO BranchService (service_id, branch_id)
      VALUES (@service_id, @branch_id)
    `);
};

module.exports.deleteBranchService = async (serviceID) => {
  const db = await getDb();

  await db.request().input("service_id", sql.VarChar, serviceID).query(`
      DELETE FROM BranchService
      WHERE service_id = @service_id
    `);
};

module.exports.findServiceBranchWithID = async (id) => {
  const db = await getDb();
  const result = await db.request().input("service_id", sql.VarChar, id).query(`
      SELECT sb.branch_id
      FROM BranchService sb
      WHERE service_id = @service_id
    `);
  return result.recordset; // có thì trả về dòng, không thì null
};

module.exports.getCurrentMaxID = async () => {
  const db = await getDb();
  const result = await db
    .request()
    .query(`Select MAX(service_id) as max_id from Service`);
  return result.recordset[0].max_id;
};


module.exports.deleteService = async (id) => {
  const db = await getDb();
  await db.request().input("service_id", sql.VarChar, id).query(`
    DELETE FROM Service
    where service_id = @service_id     
  `);
}