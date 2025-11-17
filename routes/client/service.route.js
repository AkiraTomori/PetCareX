const route = require("express").Router();
const serviceController = require("../../controllers/client/service.controller");

route.get("/", serviceController.service);

module.exports = route;
