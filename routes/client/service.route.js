const route = require("express").Router();
const serviceController = require("../../controllers/client/service.controller");


route.get("/examine", serviceController.examine);
// Cường bổ sung đoạn này nha (dòng 8)
route.get("/infovaccine", serviceController.infovaccine);

route.get("/inoculate", serviceController.inoculate);

route.get("/product", serviceController.buyProduct)

route.get("/cart", serviceController.cart);

module.exports = route;
