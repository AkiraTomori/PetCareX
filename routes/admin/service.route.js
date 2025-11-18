const route = require("express").Router();
const { Router } = require("express");
const serviceController = require("../../controllers/admin/service.controller")


route.get("/list", serviceController.list)

route.get("/create", serviceController.create)

route.get("/buyProduct", serviceController.buyProduct)

module.exports = route;
