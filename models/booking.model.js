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