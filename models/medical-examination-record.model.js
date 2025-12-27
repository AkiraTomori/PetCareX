const sql = require("mssql");
const getDb = require("../config/database.config");

// Lấy danh sách hồ sơ khám bệnh với phân trang và bộ lọc
module.exports.findMedicalRecords = async (filters) => {
  try {
    const db = await getDb();

    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const staffId = filters.staffId || null;
    const branchId = filters.branchId || null;
    const date = filters.date || null;
    const level = filters.level || null;
    const keyword = filters.keyword || null;

    const request = db
      .request()
      .input("Page", sql.Int, page)
      .input("Limit", sql.Int, limit)
      .input("StaffId", sql.Int, staffId)
      .input("BranchId", sql.VarChar(10), branchId)
      .input("Date", sql.Date, date)
      .input("Level", sql.NVarChar(20), level)
      .input("Keyword", sql.NVarChar(100), keyword);

    // Sử dụng query trực tiếp thay vì stored procedure
    const offset = (page - 1) * limit;
    
    const result = await db.request()
      .input("StaffId", sql.Int, staffId)
      .input("BranchId", sql.VarChar(10), branchId)
      .input("Date", sql.Date, date)
      .input("Level", sql.NVarChar(20), level)
      .input("Keyword", sql.NVarChar(100), keyword)
      .input("Offset", sql.Int, offset)
      .input("Limit", sql.Int, limit)
      .query(`
        WITH FilteredRecords AS (
          SELECT 
            B.booking_id,
            B.booking_date,
            B.booking_time,
            B.booking_status,
            P.pet_id,
            P.pet_name,
            SP.species_name,
            C.customer_id,
            C.full_name AS customer_name,
            C.phone_number AS customer_phone,
            ME.symptom_description,
            ME.level,
            ME.next_appointment,
            D.disease_name,
            ET.exam_type_name,
            ET.exam_price,
            S.staff_id,
            S.full_name AS staff_name,
            BR.branch_id,
            BR.branch_name
          FROM Booking B
          INNER JOIN MedicalExamination ME ON B.booking_id = ME.booking_id
          INNER JOIN Pet P ON B.pet_id = P.pet_id
          INNER JOIN Species SP ON P.species_id = SP.species_id
          INNER JOIN Customer C ON P.customer_id = C.customer_id
          INNER JOIN Staff S ON ME.staff_id = S.staff_id
          INNER JOIN Branch BR ON B.branch_id = BR.branch_id
          INNER JOIN ExaminationType ET ON ME.exam_type_id = ET.exam_type_id
          LEFT JOIN Disease D ON ME.disease_id = D.disease_id
          WHERE 
            (@StaffId IS NULL OR ME.staff_id = @StaffId)
            AND (@BranchId IS NULL OR B.branch_id = @BranchId)
            AND (@Date IS NULL OR B.booking_date = @Date)
            AND (@Level IS NULL OR ME.level = @Level)
            AND (
              @Keyword IS NULL 
              OR P.pet_name LIKE '%' + @Keyword + '%'
              OR C.full_name LIKE '%' + @Keyword + '%'
              OR C.phone_number LIKE '%' + @Keyword + '%'
            )
        )
        SELECT * FROM FilteredRecords
        ORDER BY booking_date DESC, booking_time DESC
        OFFSET @Offset ROWS
        FETCH NEXT @Limit ROWS ONLY;

        SELECT COUNT(*) AS Total FROM (
          SELECT 
            B.booking_id
          FROM Booking B
          INNER JOIN MedicalExamination ME ON B.booking_id = ME.booking_id
          INNER JOIN Pet P ON B.pet_id = P.pet_id
          INNER JOIN Customer C ON P.customer_id = C.customer_id
          WHERE 
            (@StaffId IS NULL OR ME.staff_id = @StaffId)
            AND (@BranchId IS NULL OR B.branch_id = @BranchId)
            AND (@Date IS NULL OR B.booking_date = @Date)
            AND (@Level IS NULL OR ME.level = @Level)
            AND (
              @Keyword IS NULL 
              OR P.pet_name LIKE '%' + @Keyword + '%'
              OR C.full_name LIKE '%' + @Keyword + '%'
              OR C.phone_number LIKE '%' + @Keyword + '%'
            )
        ) AS CountQuery;
      `);

    return {
      records: result.recordsets[0],
      total: result.recordsets[1][0].Total,
    };
  } catch (error) {
    console.error("Lỗi lấy danh sách hồ sơ khám:", error);
    throw error;
  }
};

// Lấy chi tiết hồ sơ khám bệnh
module.exports.getMedicalRecordById = async (bookingId) => {
  try {
    const db = await getDb();
    const result = await db
      .request()
      .input("BookingId", sql.Int, bookingId)
      .query(`
        SELECT 
          B.booking_id,
          B.booking_date,
          B.booking_time,
          B.booking_status,
          P.pet_id,
          P.pet_name,
          P.breed AS pet_breed,
          P.date_of_birth AS pet_dob,
          P.gender AS pet_gender,
          P.health_condition,
          SP.species_name,
          C.customer_id,
          C.full_name AS customer_name,
          C.phone_number AS customer_phone,
          ME.symptom_description,
          ME.level,
          ME.next_appointment,
          D.disease_id,
          D.disease_name,
          D.disease_description,
          ET.exam_type_id,
          ET.exam_type_name,
          ET.exam_type_code,
          ET.exam_price,
          S.staff_id,
          S.full_name AS staff_name,
          S.phone_number AS staff_phone,
          V.degree,
          V.specialty,
          BR.branch_id,
          BR.branch_name,
          BR.address AS branch_address,
          BR.phone_number AS branch_phone
        FROM Booking B
        INNER JOIN MedicalExamination ME ON B.booking_id = ME.booking_id
        INNER JOIN Pet P ON B.pet_id = P.pet_id
        INNER JOIN Species SP ON P.species_id = SP.species_id
        INNER JOIN Customer C ON P.customer_id = C.customer_id
        INNER JOIN Staff S ON ME.staff_id = S.staff_id
        INNER JOIN Branch BR ON B.branch_id = BR.branch_id
        INNER JOIN ExaminationType ET ON ME.exam_type_id = ET.exam_type_id
        LEFT JOIN Disease D ON ME.disease_id = D.disease_id
        LEFT JOIN Veterinarian V ON S.staff_id = V.vet_id
        WHERE B.booking_id = @BookingId
      `);

    return result.recordset[0];
  } catch (error) {
    console.error("Lỗi lấy chi tiết hồ sơ khám:", error);
    throw error;
  }
};

// Cập nhật thông tin hồ sơ khám
module.exports.updateMedicalRecord = async (bookingId, data) => {
  try {
    const db = await getDb();
    
    await db
      .request()
      .input("BookingId", sql.Int, bookingId)
      .input("ExamTypeId", sql.VarChar(10), data.exam_type_id)
      .input("SymptomDescription", sql.NVarChar(255), data.symptom_description || null)
      .input("DiseaseId", sql.VarChar(10), data.disease_id || null)
      .input("Level", sql.NVarChar(20), data.level)
      .input("NextAppointment", sql.Date, data.next_appointment || null)
      .query(`
        UPDATE MedicalExamination
        SET 
          exam_type_id = @ExamTypeId,
          symptom_description = @SymptomDescription,
          disease_id = @DiseaseId,
          level = @Level,
          next_appointment = @NextAppointment
        WHERE booking_id = @BookingId
      `);

    return true;
  } catch (error) {
    console.error("Lỗi cập nhật hồ sơ khám:", error);
    throw error;
  }
};

