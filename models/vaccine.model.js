const sql = require("mssql");
const getDb = require("../config/database.config");

module.exports.getALlVaccinesAndPackages = async () => {
  const db = await getDb();
  const packages = await db.request().query("SELECT * FROM VaccinePackage ");
  const vaccines = await db
    .request()
    .query("SELECT * FROM Vaccine where expiry_date >= GETDATE()");
  return { packages: packages.recordset, vaccines: vaccines.recordset };
};

module.exports.getVaccineByPackageId = async (packageId) => {
  const db = await getDb();
  const result = await db.request().input("packageId", sql.VarChar, packageId)
    .query(`SELECT v.*
            FROM Vaccine v
            INNER JOIN VaccinePackageItem vpv ON v.vaccine_id = vpv.vaccine_id
            WHERE vpv.vaccine_package_id = @packageId`);
  return result.recordset;
};

module.exports.findAllVaccines = async (page = 1, limit = 10) => {
  try {
    const db = await getDb();
    const offset = (page - 1) * limit;

    const result = await db
      .request()
      .input("Offset", sql.Int, offset)
      .input("Limit", sql.Int, limit)
      .execute("sp_GetVaccineList");

    return {
      vaccines: result.recordsets[0], // Kết quả bảng 1 (Danh sách)
      total: result.recordsets[1][0].Total, // Kết quả bảng 2 (Tổng số)
    };
  } catch (error) {
    console.error("Lỗi lấy danh sách vắc xin:", error);
    throw error;
  }
};

module.exports.findVaccinePagination = async (page, limit, filters = {}) => {
  const db = await getDb();
  const request = db.request();

  request.input("Page", page);
  request.input("Limit", limit);

  request.input("SearchText", filters.keyword || null);
  request.input("Origin", filters.origin || null);
  request.input("ExpirationStatus", filters.expiration_status || null);

  const result = await request.execute("sp_GetVaccinePagination");

  return {
    vaccines: result.recordsets[0], // Danh sách vắc xin
    total: result.recordsets[1][0].Total, // Tổng số lượng
  };
};

// 2. Xóa vắc xin
module.exports.deleteVaccine = async (id) => {
  try {
    const db = await getDb();

    // Gọi SP xóa (Logic kiểm tra ràng buộc đã nằm trong SQL)
    const result = await db
      .request()
      .input("VaccineId", sql.Int, id)
      .execute("sp_DeleteVaccine");

    // Lấy kết quả trả về từ SP: { Success: 1/0, Message: '...' }
    const status = result.recordset[0];

    return {
      success: status.Success === 1,
      message: status.Message,
    };
  } catch (error) {
    console.error("Lỗi xóa vắc xin:", error);
    throw error;
  }
};

// 3. Tìm theo ID
module.exports.findVaccineById = async (id) => {
  try {
    const db = await getDb();
    const result = await db
      .request()
      .input("VaccineId", sql.Int, id)
      .execute("sp_GetVaccineById");

    return result.recordset[0];
  } catch (error) {
    console.error("Lỗi tìm vắc xin:", error);
    throw error;
  }
};

// 4. Cập nhật
module.exports.updateVaccine = async (id, data) => {
  try {
    const db = await getDb();
    await db
      .request()
      .input("VaccineId", sql.Int, id)
      .input("VaccineName", sql.NVarChar(50), data.vaccine_name)
      .input("Origin", sql.NVarChar(15), data.origin)
      .input("EntryDate", sql.Date, data.entry_date)
      .input("ExpiryDate", sql.Date, data.expiry_date)
      .input("UnitPrice", sql.Decimal(15, 2), data.unit_price)
      .input("VaccineDosage", sql.NVarChar(10), data.vaccine_dosage)
      .execute("sp_UpdateVaccine");

    return true;
  } catch (error) {
    console.error("Lỗi cập nhật vắc xin:", error);
    throw error;
  }
};

// 5. Tạo mới
module.exports.createVaccine = async (data) => {
  try {
    const db = await getDb();
    await db
      .request()
      .input("VaccineName", sql.NVarChar(50), data.vaccine_name)
      .input("Origin", sql.NVarChar(15), data.origin)
      .input("EntryDate", sql.Date, data.entry_date)
      .input("ExpiryDate", sql.Date, data.expiry_date)
      .input("UnitPrice", sql.Decimal(15, 2), data.unit_price)
      .input("VaccineDosage", sql.NVarChar(10), data.vaccine_dosage)
      .execute("sp_CreateVaccine");

    return true;
  } catch (error) {
    console.error("Lỗi tạo vắc xin:", error);
    throw error;
  }
};

module.exports.findAllVaccinePackages = async (
  page = 1,
  limit = 10,
  filters = {}
) => {
  try {
    const db = await getDb();

    const request = db.request();
    request.input("Page", sql.Int, page);
    request.input("Limit", sql.Int, limit);
    request.input("SearchText", sql.NVarChar, filters.keyword || null);
    request.input("DiscountRange", sql.VarChar, filters.discount || null);

    const result = await request.execute("sp_GetVaccinePackageList");
    return {
      packages: result.recordsets[0], // Danh sách gói
      total: result.recordsets[1][0].Total, // Tổng số lượng
    };
  } catch (error) {
    console.error("Lỗi lấy danh sách gói tiêm:", error);
    throw error;
  }
};

