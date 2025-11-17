const route = require("express").Router();
const tourController = require("../../controllers/admin/service.controller")


route.get("/list", tourController.list)

// route.get("/create", tourController.create)

module.exports = route;
