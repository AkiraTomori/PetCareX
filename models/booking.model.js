const sql = require("mssql");
const getDb = require("../config/database.config");

module.exports.createBookingExam = async (data, user) => {
  try {
    const db = await getDb();


    const result = await db
      .request()
      .input("AccountId", sql.Int, user.account_id)

      // 2. Thông tin lịch hẹn
      .input("BranchId", sql.VarChar(10), data["branch-service-booking"])
      .input("AppointmentDate", sql.Date, data["date-service-booking"])
      .input("AppointmentTime", sql.VarChar(8), data["time-service-booking"])
      .input(
        "DoctorId",
        sql.Int,
        data.doctorId ? parseInt(data.doctorId) : null
      )

      .input("PetId", sql.Int, parseInt(data.petId)) 
      
      // 4. Các thông tin khác
      .input("Symptoms", sql.NVarChar(255), data.symptoms)
      .input("ServiceType", sql.VarChar(10), data.serviceType) 

      .execute("sp_CreateBookingExam");

    return result.recordset[0];
  } catch (error) {
    console.error("Lỗi gọi SP đặt lịch:", error);
    throw error;
  }
};

module.exports.findAllBookings = async (filters) => {
  try {
    const db = await getDb();
    
    // Xử lý tham số đầu vào (tránh undefined)
    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const status = filters.status || null;
    const branchId = filters.branchId || null;
    const date = filters.date || null;
    const keyword = filters.keyword || null;

    const request = db.request()
      .input("Page", sql.Int, page)
      .input("Limit", sql.Int, limit)
      .input("Status", sql.VarChar(20), status)
      .input("BranchId", sql.VarChar(10), branchId)
      .input("Date", sql.Date, date)
      .input("Keyword", sql.NVarChar(100), keyword);

    const result = await request.execute("sp_GetBookingList");

    return {
      bookings: result.recordsets[0], // Danh sách kết quả
      total: result.recordsets[1][0].Total // Tổng số dòng
    };

  } catch (error) {
    console.error("Lỗi lấy danh sách đặt lịch:", error);
    throw error;
  }
};

module.exports.getBookingById = async (id) => {
  try {
    const db = await getDb();
    const result = await db.request()
      .input("BookingId", sql.Int, id)
      .execute("sp_GetBookingDetail");
      
    return result.recordset[0];
  } catch (error) {
    throw error;
  }
};

module.exports.updateStatus = async (id, status) => {
  try {
    const db = await getDb();
    await db.request()
      .input("Status", sql.VarChar(20), status)
      .query(`UPDATE Booking SET booking_status = @Status WHERE booking_id = ${id}`);
      
    return true;
  } catch (error) {
    throw error;
  }
};