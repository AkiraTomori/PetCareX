const route = require("express").Router();
const homeRoutes = require("./home.route");
const accountRoutes = require("./account.route");
const serviceRoutes = require("./service.route");
const infoRoutes = require("./info.route");
const authMiddleware = require("../../middleware/auth.middleware");

route.use("/", authMiddleware.infoUser, homeRoutes);

route.use("/account", accountRoutes);

route.use("/service", authMiddleware.infoUser, serviceRoutes);

route.use("/info", authMiddleware.infoUser, infoRoutes);
module.exports = route;
