const route = require("express").Router();
const staffPerformanceController = require("../../controllers/admin/staff-performance.controller.js");

route.get("/", staffPerformanceController.report);


module.exports = route;
