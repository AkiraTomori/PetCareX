const route = require("express").Router();
const homeRoutes = require("./home.route");
const accountRoutes = require("./account.route");
const serviceRoutes = require("./service.route");

route.use("/", homeRoutes);

route.use("/account", accountRoutes);

route.use("/service", serviceRoutes);

module.exports = route;
