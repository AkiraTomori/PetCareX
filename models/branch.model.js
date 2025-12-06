const sql = require("mssql");
const getDb = require("../config/database.config");
const { get } = require("../routes/admin/branch.route");

module.exports.insertBranch = async (finalData) => {
  const db = await getDb(); // db là pool

  let {
    branch_id,
    branch_name,
    address,
    phone_number,
    branch_status,
    open_time,
    close_time,
  } = finalData;
  await db
    .request()
    .input("branch_id", sql.Int, branch_id)
    .input("branch_name", sql.NVarChar, branch_name)
    .input("address", sql.NVarChar, address)
    .input("phone_number", sql.VarChar, phone_number)
    .input("branch_status", sql.VarChar, branch_status)
    .input("open_time", sql.VarChar, open_time)
    .input("close_time", sql.VarChar, close_time).query(`
      INSERT INTO Branch ( branch_id, branch_name, address, phone_number, branch_status, open_time, close_time)
      VALUES (@branch_id, @branch_name, @address, @phone_number, @branch_status, @open_time, @close_time)
    `);
};

module.exports.updateBranch = async (branchId, finalData) => {
  const db = await getDb();

  let { branch_name, address, phone_number, branch_status, open_time, close_time } = finalData;

  await db
    .request()
    .input("branch_id", sql.VarChar, branchId)
    .input("branch_name", sql.NVarChar, branch_name)
    .input("address", sql.NVarChar, address)
    .input("phone_number", sql.VarChar, phone_number)
    .input("branch_status", sql.VarChar, branch_status)
    .input("open_time", sql.VarChar, open_time)
    .input("close_time", sql.VarChar, close_time).query(`
      UPDATE Branch
      SET 
        branch_name           = @branch_name,
        address              = @address,
        phone_number         = @phone_number,
        branch_status        = @branch_status,
        open_time            = @open_time,
        close_time           = @close_time
      WHERE branch_id = @branch_id
    `);
};

module.exports.findAllBranch = async () => {
  const db = await getDb();
  const result = await db.request().query(`
      SELECT*
      FROM Branch
      WHERE deleted = 0
    `);
  return result.recordset; // có thì trả về dòng, không thì null
};

module.exports.findAllBranchWithStatus = async (status) => {
  const db = await getDb();
  const result = await db.request().input("branch_status", sql.VarChar, status).query(`
      SELECT*
      FROM Branch
      where branch_status = @branch_status and deleted = 0
    `);
  return result.recordset; // có thì trả về dòng, không thì null
};

module.exports.findBranchWithID = async (id) => {
  const db = await getDb();
  const result = await db.request().input("branch_id", sql.VarChar, id).query(`
      SELECT*
      FROM Branch
      where branch_id = @branch_id
    `);
  return result.recordset[0]; // có thì trả về dòng, không thì null
};

module.exports.countBranches = async () => {
  const db = await getDb();
  const res = await db.request().query(`Select MAX(branch_id) as max_id from Branch`);
  return res.recordset[0].max_id;
};

module.exports.deleteBranch = async (id) => {
  const db = await getDb();
  await db.request().input("branch_id", sql.VarChar, id).query(
    `DELETE FROM BRANCH
    WHERE branch_id = @branch_id`
  )
}

module.exports.deleteBranchService = async (id) => {
  const db = await getDb();

  await db.request().input("branch_id", sql.VarChar, id).query(`
      DELETE FROM BranchService
      WHERE branch_id = @branch_id
    `);
};