const sql = require("mssql");
const config = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_SERVER,
  port: Number(process.env.DB_PORT), //must be a number
  database: process.env.DB_DATABASE,
  options: {
    encrypt: false,
    trustServerCertificate: true,
  },
};

async function getDb() {
  try {
    console.log("DB CONFIG = ", {
      user: config.user,
      server: config.server,
      port: config.port,
      database: config.database,
    });

    const pool = await sql.connect(config);
    return pool;
  } catch (error) {
    console.error("Error when connecting to database:", error);
    throw error;
  }
}

module.exports = getDb;
