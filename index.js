const express = require("express");
require("dotenv").config();
console.log("SA_PASSWORD from .env =", process.env.SA_PASSWORD); // test
const variableConfig = require("./config/variable.config");
const path = require("path");
const adminRoutes = require("./routes/admin/index.route");
const clientRoutes = require("./routes/client/index.route");
const cookieParser = require("cookie-parser");

const app = express();
const port = 5000;
global.pathAdmin = variableConfig.pathAdmin; //set global for admin routes Ex: http://localhost/admin/dashboard
app.locals.pathAdmin = variableConfig.pathAdmin; // set global variable for all pug files

app.set("view engine", "pug"); //use engine pug
app.set("views", path.join(__dirname, "views")); //set absolute path to views
app.use(express.static(path.join(__dirname, "public")));
app.use(express.json()); //get json from Frontend
app.use(express.urlencoded({ extended: true })); //parse HTML form data
app.use(cookieParser());

app.use(`/${variableConfig.pathAdmin}`, adminRoutes);
app.use("/", clientRoutes);

app.listen(port, () => {
  console.log(`Your website is running at: http://localhost:${port}`);
});
