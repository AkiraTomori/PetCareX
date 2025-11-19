const sql = require("mssql");
const getDb = require("../config/database.config");

module.exports.insertBranch = async (finalData) => {
  const db = await getDb(); // db là pool

  let { name, address, phone, status, openTime, closeTime } = finalData;
  console.log(finalData);
  await db
    .request()
    .input("branch_name", sql.NVarChar, name)
    .input("branch_address", sql.NVarChar, address)
    .input("phone", sql.VarChar, phone)
    .input("status", sql.VarChar, status)
    .input("open_time", sql.VarChar, openTime)
    .input("close_time", sql.VarChar, closeTime).query(`
      INSERT INTO Branch (branch_name, branch_address, phone, status, open_time, close_time)
      VALUES (@branch_name, @branch_address, @phone, @status, @open_time, @close_time)
    `);
};

module.exports.updateBranch = async (branchId, finalData) => {
  const db = await getDb();

  let { name, address, phone, status, openTime, closeTime } = finalData;

  await db
    .request()
    .input("branch_id", sql.Int, branchId)
    .input("branch_name", sql.NVarChar, name)
    .input("branch_address", sql.NVarChar, address)
    .input("phone", sql.VarChar, phone)
    .input("status", sql.VarChar, status)
    .input("open_time", sql.VarChar, openTime)
    .input("close_time", sql.VarChar, closeTime).query(`
      UPDATE Branch
      SET 
        branch_name   = @branch_name,
        branch_address = @branch_address,
        phone         = @phone,
        status        = @status,
        open_time     = @open_time,
        close_time    = @close_time
      WHERE branch_id = @branch_id
    `);
};

module.exports.findAllBranch = async () => {
  const db = await getDb();
  const result = await db.request().query(`
      SELECT*
      FROM Branch
    `);
  return result.recordset; // có thì trả về dòng, không thì null
};

module.exports.findAllBranchWithStatus = async (status) => {
  const db = await getDb();
  const result = await db.request().input("status", sql.VarChar, status).query(`
      SELECT*
      FROM Branch
      where status = @status
    `);
  return result.recordset; // có thì trả về dòng, không thì null
};

module.exports.findBranchWithID = async (id) => {
  const db = await getDb();
  const result = await db.request().input("branch_id", sql.Int, id).query(`
      SELECT*
      FROM Branch
      where branch_id = @branch_id
    `);
  return result.recordset[0]; // có thì trả về dòng, không thì null
};
