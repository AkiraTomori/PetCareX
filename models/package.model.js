const mssql = require("mssql");
const getDb = require("../config/database.config");

/**
 * Lấy danh sách "gói tiêm đã mua" theo customer.
 * Mỗi dòng đại diện 1 gói cụ thể trong 1 invoice detail (invoice_id + no)
 * và theo 1 pet_id (vì InoculationPackageShot gắn pet_id).
 */
module.exports.getPackagesByCustomer = async (customerId) => {
  const pool = await getDb();

  const query = `
    SELECT 
      i.invoice_id,
      i.invoice_status,
      i.created_at,
      i.branch_id,

      ipd.no,  -- VERY IMPORTANT: phân biệt từng dòng package detail trong invoice
      ipd.vaccine_package_id,
      vp.vaccine_package_name,

      ips.pet_id,
      p.pet_name,

      SUM(CASE WHEN ips.shot_status = 'done' THEN 1 ELSE 0 END) AS done_shots,
      SUM(CASE WHEN ips.shot_status = 'scheduled' THEN 1 ELSE 0 END) AS scheduled_shots,
      SUM(CASE WHEN ips.shot_status = 'pending' THEN 1 ELSE 0 END) AS pending_shots,
      COUNT(*) AS total_shots
    FROM Invoice i
    JOIN InoculationPackageDetail ipd
      ON ipd.invoice_id = i.invoice_id
    JOIN VaccinePackage vp
      ON vp.vaccine_package_id = ipd.vaccine_package_id
    JOIN InoculationPackageShot ips
      ON ips.invoice_id = ipd.invoice_id
     AND ips.no = ipd.no
     AND ips.vaccine_package_id = ipd.vaccine_package_id
    JOIN Pet p
      ON p.pet_id = ips.pet_id
    WHERE i.customer_id = @customerId
      AND i.invoice_type = 'inoculation'
    GROUP BY
      i.invoice_id, i.invoice_status, i.created_at, i.branch_id,
      ipd.no, ipd.vaccine_package_id, vp.vaccine_package_name,
      ips.pet_id, p.pet_name
    ORDER BY i.created_at DESC, i.invoice_id DESC, ipd.no ASC;
  `;

  const result = await pool
    .request()
    .input("customerId", mssql.Int, customerId)
    .query(query);

  return result.recordset;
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
