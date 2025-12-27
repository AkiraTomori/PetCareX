const sql = require("mssql");
const getDb = require("../config/database.config");

module.exports.createBookingExam = async (data, user) => {
  try {
    const db = await getDb();

    const result = await db
      .request()
      .input("CustomerId", sql.Int, user.customer_id)
      .input("BranchId", sql.VarChar(10), data["branch-service-booking"])
      .input("AppointmentDate", sql.Date, data["date-service-booking"])
      .input("AppointmentTime", sql.VarChar(8), data["time-service-booking"])
      .input(
        "DoctorId",
        sql.Int,
        data.doctorId ? parseInt(data.doctorId) : null
      )

      .input("PetId", sql.Int, parseInt(data.petId))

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

// module.exports.createBookingPackageFirstShot = async (data, user) => {
//   const db = await getDb();

//   const result = await db
//     .request()
//     .input("AccountId", sql.Int, user.account_id)
//     .input("BranchId", sql.VarChar(10), data.branch)
//     .input("AppointmentDate", sql.Date, data.appointmentDate)
//     .input("AppointmentTime", sql.Time(0), data.appointmentTime)
//     .input("PetId", sql.Int, parseInt(data.petId))
//     .input("VaccinePackageId", sql.VarChar(10), data.vaccinePackageId) // <-- gói
//     .input("FirstVaccineId", sql.Int, parseInt(data.firstVaccineId))   // <-- mũi đầu (nếu bạn cho chọn)
//     .execute("sp_CreateBookingPackage_FirstShot");

//   return result.recordset[0];
// };

// module.exports.createBookingPackageNextShot = async (data, user) => {
//   const db = await getDb();

//   const result = await db
//     .request()
//     .input("AccountId", sql.Int, user.account_id)
//     .input("BranchId", sql.VarChar(10), data.branch)
//     .input("AppointmentDate", sql.Date, data.appointmentDate)
//     .input("AppointmentTime", sql.Time(0), data.appointmentTime)
//     .input("PetId", sql.Int, parseInt(data.petId))
//     .input("InvoiceId", sql.Int, parseInt(data.invoiceId))
//     .input("No", sql.Int, parseInt(data.no))
//     .input("VaccineId", sql.Int, parseInt(data.vaccineId))
//     .execute("sp_CreateBookingPackage_NextShot");

//   return result.recordset[0];
// };

module.exports.createBookingInoculate = async (data, user) => {
  try {
    if (!user || !user.account_id) {
      throw new Error("AUTH_REQUIRED");
    }

    const db = await getDb();

    // Convert vaccineIds array to comma-separated string
    let vaccineIdsString = '';
    if (Array.isArray(data.vaccineIds) && data.vaccineIds.length > 0) {
      vaccineIdsString = data.vaccineIds.map(id => parseInt(id, 10)).join(',');
    } else if (data.vaccineId) {
      // Fallback for single vaccine ID (backward compatibility)
      vaccineIdsString = String(parseInt(data.vaccineId, 10));
    } else {
      throw new Error("Vui lòng chọn ít nhất một vaccine");
    }

    const result = await db
      .request()
      .input("AccountId", sql.Int, user.account_id)
      .input("BranchId", sql.VarChar(10), data.branch)
      .input("AppointmentDate", sql.Date, data.appointmentDate)
      .input("AppointmentTime", sql.VarChar(8), data.appointmentTime)
      .input("PetId", sql.Int, parseInt(data.petId, 10))
      .input("VaccineIds", sql.NVarChar(sql.MAX), vaccineIdsString)
      .input("VaccinePackageId", sql.VarChar(10), data.vaccinePackageId || null)
      .input("BookingType", sql.NVarChar(20), data.bookingType || "inoculation")
      .input("BookingAction", sql.NVarChar(20), data.bookingAction || "buy")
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

module.exports.getExamBookingDetail = async (bookingId) => {
  try {
    const db = await getDb();
    const result = await db.request().input("BookingId", sql.Int, bookingId)
      .query(`
        SELECT
          -- Booking information
          B.booking_id,
          B.booking_date,
          B.booking_time,
          B.booking_status,
          B.booking_type,
          
          -- Pet information
          P.pet_id,
          P.pet_name,
          P.breed AS pet_breed,
          P.date_of_birth AS pet_dob,
          P.gender AS pet_gender,
          P.health_condition,
          
          -- Species
          SP.species_name,
          
          -- Branch information
          BR.branch_id,
          BR.branch_name,
          BR.address AS branch_address,
          BR.phone_number AS branch_phone,
          
          -- Customer information
          C.customer_id,
          C.full_name AS customer_name,
          C.phone_number AS customer_phone,
          
          -- Medical Examination information
          ME.symptom_description,
          ME.next_appointment,
          ME.level AS exam_level,
          
          -- Disease information
          D.disease_id,
          D.disease_name,
          D.disease_description,
          
          -- Examination Type
          ET.exam_type_id,
          ET.exam_type_name,
          ET.exam_type_code,
          ET.exam_price,
          
          -- Veterinarian/Staff information
          S.staff_id,
          S.full_name AS staff_name,
          S.phone_number AS staff_phone,
          
          -- Veterinarian specific info
          V.degree,
          V.specialty,
          
          -- Invoice information (if exists)
          I.invoice_id,
          I.created_at AS invoice_date,
          I.payment_method,
          I.invoice_status,
          I.total_price,
          I.invoice_type,
          
          -- Invoice Staff
          InvStaff.staff_id AS invoice_staff_id,
          InvStaff.full_name AS invoice_staff_name
          
        FROM Booking B
        JOIN Pet P ON B.pet_id = P.pet_id
        JOIN Species SP ON P.species_id = SP.species_id
        JOIN Branch BR ON B.branch_id = BR.branch_id
        JOIN Customer C ON P.customer_id = C.customer_id
        LEFT JOIN MedicalExamination ME ON B.booking_id = ME.booking_id
        LEFT JOIN Disease D ON ME.disease_id = D.disease_id
        LEFT JOIN ExaminationType ET ON ME.exam_type_id = ET.exam_type_id
        LEFT JOIN Staff S ON ME.staff_id = S.staff_id
        LEFT JOIN Veterinarian V ON S.staff_id = V.vet_id
        LEFT JOIN Invoice I ON I.invoice_id = (
          SELECT TOP 1 invoice_id
          FROM Invoice
          WHERE customer_id = C.customer_id
          AND invoice_type = 'exam'
          AND invoice_id IN (
            SELECT invoice_id 
            FROM MedicalExaminationInvoiceDetail
          )
          AND created_at >= B.booking_date
          ORDER BY created_at ASC
        )
        LEFT JOIN Staff InvStaff ON I.staff_id = InvStaff.staff_id
        WHERE B.booking_id = @BookingId
      `);

    return result.recordset[0];
  } catch (error) {
    console.error("Error fetching exam booking detail:", error);
    throw error;
  }
};

module.exports.getInoculationBookingDetail = async (bookingId) => {
  try {
    const db = await getDb();
    const result = await db.request().input("BookingId", sql.Int, bookingId)
      .query(`
        SELECT
          -- Booking information
          B.booking_id,
          B.booking_date,
          B.booking_time,
          B.booking_status,
          B.booking_type,
          
          -- Pet information
          P.pet_id,
          P.pet_name,
          P.breed AS pet_breed,
          P.date_of_birth AS pet_dob,
          P.gender AS pet_gender,
          P.health_condition,
          
          -- Species
          SP.species_name,
          
          -- Branch information
          BR.branch_id,
          BR.branch_name,
          BR.address AS branch_address,
          BR.phone_number AS branch_phone,
          
          -- Customer information
          C.customer_id,
          C.full_name AS customer_name,
          C.phone_number AS customer_phone,
          
          -- Inoculation information
          INOC.staff_id,
          
          -- Staff information
          S.staff_id,
          S.full_name AS staff_name,
          S.phone_number AS staff_phone,
          
          -- Check if it's a package booking
          BP.vaccine_package_id,
          VP.vaccine_package_name,
          VP.vaccine_package_discount,
          
          -- Invoice information (if exists)
          I.invoice_id,
          I.created_at AS invoice_date,
          I.payment_method,
          I.invoice_status,
          I.total_price,
          I.invoice_type,
          
          -- Invoice Staff
          InvStaff.staff_id AS invoice_staff_id,
          InvStaff.full_name AS invoice_staff_name
          
        FROM Booking B
        JOIN Pet P ON B.pet_id = P.pet_id
        JOIN Species SP ON P.species_id = SP.species_id
        JOIN Branch BR ON B.branch_id = BR.branch_id
        JOIN Customer C ON P.customer_id = C.customer_id
        LEFT JOIN Inoculation INOC ON B.booking_id = INOC.booking_id
        LEFT JOIN Staff S ON INOC.staff_id = S.staff_id
        LEFT JOIN BookingPackage BP ON B.booking_id = BP.booking_id
        LEFT JOIN VaccinePackage VP ON BP.vaccine_package_id = VP.vaccine_package_id
        LEFT JOIN Invoice I ON I.invoice_id = (
          SELECT TOP 1 invoice_id
          FROM Invoice
          WHERE customer_id = C.customer_id
          AND invoice_type = 'inoculation'
          AND (
            invoice_id IN (SELECT invoice_id FROM InoculationSingleDetail)
            OR invoice_id IN (SELECT invoice_id FROM InoculationPackageDetail)
          )
          AND created_at >= B.booking_date
          ORDER BY created_at ASC
        )
        LEFT JOIN Staff InvStaff ON I.staff_id = InvStaff.staff_id
        WHERE B.booking_id = @BookingId
      `);

    const booking = result.recordset[0];

    if (!booking) {
      return null;
    }

    // Initialize default values
    booking.vaccines = [];
    booking.is_package = false;

    // Get vaccine details based on booking type
    if (booking.vaccine_package_id) {
      // Package booking - get vaccines from VaccinePackageItem
      const shotsResult = await db
        .request()
        .input("VaccinePackageId", sql.VarChar(10), booking.vaccine_package_id)
        .query(`
          SELECT 
            VPI.vaccine_id,
            V.vaccine_name,
            V.origin,
            V.unit_price,
            V.vaccine_dosage,
            V.expiry_date,
            'pending' AS shot_status
          FROM VaccinePackageItem VPI
          JOIN Vaccine V ON VPI.vaccine_id = V.vaccine_id
          WHERE VPI.vaccine_package_id = @VaccinePackageId
          ORDER BY VPI.vaccine_id
        `);

      booking.vaccines = shotsResult.recordset || [];
      booking.is_package = true;
    } else {
      // Single vaccine booking - get from VaccineInoculation
      const vaccineResult = await db
        .request()
        .input("BookingId", sql.Int, bookingId).query(`
          SELECT 
            VI.vaccine_id,
            V.vaccine_name,
            V.origin,
            V.unit_price,
            V.vaccine_dosage,
            V.expiry_date
          FROM VaccineInoculation VI
          JOIN Vaccine V ON VI.vaccine_id = V.vaccine_id
          WHERE VI.booking_id = @BookingId
        `);

      booking.vaccines = vaccineResult.recordset || [];
      booking.is_package = false;
    }

    return booking;
  } catch (error) {
    console.error("Error fetching inoculation booking detail:", error);
    throw error;
  }
};
