const route = require("express").Router();
const staffPerformanceController = require("../../controllers/admin/staff-performance.controller.js");

route.get("/", staffPerformanceController.report);
route.get("/branches", staffPerformanceController.getBranches);
route.get("/api", staffPerformanceController.getStatisticsAPI);

module.exports = route;
