const route = require("express").Router();
const serviceController = require("../../controllers/client/service.controller");

route.get("/examine", serviceController.examine);

route.post("/examine", serviceController.postExamine);

route.get("/infovaccine", serviceController.infovaccine);

route.get("/inoculate", serviceController.inoculate);

route.get("/product", serviceController.product)

route.get("/cart", serviceController.cart);

route.get("/products/:id", serviceController.productDetail);

route.get("/api/doctors-by-branch", serviceController.getDoctorsByBranch);

route.get("/api/available-doctors", serviceController.getAvailableDoctors);

route.get("/api/available-times", serviceController.getAvailableTimes);

route.post("/checkout", serviceController.checkout);

module.exports = route;
