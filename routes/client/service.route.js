const route = require("express").Router();
const serviceController = require("../../controllers/client/service.controller");


route.get("/examine", serviceController.examine);

route.get("/infovaccine", serviceController.infovaccine);

route.get("/inoculate", serviceController.inoculate);

route.get("/product", serviceController.product)

route.get("/cart", serviceController.cart);

route.get("/products/:id", serviceController.productDetail);
module.exports = route;
