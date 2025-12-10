const sql = require("mssql");
const getDb = require("../config/database.config");

module.exports.getALlVaccinesAndPackages = async () => {
  const db = await getDb();
  const packages = await db.request().query("SELECT * FROM VaccinePackage");
  const vaccines = await db.request().query("SELECT * FROM Vaccine");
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
