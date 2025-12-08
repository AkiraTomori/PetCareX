const sql = require("mssql");
const getDb = require("../config/database.config");

module.exports.findAllStaff = async () => {
  const db = await getDb();
  const result = await db.request().query(`
      SELECT *
      From Staff AS S
      JOIN Account AS A
        ON S.account_id = A.account_id

  `);
  return result.recordset;
};

module.exports.findInfoStaffById = async (staffId) => {
  const db = await getDb();
  const result = await db.request().input("staffId", sql.Int, staffId).query(`
      SELECT *
      From Staff AS S
      JOIN Account AS A
        ON S.account_id = A.account_id
      WHERE S.staff_id = @staffId
  `);
  return result.recordset[0];
};

module.exports.findStaffBranchById = async (staffId) => {
  try {
    const db = await getDb();

    const result = await db
      .request()
      .input("StaffId", sql.Int, staffId)
      .execute("sp_GetStaffCurrentBranch");

    return result.recordset[0] || null;
  } catch (error) {
    console.error("Lỗi khi tìm chi nhánh của nhân viên:", error.message);
    return null;
  }
};

module.exports.createStaffWithAccount = async (staffData) => {
  try {
    const db = await getDb();

    // Xử lý giới tính
    const gender =
      staffData.gender === "male"
        ? "Nam"
        : staffData.gender === "female"
        ? "Nữ"
        : staffData.gender;

    staffData.passwordHash =
      "$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm";

    const result = await db
      .request()
      .input("FullName", sql.NVarChar(50), staffData.full_name)
      .input("CitizenIdCard", sql.Char(12), staffData.citizen_id_card)
      .input("DateOfBirth", sql.Date, staffData.date_of_birth)
      .input("Gender", sql.NVarChar(3), gender)
      .input("Salary", sql.Decimal(15, 2), staffData.salary)
      .input("RoleId", sql.VarChar(10), staffData.role_id)
      .input("BranchId", sql.VarChar(10), staffData.branch_id)
      .input("StartDate", sql.Date, staffData.start_date)
      .input("PhoneNumber", sql.Char(10), staffData.phone_number)
      .input("Email", sql.VarChar(70), staffData.email)
      .input("PasswordHash", sql.VarChar(250), staffData.passwordHash)
      .output("Success", sql.Bit)
      .execute("CreateStaffWithAccount");

    return result.output.Success;
  } catch (error) {
    // Lỗi này là do sai tên biến, sai kết nối mạng, code JS sai...
    console.error("Lỗi System:", error);
    return false;
  }
};

module.exports.updateStaffInfo = async (staffData) => {
  try {
    const db = await getDb();

    const gender =
      staffData.gender === "male"
        ? "Nam"
        : staffData.gender === "female"
        ? "Nữ"
        : staffData.gender;

    const result = await db
      .request()
      .input("StaffId", sql.Int, staffData.staff_id)
      .input("FullName", sql.NVarChar(50), staffData.full_name)
      .input("CitizenIdCard", sql.Char(12), staffData.citizen_id_card)
      .input("DateOfBirth", sql.Date, staffData.date_of_birth)
      .input("Gender", sql.NVarChar(3), gender)
      .input("Salary", sql.Decimal(15, 2), staffData.salary)
      .input("RoleId", sql.VarChar(10), staffData.role_id)
      .input("BranchId", sql.VarChar(10), staffData.branch_id) // Quan trọng để tính ManageId
      .input("StartDate", sql.Date, staffData.start_date)
      .input("PhoneNumber", sql.Char(10), staffData.phone_number)
      .input("Email", sql.VarChar(70), staffData.email)

      // Output trả về kết quả
      .output("Success", sql.Bit)
      .output("ErrorMessage", sql.NVarChar(4000))
      .execute("sp_UpdateStaffInfo");

    const { Success, ErrorMessage } = result.output;

    if (Success) {
      return { success: true, message: "Cập nhật thông tin thành công!" };
    } else {
      return { success: false, message: ErrorMessage || "Lỗi cập nhật." };
    }
  } catch (error) {
    console.error("Lỗi System updateStaffInfo:", error);
    return { success: false, message: "Lỗi hệ thống: " + error.message };
  }
};

//kiểm tra có sự thay đổi thông tin nhân viên không
module.exports.hasStaffInfoChanged = async (staffData) => {
  const db = await getDb();

  const gender =
    staffData.gender === "male"
      ? "Nam"
      : staffData.gender === "female"
      ? "Nữ"
      : staffData.gender;

  const result = await db
    .request()
    .input("StaffId", sql.Int, staffData.staff_id)
    .input("FullName", sql.NVarChar(50), staffData.full_name)
    .input("CitizenIdCard", sql.Char(12), staffData.citizen_id_card)
    .input("DateOfBirth", sql.Date, staffData.date_of_birth)
    .input("Gender", sql.NVarChar(3), gender)
    .input("Salary", sql.Decimal(15, 2), staffData.salary)
    .input("RoleId", sql.VarChar(10), staffData.role_id)
    .input("BranchId", sql.VarChar(10), staffData.branch_id)
    .input("StartDate", sql.Date, staffData.start_date)
    .input("PhoneNumber", sql.Char(10), staffData.phone_number)
    .input("Email", sql.VarChar(70), staffData.email)
    .output("IsSame", sql.Bit)
    .execute("CheckStaffDataChanged");

  const isSame = result.output.IsSame === true || result.output.IsSame === 1;

  return isSame;
};

module.exports.deleteStaffById = async (staffId) => {
  try {
    const db = await getDb();

    const result = await db
      .request()
      .input("StaffId", sql.Int, staffId)
      .output("Success", sql.Bit)
      .output("ErrorMessage", sql.NVarChar(4000))
      .execute("sp_DeleteStaff");

    const { Success, ErrorMessage } = result.output;

    if (Success) {
      return {
        success: true,
        message: "Xóa nhân viên và tài khoản thành công!",
      };
    } else {
      return { success: false, message: ErrorMessage || "Xóa thất bại." };
    }
  } catch (error) {
    console.error("Lỗi khi xóa nhân viên:", error);
    return { success: false, message: "Lỗi hệ thống: " + error.message };
  }
};
