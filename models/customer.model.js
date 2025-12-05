const sql = require("mssql");
const getDb = require("../config/database.config");

module.exports.findAllCustomers = async () => {
    const db = await getDb();
    const result = await db.request().query(`
        SELECT 
            C.customer_id,
            C.full_name,
            C.phone_number,
            CA.loyalty,
            M.membership_type,
            A.email,
            A.citizen_id_card,
            A.date_of_birth,
            R.role_name,
            A.created_at
        FROM Customer C
        JOIN CustomerAccount CA ON C.account_id = CA.account_id
        JOIN Account A ON C.account_id = A.account_id
        JOIN Role R on R.role_id = A.role_id
        LEFT JOIN MembershipHistory MH ON CA.account_id = MH.account_id
        LEFT JOIN Membership M ON MH.membership_id = M.membership_id
        ORDER BY C.customer_id DESC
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