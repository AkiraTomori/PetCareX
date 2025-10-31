const route = require("express").Router();
const accountRouters = require("./account.route");
const dashboardRouters = require("./dashboard.route");

route.use("/account", accountRouters);
route.use("/dashboard", dashboardRouters);

module.exports = route;
