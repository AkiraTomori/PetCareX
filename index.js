const express = require("express");
require("dotenv").config();
const getDb = require("./config/database.config");
const variableConfig = require("./config/variable.config");
const path = require("path");
const adminRoutes = require("./routes/admin/index.route");

const app = express();
const port = 5000;

app.set("view engine", "pug"); //use engine pug
app.set("views", path.join(__dirname, "views")); //set absolute path to views
app.use(express.static(path.join(__dirname, "public")));

global.pathAdmin = variableConfig.pathAdmin; //set global for admin routes Ex: http://localhost/admin/dashboard
app.locals.pathAdmin = variableConfig.pathAdmin; // set global variable for all pug files

// async function getPets() {
//   const db = await getDb();
//   const result = (await db.request().query("SELECT * FROM Pets")).recordset;
//   console.log(result);
// }
// getPets();

app.use(`/${pathAdmin}/`, adminRoutes);

app.listen(port, () => {
  console.log(`Your website is running at: http://localhost:${port}`);
});
