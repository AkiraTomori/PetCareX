const route = require("express").Router();

const customerStatisticsController = require("../../controllers/admin/customer-statistics.controller");

route.get("/", customerStatisticsController.statistics);
route.get("/api", customerStatisticsController.getStatisticsAPI);

module.exports = route;