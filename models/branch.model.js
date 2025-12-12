const sql = require("mssql");
const getDb = require("../config/database.config");

module.exports.insertBranch = async (finalData) => {
  try {
    const db = await getDb();

    let {
      branch_name,
      address,
      phone_number,
      branch_status,
      open_time,
      close_time,
    } = finalData;

    await db
      .request()
      .input("branch_name", sql.NVarChar, branch_name)
      .input("address", sql.NVarChar, address)
      .input("phone_number", sql.VarChar, phone_number)
      .input("branch_status", sql.VarChar, branch_status)
      .input("open_time", sql.VarChar, open_time)
      .input("close_time", sql.VarChar, close_time)
      .execute("sp_InsertBranch");

    return true;
  } catch (error) {
    console.error("Insert failed:", error.message);
    return false;
  }
};

module.exports.updateBranch = async (branchId, finalData) => {
  try {
    const db = await getDb();

    let {
      branch_name,
      address,
      phone_number,
      branch_status,
      open_time,
      close_time,
    } = finalData;

    await db
      .request()
      .input("branch_id", sql.VarChar, branchId) // Khóa chính để tìm
      .input("branch_name", sql.NVarChar, branch_name)
      .input("address", sql.NVarChar, address)
      .input("phone_number", sql.VarChar, phone_number)
      .input("branch_status", sql.VarChar, branch_status)
      .input("open_time", sql.VarChar, open_time)
      .input("close_time", sql.VarChar, close_time)
      .execute("sp_UpdateBranch"); // Gọi Procedure thay vì query text

    return true;
  } catch (error) {
    // Sẽ nhảy vào đây nếu: Lỗi kết nối HOẶC ID không tồn tại (do SQL RAISERROR)
    console.error("Update failed:", error.message);
    return false;
  }
};

module.exports.findAllBranch = async () => {
  try {
    const db = await getDb();

    const result = await db.request().execute("sp_FindAllBranch");

    return result.recordset;
  } catch (error) {
    return [];
  }
};

module.exports.findAllBranchWithStatus = async (status) => {
  const db = await getDb();
  const result = await db.request().input("branch_status", sql.VarChar, status)
    .query(`
      SELECT*
      FROM Branch
      where branch_status = @branch_status
    `);
  return result.recordset; // có thì trả về dòng, không thì null
};

module.exports.findBranchWithID = async (id) => {
  try {
    const db = await getDb();

    const result = await db
      .request()
      .input("branch_id", sql.VarChar, id)
      .query("SELECT * FROM dbo.fn_FindBranchByID(@branch_id)");

    return result.recordset[0] || null;
  } catch (error) {
    console.error("Lỗi:", error.message);
    return null;
  }
};

module.exports.deleteBranch = async (id) => {
  const db = await getDb();
  await db
    .request()
    .input("branch_id", sql.VarChar, id)
    .query(
      `DELETE FROM BRANCH
    WHERE branch_id = @branch_id`
    );
};

module.exports.deleteBranchService = async (id) => {
  const db = await getDb();

  await db.request().input("branch_id", sql.VarChar, id).query(`
      DELETE FROM BranchService
      WHERE branch_id = @branch_id
    `);
};

module.exports.getAllBranchesSimple = async () => {
  try {
    const db = await getDb();
    const result = await db.request().query(`
      SELECT branch_id, branch_name
      FROM Branch
      WHERE branch_status = 'active'
      ORDER BY branch_name
    `);
    return result.recordset;
  } catch (error) {
    console.error("Lỗi lấy danh sách chi nhánh:", error);
    return [];
  }
};
