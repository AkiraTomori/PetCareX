const route = require("express").Router();
const authMiddleware = require("../../middleware/auth.middleware.js");
const dashboardRouters = require("./dashboard.route");
const serviceRouters = require("./service.route");
const branchRouters = require("./branch.route");
const userRouters = require("./user.route");
const settingRouters = require("./setting.route");
const revenueRouters = require("./revenue.route.js");
const orderRouters = require("./order.route");

route.use("/dashboard", authMiddleware.verifyAdminToken, dashboardRouters);

route.use("/service", authMiddleware.verifyAdminToken, serviceRouters);

route.use('/revenue', authMiddleware.verifyAdminToken, revenueRouters);

route.use("/branch", authMiddleware.verifyAdminToken, branchRouters); 

route.use("/user", authMiddleware.verifyAdminToken, userRouters); 

route.use("/setting", authMiddleware.verifyAdminToken, settingRouters); 

route.use("/order", authMiddleware.verifyAdminToken, orderRouters);

route.use((req, res) => {
  res.render("admin/pages/error-404", {
    pageTitle: "404 Not Found",
  });
});

module.exports = route;
