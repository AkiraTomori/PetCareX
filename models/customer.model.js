const sql = require("mssql");
const getDb = require("../config/database.config");

module.exports.findAllCustomers = async () => {
  const db = await getDb();
  const result = await db.request().query(`
        SELECT*
        FROM Customer C
    `);
  return result.recordset;
};

module.exports.findCustomerWithID = async (id) => {
  const db = await getDb();
  const result = await db.request().input("customer_id", sql.Int, id).query(`
        SELECT
            C.customer_id,
            C.full_name,
            C.phone_number,
            CA.loyalty
        FROM Customer C
        JOIN CustomerAccount CA ON C.account_id = CA.account_id
        WHERE C.customer_id = @customer_id
    `);
  return result.recordset[0];
};

module.exports.deleteMembershipHistory = async (accountID) => {
  const db = await getDb();
  await db.request().input("account_id", sql.Int, accountID).query(`
        DELETE FROM MembershipHistory
        WHERE account_id = @account_id     
    `);
};

module.exports.deleteCustomerAccount = async (accountID) => {
  const db = await getDb();
  await db.request().input("account_id", sql.Int, accountID).query(`
        DELETE FROM CustomerAccount
        WHERE account_id = @account_id     
    `);
};

module.exports.deleteCustomer = async (customerID) => {
  const db = await getDb();
  await db.request().input("customer_id", sql.Int, customerID).query(`
        DELETE FROM Customer
        WHERE customer_id = @customer_id     
    `);
};

module.exports.getDetailCustomer = async (id) => {
  const db = await getDb();
  const result = await db.request().input("customer_id", sql.Int, id).query(`
    SELECT TOP 1
      C.customer_id,
      C.full_name,
      C.phone_number,
      a.account_id,
      a.email,
      a.citizen_id_card,
      a.gender,
      a.date_of_birth,
      a.created_at,
      ca.loyalty,
      MH.[year],
      M.membership_type,
      M.achieve_threshold_year,
      M.retain_threshold_year
    FROM Customer C
      JOIN Account A          ON C.account_id = A.account_id
      JOIN CustomerAccount CA ON A.account_id = CA.account_id
      JOIN MembershipHistory MH ON A.account_id = MH.account_id
      JOIN Membership M       ON MH.membership_id = M.membership_id
    WHERE C.customer_id = @customer_id
    ORDER BY MH.[year] DESC;
  `);

  return result.recordset[0];
};

module.exports.getPetsByCustomerID = async (customerID) => {
  const db = await getDb();
  const result = await db.request().input("customer_id", sql.Int, customerID)
    .query(`
    SELECT
      P.pet_id,
      P.pet_name,
      S.species_name,
      P.breed,
      P.date_of_birth,  
      P.gender,
      P.health_condition
    FROM Pet P
      JOIN Species S ON P.species_id = S.species_id
    WHERE P.customer_id = @customer_id;
  `);
  return result.recordset;
};