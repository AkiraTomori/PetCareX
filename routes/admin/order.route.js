const route = require("express").Router();
const orderController = require("../../controllers/admin/order.controller");

route.get("/examination/list", orderController.examinationList);

route.get("/inoculation/list", orderController.inoculationList);

route.get("/product/list", orderController.productList);

route.get("/product/detail/:id", orderController.productDetail);

route.get("/", orderController.orderHome);

route.get("/detail/:id", orderController.orderDetail);

route.patch("/update-status/:id", orderController.updateOrderStatus);
module.exports = route;
