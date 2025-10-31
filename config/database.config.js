const sql = require("mssql");
const config = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_SEVER,
  port: Number(process.env.DB_PORT), //must be a number
  database: process.env.DB_DATABASE,
  options: {
    encrypt: false,
    trustServerCertificate: true,
  },
};

async function getDb() {
  const pool = await sql.connect(config);
  return pool;
}

module.exports = getDb;
