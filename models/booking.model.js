const sql = require("mssql");
const getDb = require("../config/database.config");

module.exports.createBookingExam = async (data, user) => {
  try {
    const db = await getDb();

    const result = await db
      .request()
      .input("AccountId", sql.Int, user.account_id)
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

    const request = db
      .request()
      .input("Page", sql.Int, page)
      .input("Limit", sql.Int, limit)
      .input("Status", sql.VarChar(20), status)
      .input("BranchId", sql.VarChar(10), branchId)
      .input("Date", sql.Date, date)
      .input("Keyword", sql.NVarChar(100), keyword);

    const result = await request.execute("sp_GetBookingList");

    return {
      bookings: result.recordsets[0], // Danh sách kết quả
      total: result.recordsets[1][0].Total, // Tổng số dòng
    };
  } catch (error) {
    console.error("Lỗi lấy danh sách đặt lịch:", error);
    throw error;
  }
};

module.exports.getBookingById = async (id) => {
  try {
    const db = await getDb();
    const result = await db
      .request()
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
    await db
      .request()
      .input("Status", sql.VarChar(20), status)
      .query(
        `UPDATE Booking SET booking_status = @Status WHERE booking_id = ${id}`
      );

    return true;
  } catch (error) {
    throw error;
  }
};

module.exports.createBookingInoculateSingle = async (data, user) => {
  const db = await getDb();

  const result = await db
    .request()
    .input("AccountId", sql.Int, user.account_id)
    .input("BranchId", sql.VarChar(10), data.branch)
    .input("AppointmentDate", sql.Date, data.appointmentDate)
    .input("AppointmentTime", sql.Time(0), data.appointmentTime) // <-- TIME(0)
    .input("PetId", sql.Int, parseInt(data.petId))
    .input("VaccineId", sql.Int, parseInt(data.vaccineId)) // <-- BỔ SUNG
    .input("BookingType", sql.NVarChar(20), "inoculation")
    .execute("sp_CreateBookingInoculate_Single");

  return result.recordset[0];
};

module.exports.createBookingPackageFirstShot = async (data, user) => {
  const db = await getDb();

  const result = await db
    .request()
    .input("AccountId", sql.Int, user.account_id)
    .input("BranchId", sql.VarChar(10), data.branch)
    .input("AppointmentDate", sql.Date, data.appointmentDate)
    .input("AppointmentTime", sql.Time(0), data.appointmentTime)
    .input("PetId", sql.Int, parseInt(data.petId))
    .input("VaccinePackageId", sql.VarChar(10), data.vaccinePackageId) // <-- gói
    .input("FirstVaccineId", sql.Int, parseInt(data.firstVaccineId)) // <-- mũi đầu (nếu bạn cho chọn)
    .execute("sp_CreateBookingPackage_FirstShot");

  return result.recordset[0];
};

module.exports.createBookingPackageNextShot = async (data, user) => {
  const db = await getDb();

  const result = await db
    .request()
    .input("AccountId", sql.Int, user.account_id)
    .input("BranchId", sql.VarChar(10), data.branch)
    .input("AppointmentDate", sql.Date, data.appointmentDate)
    .input("AppointmentTime", sql.Time(0), data.appointmentTime)
    .input("PetId", sql.Int, parseInt(data.petId))
    .input("InvoiceId", sql.Int, parseInt(data.invoiceId))
    .input("No", sql.Int, parseInt(data.no))
    .input("VaccineId", sql.Int, parseInt(data.vaccineId))
    .execute("sp_CreateBookingPackage_NextShot");

  return result.recordset[0];
};

module.exports.createBookingInoculate = async (data, user) => {
  try {
    if (!user || !user.account_id) {
      throw new Error("AUTH_REQUIRED"); // <- để biết chắc thiếu đăng nhập
    }

    const db = await getDb();

    const result = await db
      .request()
      .input("AccountId", sql.Int, user.account_id)
      .input("BranchId", sql.VarChar(10), data.branch)
      .input("AppointmentDate", sql.Date, data.appointmentDate)
      // nếu bị lỗi kiểu time, mình sẽ xử lý tiếp; đa phần vẫn chạy được với VarChar
      .input("AppointmentTime", sql.VarChar(8), data.appointmentTime)
      .input("PetId", sql.Int, parseInt(data.petId, 10))
      .input("VaccineId", sql.Int, parseInt(data.vaccineId, 10))
      .input("BookingType", sql.NVarChar(20), data.bookingType || "inoculation")
      .execute("sp_CreateBookingInoculate");

    return result.recordset?.[0];
  } catch (error) {
    console.error("Lỗi gọi SP đặt lịch tiêm:", error);
    throw error;
  }
};

module.exports.getUserBookings = async (
  userId,
  page = 1,
  limit = 10,
  bookingType = null
) => {
  try {
    const db = await getDb();
    const result = await db
      .request()
      .input("Page", sql.Int, page)
      .input("Limit", sql.Int, limit)
      .input("user_id", sql.Int, userId)
      .execute("sp_GetBookingsByCustomerPagination");

    const bookings = result.recordsets[0];
    const totalCount = result.recordsets[1][0]
      ? result.recordsets[1][0].Total
      : 0;

    return {
      data: bookings,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: totalCount,
        totalPages: Math.ceil(totalCount / limit),
      },
    };
  } catch (error) {
    throw error;
  }
};
