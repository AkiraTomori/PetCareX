const route = require("express").Router();
const manageProductController = require("../../controllers/admin/manage-product.controller");

// Main product list page
route.get("/", manageProductController.productList);

// FOOD routes
route.get("/food/list", manageProductController.foodList);
route.get("/food/create", manageProductController.createFood);
route.post("/food/create", manageProductController.createFoodPost);
route.get("/food/edit/:id", manageProductController.editFood);
route.post("/food/edit/:id", manageProductController.editFoodPost);

// MEDICINE routes
route.get("/medicine/list", manageProductController.medicineList);
route.get("/medicine/create", manageProductController.createMedicine);
route.post("/medicine/create", manageProductController.createMedicinePost);
route.get("/medicine/edit/:id", manageProductController.editMedicine);
route.post("/medicine/edit/:id", manageProductController.editMedicinePost);

// ACCESSORY routes
route.get("/accessory/list", manageProductController.accessoryList);
route.get("/accessory/create", manageProductController.createAccessory);
route.post("/accessory/create", manageProductController.createAccessoryPost);
route.get("/accessory/edit/:id", manageProductController.editAccessory);
route.post("/accessory/edit/:id", manageProductController.editAccessoryPost);

// DELETE route (common for all types)
route.delete("/delete/:id", manageProductController.deleteProduct);

module.exports = route;
