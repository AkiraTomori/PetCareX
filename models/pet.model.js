const sql = require("mssql");
const getDb = require("../config/database.config");

module.exports.getAllSpecies = async () => {
  const db = await getDb();
  const result = await db.request().query(` 
      SELECT *
      FROM Species
  `);
  return result.recordset;
};

module.exports.getAllExamTypes = async () => {
  const db = await getDb();
  const result = await db.request().query(`
      SELECT * FROM ExaminationType
    `);
  return result.recordset;
};

module.exports.getAllDiseases = async () => {
  const db = await getDb();
  const result = await db.request().query(`
      SELECT * FROM Disease
    `);
  return result.recordset;
};


module.exports.getPetsByCustomerId = async (customerId) => {
  const db = await getDb();
  const result = await db.request().input("customerId", sql.Int, customerId)
    .query(`
      SELECT p.*, s.species_name
      FROM Pet p
      JOIN Species s ON p.species_id = s.species_id
      WHERE p.customer_id = @customerId
      ORDER BY p.pet_name
    `);
  return result.recordset;
};

module.exports.addPet = async (petData) => {
  try {
    const db = await getDb();
    const result = await db
      .request()
      .input("PetName", sql.NVarChar, petData.pet_name)
      .input("SpeciesId", sql.VarChar, petData.species_id)
      .input("Gender", sql.NVarChar, petData.gender)
      .input("Breed", sql.NVarChar, petData.breed || null)
      .input("DateOfBirth", sql.Date, petData.date_of_birth || null)
      .input("HealthCondition", sql.NVarChar, petData.health_condition || null)
      .input("CustomerId", sql.Int, petData.customer_id)
      .execute("sp_AddPet");
    
    if (result.recordset && result.recordset.length > 0) {
      return {
        new_pet_id: result.recordset[0].new_pet_id,
        success: true
      };
    }
    return { success: false };
  } catch (error) {
    console.error("Lỗi khi thêm thú cưng:", error);
    throw error;
  }
};

module.exports.updatePet = async (petId, petData) => {
  try {
    const db = await getDb();
    const result = await db
      .request()
      .input("PetId", sql.Int, petId)
      .input("PetName", sql.NVarChar, petData.pet_name)
      .input("SpeciesId", sql.VarChar, petData.species_id)
      .input("Gender", sql.NVarChar, petData.gender)
      .input("Breed", sql.NVarChar, petData.breed || null)
      .input("DateOfBirth", sql.Date, petData.date_of_birth || null)
      .input("HealthCondition", sql.NVarChar, petData.health_condition || null)
      .execute("sp_UpdatePet");
    return result.rowsAffected[0] > 0;
  } catch (error) {
    console.error("Lỗi khi cập nhật thú cưng:", error);
    throw error;
  }
};

module.exports.deletePet = async (petId) => {
  try {
    const db = await getDb();
    const result = await db
      .request()
      .input("PetId", sql.Int, petId)
      .execute("sp_DeletePet");

    if (result.recordset && result.recordset.length > 0) {
      return result.recordset[0].ResultCode;
    }
    return 0; // Mặc định là không tìm thấy
  } catch (error) {
    console.error("Lỗi Model deletePet:", error);
    throw error;
  }
};
