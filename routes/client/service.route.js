const route = require("express").Router();
const serviceController = require("../../controllers/client/service.controller");
const packageController = require("../../controllers/client/package.controller");
route.get("/examine", serviceController.examine);

route.post("/examine", serviceController.postExamine);

// route.get("/infovaccine", serviceController.infovaccine);

route.get("/inoculate", serviceController.inoculate);

route.post("/inoculate", serviceController.postInoculate);
// route.post("/inoculate/use", serviceController.createUseBooking);
route.get("/product", serviceController.product)

route.get("/cart", serviceController.cart);

route.get("/products/:id", serviceController.productDetail);

route.get("/api/doctors-by-branch", serviceController.getDoctorsByBranch);

route.get("/api/available-doctors", serviceController.getAvailableDoctors);

route.get("/api/available-times", serviceController.getAvailableTimes);

route.post("/checkout", serviceController.checkout);

// route.post("/vaccine-package/book-shot", packageController.bookPackageShot);
module.exports = route;
