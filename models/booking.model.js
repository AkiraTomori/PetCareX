const sql = require("mssql");
const getDb = require("../config/database.config");

module.exports.createBookingExam = async (data, user) => {
    try {
        const db = await getDb();
        const result = await db.request()
            // 1. Chỉ cần Account ID để tìm Customer
            .input("AccountId", sql.Int, user.account_id)
            
            // 2. Thông tin lịch hẹn
            .input("BranchId", sql.VarChar(10), data.branch)
            .input("AppointmentDate", sql.Date, data.appointmentDate)
            .input("AppointmentTime", sql.VarChar(8), data.appointmentTime)
            .input("DoctorId", sql.Int, parseInt(data.doctorId))
            
            // 3. Thông tin Pet & Triệu chứng (Bỏ FullName, Phone)
            .input("PetName", sql.NVarChar(50), data.petName)
            .input("PetSpecies", sql.VarChar(10), data.petSpecies)
            .input("Symptoms", sql.NVarChar(255), data.symptoms)
            .input("ServiceType", sql.VarChar(10), data.serviceType) 
            
            .execute("sp_CreateBookingExam");
            
        return result.recordset[0];
    } catch (error) {
        console.error("Lỗi gọi SP đặt lịch:", error);
        throw error;
    }
};