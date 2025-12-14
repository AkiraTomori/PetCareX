const sql = require("mssql");
const getDb = require("../config/database.config");

module.exports.getStaffPerformanceStatistics = async (
  scope,
  branch_id,
  year,
  period,
  period_option
) => {
  try {
    const db = await getDb();

    // Chuyển đổi period sang PeriodType cho SP
    let periodType;
    if (period === "all") {
      periodType = "year";
    } else if (period === "quarter") {
      periodType = "quarter";
    } else if (period === "month") {
      periodType = "month";
    }

    const result = await db
      .request()
      .input("BranchId", sql.VarChar(10), scope === "branch" ? branch_id : null)
      .input("Year", sql.Int, year)
      .input("PeriodType", sql.VarChar(20), periodType)
      .input("PeriodValue", sql.Int, period_option)
      .input("StaffId", sql.Int, null)
      .execute("sp_GetStaffPerformance");

    const staffList = result.recordset;

    // Tính thống kê
    const statistics = {
      totalStaff: staffList.length,
      totalInvoices: staffList.reduce((sum, s) => sum + (s.total_invoices || 0), 0),
      totalExams: staffList.reduce((sum, s) => sum + (s.total_exams || 0), 0),
      totalInoculations: staffList.reduce((sum, s) => sum + (s.total_inoculations || 0), 0),
    };

    // Top 5 nhân viên
    const topStaff = [...staffList]
      .sort((a, b) => {
        const scoreA =
          (a.total_invoices || 0) +
          (a.total_exams || 0) +
          (a.total_inoculations || 0) +
          (a.avg_score || 0) * 10;
        const scoreB =
          (b.total_invoices || 0) +
          (b.total_exams || 0) +
          (b.total_inoculations || 0) +
          (b.avg_score || 0) * 10;
        return scoreB - scoreA;
      })
      .slice(0, 5);

    return {
      statistics,
      staffList,
      topStaff,
    };
  } catch (error) {
    console.error("Lỗi khi lấy thống kê hiệu suất nhân viên:", error);
    throw error;
  }
};

module.exports.getAllStaff = async () => {
  try {
    const db = await getDb();
    const result = await db.request().query(`
      SELECT s.staff_id, s.full_name
      FROM Staff s
      ORDER BY s.full_name
    `);
    return result.recordset;
  } catch (error) {
    console.error("Lỗi khi lấy danh sách nhân viên:", error);
    throw error;
  }
};

module.exports.findStaffPagination = async (page, limit, filters = {}) => {
  const db = await getDb();

  const request = db.request();

  // Tham số phân trang bắt buộc
  request.input("Page", page);
  request.input("Limit", limit);

  request.input("SearchText", filters.keyword || null);
  request.input("RoleId", filters.role_id || null);
  request.input("BranchId", filters.branch_id || null);

  const result = await request.execute("sp_GetStaffPagination");

  return {
    staffList: result.recordsets[0], // Danh sách nhân viên
    total: result.recordsets[1][0].Total, // Tổng số lượng sau khi lọc
  };
};

