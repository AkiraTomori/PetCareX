const route = require("express").Router();
const homeRoutes = require("./home.route");
const accountRoutes = require("./account.route");
const serviceRoutes = require("./service.route");
const infoRoutes = require("./info.route");
const profileRoutes = require("./profile.route");
const authMiddleware = require("../../middleware/auth.middleware");

route.use("/", authMiddleware.infoUser, authMiddleware.checkServiceStatus, homeRoutes);

route.use("/account", accountRoutes);

route.use("/service", authMiddleware.infoUser, serviceRoutes);

route.use("/info", authMiddleware.infoUser, infoRoutes);

route.use("/profile", authMiddleware.infoUser, profileRoutes);


route.use((req, res) => {
  res.render("client/pages/error-404", {
    pageTitle: "404 Not Found",
  });
});

module.exports = route;
