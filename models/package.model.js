const mssql = require("mssql");
const getDb = require("../config/database.config");

module.exports.getUnusedVaccines = async (customerId) => {
  try {
    const db = await getDb();

    const result = await db
      .request()
      .input("customer_id", mssql.Int, customerId)
      .execute("sp_GetUnusedVaccinesByCustomer");

    return result.recordset;
  } catch (error) {
    console.error("Lỗi khi lấy vaccine chưa sử dụng:", error);
    throw error;
  }
};

/**
 * Lấy danh sách mũi (shot) thuộc 1 gói cụ thể:
 * phân biệt theo (invoice_id + no + pet_id + vaccine_package_id)
 */
module.exports.getPackageShots = async ({
  invoiceId,
  no,
  petId,
  packageId,
}) => {
  const pool = await getDb();

  const query = `
    SELECT 
      ips.invoice_id,
      ips.no,
      ips.vaccine_package_id,
      ips.vaccine_id,
      ips.pet_id,
      ips.booking_id,
      ips.shot_status,

      v.vaccine_name,

      b.booking_date,
      b.booking_time,
      b.booking_status,
      b.branch_id
    FROM InoculationPackageShot ips
    JOIN Vaccine v
      ON v.vaccine_id = ips.vaccine_id
    LEFT JOIN Booking b
      ON b.booking_id = ips.booking_id
    WHERE ips.invoice_id = @invoiceId
      AND ips.no = @no
      AND ips.pet_id = @petId
      AND ips.vaccine_package_id = @packageId
    ORDER BY ips.vaccine_id ASC;
  `;

  const result = await pool
    .request()
    .input("invoiceId", mssql.Int, invoiceId)
    .input("no", mssql.Int, no)
    .input("petId", mssql.Int, petId)
    .input("packageId", mssql.VarChar(10), packageId)
    .query(query);

  return result.recordset;
};
