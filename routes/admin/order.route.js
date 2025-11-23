const route = require("express").Router();
const orderController = require("../../controllers/admin/order.controller");

route.get("/examination/list", orderController.examinationList);

route.get("/inoculation/list", orderController.inoculationList);

route.get("/product/list", orderController.productList);

module.exports = route;