module.exports.findInfoStaffById = async (staffId) => {
  const db = await getDb();
  const result = await db.request().input("staffId", sql.Int, staffId).query(`
      SELECT *
      From Staff AS S
      JOIN Account AS A
        ON S.account_id = A.account_id
      WHERE A.account_id = @staffId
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
      return { success: false, message: "Có các ràng buộc dữ liệu liên quan, không thể xóa." };
    }
  } catch (error) {
    console.error("Lỗi khi xóa nhân viên:", error);
    return { success: false, message: "Lỗi hệ thống: " + error.message };
  }
};

// staffModel.js (Ví dụ)

// Hàm check
module.exports.hasStaffInfoChanged_Self = async (staffData) => {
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
    .input("FullName", sql.NVarChar, staffData.full_name)
    .input("CitizenIdCard", sql.Char, staffData.citizen_id_card)
    .input("DateOfBirth", sql.Date, staffData.date_of_birth)
    .input("Gender", sql.NVarChar, gender)
    .input("PhoneNumber", sql.Char, staffData.phone_number)
    .input("Email", sql.VarChar, staffData.email)
    .output("IsSame", sql.Bit)
    .execute("CheckStaffDataChanged_Self"); // Gọi proc mới

  return result.output.IsSame;
};

module.exports.updateStaffInfo_Self = async (staffData) => {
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
      .input("PhoneNumber", sql.Char(10), staffData.phone_number)
      .input("Email", sql.VarChar(70), staffData.email)
      .output("Success", sql.Bit)
      .output("ErrorMessage", sql.NVarChar(4000))
      .execute("sp_UpdateStaffInfo_Self");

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

module.exports.findDoctorsByBranch = async (branchId) => {
  const db = await getDb();
  const result = await db.request().input("branchId", sql.VarChar, branchId)
    .query(`
    SELECT S.staff_id, S.full_name
      FROM TransferHistory TH
      JOIN Staff S ON TH.staff_id = S.staff_id
      JOIN ACCOUNT A ON S.account_id = A.account_id
      JOIN Role R ON A.role_id = R.role_id
      WHERE R.role_code = 'VET' AND TH.branch_id = @branchId
      AND TH.end_date IS NULL
  `);
  return result.recordset;
};

module.exports.findAvailableDoctors = async (branchId, date) => {
  const db = await getDb();

  const result = await db
    .request()
    .input("branchId", sql.VarChar, branchId)
    .input("date", sql.Date, date).query(`
      SELECT 
          S.staff_id, 
          S.full_name,
          R.role_name
      FROM Staff S
      JOIN Account A ON S.account_id = A.account_id
      JOIN Role R ON A.role_id = R.role_id
      JOIN TransferHistory TH ON S.staff_id = TH.staff_id

      WHERE 
          TH.branch_id = @branchId      -- 1. Thuộc chi nhánh
          AND TH.end_date IS NULL       -- 2. Đang làm việc (chưa chuyển đi)
          AND (R.role_name LIKE N'%Bác sĩ%' OR R.role_id = 'R03') -- 3. Là bác sĩ
          
          -- 4. Logic lọc: Số khung giờ bị bận < Tổng số khung giờ (4)
          AND (
            SELECT COUNT(*)
            FROM Booking B
            -- Join để tìm xem booking đó thuộc về staff nào
            LEFT JOIN MedicalExamination ME ON B.booking_id = ME.booking_id
            LEFT JOIN Inoculation I ON B.booking_id = I.booking_id
            
            WHERE 
                B.booking_date = @date
                AND B.booking_status = 'Cancelled'
                
                AND CAST(B.booking_time AS VARCHAR(8)) IN ('08:00:00', '10:00:00', '14:00:00', '15:00:00')
                
                AND (ME.staff_id = S.staff_id OR I.staff_id = S.staff_id)
          ) < 4
    `);

  return result.recordset;
};

module.exports.getAvailableTimes = async (doctorId, date) => {
  const db = await getDb();
  // Giả sử giờ cố định: ['08:00', '10:00', '14:00', '15:00']
  const allTimes = ["08:00:00", "10:00:00", "14:00:00", "15:00:00"];
  const bookedTimes = await db
    .request()
    .input("doctorId", sql.Int, doctorId)
    .input("date", sql.Date, date).query(`
      SELECT B.booking_time
      FROM Booking B
      JOIN MedicalExamination ME ON B.booking_id = ME.booking_id
      WHERE ME.staff_id = @doctorId AND B.booking_date = @date
    `);
  const booked = bookedTimes.recordset.map((r) =>
    r.booking_time.toISOString().substr(11, 8)
  ); // Format HH:MM:SS
  return allTimes.filter((time) => !booked.includes(time));
};

module.exports.getStaffByBranchForInvoice = async (branchId) => {
  try {
    const db = await getDb();
    const result = await db.request()
      .input("BranchId", sql.VarChar(10), branchId)
      .execute("sp_GetStaffForInvoiceSelection");

    return result.recordset;
  } catch (error) {
    throw error;
  }
};

module.exports.findInfoStaffByAccountId = async (accountId) => {
  const pool = await db.connect();
  const result = await pool
    .request()
    .input("accountId", sql.Int, accountId)
    .query(`
      SELECT s.*
      FROM Staff s
      WHERE s.account_id = @accountId
    `);

  return result.recordset[0] || null;
};