const sql = require("mssql");
const getDb = require("../config/database.config");

module.exports.insertService = async (finalData) => {
  try {
    const db = await getDb();
    const { service_name, service_status, service_description } = finalData;

    const result = await db
      .request()
      .input("service_name", sql.NVarChar, service_name)
      .input("service_status", sql.VarChar, service_status)
      .input("service_description", sql.NVarChar, service_description)
      .execute("sp_InsertService");

    const newId = result.recordset[0].new_service_id;
    return newId;
  } catch (error) {
    throw error;
  }
};

module.exports.updateService = async (serviceID, finalData) => {
  try {
    const db = await getDb();

    const { service_name, service_status, service_description } = finalData;

    await db
      .request()
      .input("service_id", sql.VarChar, serviceID)
      .input("service_name", sql.NVarChar, service_name)
      .input("service_status", sql.VarChar, service_status)
      .input("service_description", sql.NVarChar, service_description)
      .execute("sp_UpdateService");

    return { success: true };
  } catch (error) {
    if (error.message.includes("Không tìm thấy Service ID")) {
      console.error(`Lỗi: Service ID ${serviceID} không tồn tại.`);
    } else {
      console.error("Lỗi Update Service:", error);
    }
    throw error;
  }
};

module.exports.findAllService = async () => {
  try {
    const db = await getDb();
    const result = await db.request().execute("sp_GetAllServices");
    return result.recordset;
  } catch (error) {
    console.error("Lỗi khi lấy danh sách dịch vụ:", error);
    throw error;
  }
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
  try {
    const db = await getDb();

    await db
      .request()
      .input("service_id", sql.VarChar, service_id)
      .input("branch_id", sql.VarChar, branch_id)
      .execute("sp_InsertBranchService");
  } catch (error) {
    if (error.message.includes("PRIMARY KEY")) {
    } else if (error.message.includes("FOREIGN KEY")) {
      console.error("Lỗi: Mã Service hoặc Mã Branch không tồn tại.");
    } else {
      console.error("Lỗi Insert BranchService:", error);
    }
    throw error;
  }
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

module.exports.deleteBranchService = async (serviceID) => {
  try {
    const db = await getDb();
    await db
      .request()
      .input("service_id", sql.VarChar, serviceID)
      .execute("sp_DeleteBranchService");
  } catch (error) {
    console.error("Lỗi xóa BranchService:", error);
    throw error;
  }
};

module.exports.deleteService = async (id) => {
  try {
    const db = await getDb();
    await db
      .request()
      .input("service_id", sql.VarChar, id)
      .execute("sp_DeleteService");
  } catch (error) {
    console.error("Lỗi xóa Service:", error);
    throw error;
  }
};

module.exports.getAllServicesRaw = async () => {
  try {
    const db = await getDb();
    const result = await db.request().execute("sp_GetAllServicesStatus");
    return result.recordset;
  } catch (error) {
    console.error("Lỗi Model getAllServicesRaw:", error);
    throw error;
  }
};
