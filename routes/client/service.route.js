const route = require("express").Router();
const serviceController = require("../../controllers/client/service.controller");

// route.get("/", serviceController.service);

route.get("/buyProduct", serviceController.buyProduct)

module.exports = route;
