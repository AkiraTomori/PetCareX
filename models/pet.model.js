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