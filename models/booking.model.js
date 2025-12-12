const sql = require("mssql");
const getDb = require("../config/database.config");

module.exports.createBookingExam = async (data, user) => {
  try {
    const db = await getDb();

    // Lấy thông tin thú cưng từ petId
    let petInfo = null;
    if (data.petId) {
      const petResult = await db
        .request()
        .input("PetId", sql.Int, parseInt(data.petId)).query(`
                    SELECT p.pet_name, p.species_id, s.species_name
                    FROM Pet p
                    JOIN Species s ON p.species_id = s.species_id
                    WHERE p.pet_id = @PetId AND p.customer_id = (SELECT customer_id FROM Customer WHERE account_id = @AccountId)
                `);
      petInfo = petResult.recordset[0];
    }

    const result = await db
      .request()
      // 1. Chỉ cần Account ID để tìm Customer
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

      // 3. Thông tin Pet & Triệu chứng
      .input("PetId", sql.Int, data.petId ? parseInt(data.petId) : null)
      .input(
        "PetName",
        sql.NVarChar(50),
        petInfo ? petInfo.pet_name : data.petName
      )
      .input(
        "PetSpecies",
        sql.VarChar(10),
        petInfo ? petInfo.species_id : data.petSpecies
      )
      .input("Symptoms", sql.NVarChar(255), data.symptoms)
      .input("ExamType", sql.VarChar(10), data.examType)

      .execute("sp_CreateBookingExam");

    return result.recordset[0];
  } catch (error) {
    console.error("Lỗi gọi SP đặt lịch:", error);
    throw error;
  }
};
