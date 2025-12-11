const route = require("express").Router();

const customerStatisticsController = require("../../controllers/admin/customer-statistics.controller");
route.get("/", customerStatisticsController.statistics);

module.exports = route;