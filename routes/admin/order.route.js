const route = require("express").Router();
const orderController = require("../../controllers/admin/order.controller");

route.get("/examination/list", orderController.examinationList);

route.get("/inoculation/list", orderController.inoculationList);

route.get("/inoculation/detail/:id", orderController.detailInoculation);

route.get("/product/list", orderController.productList);

route.get("/product/detail/:id", orderController.productDetail);

route.get("/examination/detail/:id", orderController.detailExam);

route.patch("/examination/update/:id", orderController.update);

route.patch("/inoculation/update/:id", orderController.updateInoculation);

route.patch("/inoculation/shot/update", orderController.updateShotStatus);

module.exports = route;