module.exports.createVaccinePackage = async (data) => {
  try {
    const db = await getDb();
    const result = await db
      .request()
      .input("PackageName", sql.NVarChar(50), data.name)
      .input("Discount", sql.Decimal(4, 2), data.discount) // Truyền vào số thập phân (vd 0.1)
      .execute("sp_CreateVaccinePackage");

    // Trả về ID gói mới vừa tạo
    return result.recordset[0].new_package_id;
  } catch (error) {
    console.error("Lỗi tạo gói vắc xin:", error);
    throw error;
  }
};

// Thêm chi tiết (Vắc xin vào gói)
module.exports.addVaccineToPackage = async (vaccineId, packageId) => {
  try {
    const db = await getDb();
    await db
      .request()
      .input("VaccineId", sql.Int, vaccineId)
      .input("PackageId", sql.VarChar(10), packageId)
      .execute("sp_AddVaccineToPackage");
  } catch (error) {
    console.error("Lỗi thêm chi tiết gói:", error);
    throw error;
  }
};

// Lấy thông tin gói
module.exports.findVaccinePackageById = async (id) => {
  const db = await getDb();
  const result = await db
    .request()
    .input("PackageId", sql.VarChar(10), id)
    .execute("sp_GetVaccinePackageById");
  return result.recordset[0];
};

// Lấy danh sách ID vắc xin trong gói
module.exports.findVaccinesInPackage = async (id) => {
  const db = await getDb();
  const result = await db
    .request()
    .input("PackageId", sql.VarChar(10), id)
    .execute("sp_GetVaccinesInPackage");
  return result.recordset; // Trả về mảng các object [{vaccine_id: 1}, {vaccine_id: 2}]
};

// Cập nhật thông tin gói
module.exports.updateVaccinePackage = async (id, data) => {
  const db = await getDb();
  await db
    .request()
    .input("PackageId", sql.VarChar(10), id)
    .input("PackageName", sql.NVarChar(50), data.name)
    .input("Discount", sql.Decimal(4, 2), data.discount)
    .execute("sp_UpdateVaccinePackage");
};

// Xóa chi tiết gói cũ
module.exports.deleteVaccinesInPackage = async (id) => {
  const db = await getDb();
  await db
    .request()
    .input("PackageId", sql.VarChar(10), id)
    .execute("sp_DeleteVaccinesInPackage");
};

module.exports.deleteVaccinePackage = async (id) => {
  try {
    const db = await getDb();
    const result = await db
      .request()
      .input("PackageId", sql.VarChar(10), id)
      .execute("sp_DeleteVaccinePackage");

    const status = result.recordset[0];
    return {
      success: status.Success === 1,
      message: status.Message,
    };
  } catch (error) {
    console.error("Lỗi xóa gói vắc xin:", error);
    throw error;
  }
};

module.exports.getVaccineOrigin = async () => {
  try {
    const db = await getDb();
    const result = await db
      .request()
      .query("SELECT DISTINCT Origin FROM Vaccine");
    return result.recordset.map((row) => row.Origin);
  } catch (error) {
    console.error("Lỗi lấy danh sách xuất xứ vắc xin:", error);
    throw error;
  }
};

module.exports.findVaccinesByIds = async (vaccineIds) => {
  try {
    if (!vaccineIds || vaccineIds.length === 0) return [];

    const db = await getDb();
    const idsString = vaccineIds.join(",");
    const query = `SELECT * FROM Vaccine WHERE vaccine_id IN (${idsString})`;
    const result = await db.request().query(query);
    return result.recordset;
  } catch (error) {
    console.error("Lỗi lấy vắc xin theo IDs:", error);
    throw error;
  }
};

// Lấy các chi nhánh có stock cho vaccine
module.exports.getBranchesByVaccineId = async (vaccineId) => {
  try {
    const db = await getDb();
    const result = await db.request().input("VaccineId", sql.Int, vaccineId)
      .query(`
        SELECT B.*, VB.stock
        FROM Branch B
        INNER JOIN VaccineBranch VB ON B.branch_id = VB.branch_id
        WHERE VB.vaccine_id = @VaccineId AND VB.stock > 0
      `);

    // Nếu không có data trong VaccineBranch, trả về tất cả chi nhánh
    if (result.recordset.length === 0) {
      const allBranches = await db.request().query(`
        SELECT *, 999 as stock FROM Branch WHERE branch_status = 'active'
      `);
      return allBranches.recordset;
    }

    return result.recordset;
  } catch (error) {
    console.error("Lỗi lấy chi nhánh có vaccine:", error);
    throw error;
  }
};

// Kiểm tra vaccine có tồn kho ở ít nhất 1 chi nhánh
module.exports.hasStockInAnyBranch = async (vaccineId) => {
  try {
    const db = await getDb();
    const result = await db.request().input("VaccineId", sql.Int, vaccineId)
      .query(`
        SELECT COUNT(*) as count
        FROM VaccineBranch
        WHERE vaccine_id = @VaccineId AND stock > 0
      `);

    // Nếu không có data trong VaccineBranch, coi như có stock (fallback)
    if (result.recordset[0].count === 0) {
      // Kiểm tra xem bảng VaccineBranch có data không
      const checkTable = await db.request().query(`
        SELECT COUNT(*) as total FROM VaccineBranch
      `);

      if (checkTable.recordset[0].total === 0) {
        return true; // Fallback: cho phép hiển thị
      }
    }

    return result.recordset[0].count > 0;
  } catch (error) {
    console.error("Lỗi kiểm tra tồn kho vaccine:", error);
    return true; // Fallback: cho phép hiển thị nếu có lỗi
  }
};
