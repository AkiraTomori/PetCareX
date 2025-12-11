const route = require("express").Router();
const vaccineController = require("../../controllers/admin/manage-vaccine.controller.js");

route.get("/single/list", vaccineController.getSingleVaccineList);

route.get("/package/list", vaccineController.getPackageVaccineList);

route.delete("/single/list/delete/:id", vaccineController.deleteSingleVaccine);

route.get("/single/list/edit/:id", vaccineController.getSingleVaccineById);

route.post("/single/list/edit/:id", vaccineController.updateSingleVaccineById);

route.get("/single/create", vaccineController.renderSingleVaccine);

route.post("/single/create", vaccineController.createSingleVaccine);

route.get("/package/create", vaccineController.createPackage);

route.post("/package/create", vaccineController.createPackagePost);

route.get("/package/edit/:id", vaccineController.editPackage);

route.post("/package/edit/:id", vaccineController.editPackagePost);

route.delete("/package/delete/:id", vaccineController.deletePackage);

module.exports = route;
