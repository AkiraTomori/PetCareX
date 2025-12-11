const route = require("express").Router();
const authMiddleware = require("../../middleware/auth.middleware.js");
const dashboardRouters = require("./dashboard.route");
const serviceRouters = require("./service.route");
const branchRouters = require("./branch.route");
const staffRouters = require("./staff.route.js");
const settingRouters = require("./setting.route");
const revenueRouters = require("./revenue.route.js");
const orderRouters = require("./order.route");
const profileRouters = require("./profile.route");
const manageProductRouters = require("./manage-product.route");
const customerRouters = require('./manage-customer.route.js');
const managePetRouters = require("./manage-pet.route.js");

route.use("/manage/vaccine-pet", authMiddleware.verifyAdminToken, managePetRouters);
const manageVaccineRouters = require('./manage-vaccine.route.js');

route.use("/dashboard", authMiddleware.verifyAdminToken, dashboardRouters);

route.use("/service", authMiddleware.verifyAdminToken, serviceRouters);

route.use('/revenue', authMiddleware.verifyAdminToken, revenueRouters);

route.use("/branch", authMiddleware.verifyAdminToken, branchRouters); 

route.use("/staff", authMiddleware.verifyAdminToken, staffRouters); 

route.use('/manage-customer', authMiddleware.verifyAdminToken, customerRouters);

route.use("/setting", authMiddleware.verifyAdminToken, settingRouters); 

route.use("/order", authMiddleware.verifyAdminToken, orderRouters);

route.use("/manage/product", authMiddleware.verifyAdminToken, manageProductRouters);

route.use("/manage-vaccine", authMiddleware.verifyAdminToken, manageVaccineRouters);

route.use("/profile", authMiddleware.verifyAdminToken, profileRouters); 

route.use((req, res) => {
  res.render("admin/pages/error-404", {
    pageTitle: "404 Not Found",
  });
});

module.exports = route;
