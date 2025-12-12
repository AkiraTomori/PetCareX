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

module.exports.closeAllTransfers = async (branchId) => {
  try {
    const db = await getDb();
    await db
      .request()
      .input("BranchId", sql.VarChar, branchId)
      .execute("sp_CloseBranchTransfers");

    return true;
  } catch (error) {
    console.error("Lỗi cập nhật TransferHistory:", error);
    return false;
  }
};

module.exports.deleteBranchService = async (id) => {
  try {
    const db = await getDb();

    const result = await db
      .request()
      .input("BranchId", sql.VarChar, id)
      .execute("sp_DeleteBranchServices");

    return result.rowsAffected[0] > 0;
  } catch (error) {
    console.error("Lỗi khi xóa dịch vụ của chi nhánh:", error);
    throw error;
  }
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

module.exports.findActiveBranchesByService = async (serviceId) => {
  try {
    const db = await getDb();
    const result = await db
      .request()
      .input("ServiceId", sql.VarChar, serviceId) 
      .execute("sp_GetActiveBranchesByService");

    return result.recordset; 
  } catch (error) {
    console.error("Lỗi khi tìm chi nhánh theo dịch vụ:", error);
    throw error;
  }
};
