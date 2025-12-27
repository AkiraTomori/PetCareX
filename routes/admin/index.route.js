const route = require("express").Router();
const authMiddleware = require("../../middleware/auth.middleware.js");
const dashboardRouters = require("./dashboard.route");
const serviceRouters = require("./service.route");
const branchRouters = require("./branch.route");
const staffRouters = require("./staff.route.js");
const settingRouters = require("./setting.route");
const staffPerformanceRouters = require("./staff-performance.route.js");
const customerStatisticsRouters = require("./customer-statistics.route.js");
const revenueRouters = require("./revenue.route.js");
const vetRouters = require("./vet.route.js");
const orderRouters = require("./order.route");
const profileRouters = require("./profile.route");
const manageProductRouters = require("./manage-product.route");
const customerRouters = require('./manage-customer.route.js');
const managePetRouters = require("./manage-pet.route.js");
const manageVaccineRouters = require('./manage-vaccine.route.js');
const bookingRouters = require("./booking.route.js");
const medicalRecordRouters = require("./medical-examination-record.route.js");


route.use("/booking", authMiddleware.verifyAdminToken, bookingRouters);

route.use("/medical-record", authMiddleware.verifyAdminToken, medicalRecordRouters);


route.use("/manage/vaccine-pet", authMiddleware.verifyAdminToken, managePetRouters);

route.use("/dashboard", authMiddleware.verifyAdminToken, dashboardRouters);

route.use("/service", authMiddleware.verifyAdminToken, serviceRouters);

route.use("/staff-performance", authMiddleware.verifyAdminToken, staffPerformanceRouters);

route.use('/revenue', authMiddleware.verifyAdminToken, revenueRouters);

route.use('/vet-revenue', authMiddleware.verifyAdminToken, vetRouters);

route.use("/branch", authMiddleware.verifyAdminToken, branchRouters); 

route.use("/staff", authMiddleware.verifyAdminToken, staffRouters); 

route.use('/manage-customer', authMiddleware.verifyAdminToken, customerRouters);

route.use("/setting", authMiddleware.verifyAdminToken, settingRouters); 

route.use("/customer-statistics", authMiddleware.verifyAdminToken, customerStatisticsRouters);

route.use("/order", authMiddleware.verifyAdminToken, orderRouters);

route.use("/manage-product", authMiddleware.verifyAdminToken, manageProductRouters);

route.use("/manage-vaccine", authMiddleware.verifyAdminToken, manageVaccineRouters);

route.use("/profile", authMiddleware.verifyAdminToken, profileRouters); 

route.use((req, res) => {
  res.render("admin/pages/error-404", {
    pageTitle: "404 Not Found",
  });
});

module.exports = route;
