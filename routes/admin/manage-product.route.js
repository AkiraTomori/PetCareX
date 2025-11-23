const route = require("express").Router();
const manageProductController = require("../../controllers/admin/manage-product.controller");

route.get("/", manageProductController.productList);
route.get("/food/list", manageProductController.foodList);
route.get("/medicine/list", manageProductController.medicineList);
route.get("/accessory/list", manageProductController.accessoryList);
route.get("/food/create", manageProductController.createFood);
route.get("/medicine/create", manageProductController.createMedicine);
route.get("/accessory/create", manageProductController.createAccessory);

module.exports = route;