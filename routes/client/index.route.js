const route = require("express").Router();
const homeRoutes = require("./home.route");
const accountRoutes = require("./account.route");

route.use("/", homeRoutes);

route.use("/accounts", accountRoutes);

module.exports = route;
