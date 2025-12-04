const route = require("express").Router();
const homeRoutes = require("./home.route");
const accountRoutes = require("./account.route");
const serviceRoutes = require("./service.route");
const infoRoutes = require("./info.route")

route.use("/", homeRoutes);

route.use("/account", accountRoutes);

route.use("/service", serviceRoutes);

route.use("/info", infoRoutes); 
module.exports = route;
