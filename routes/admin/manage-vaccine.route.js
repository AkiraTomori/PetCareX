const route = require("express").Router();
const vaccineController = require("../../controllers/admin/manage-vaccine.controller.js");

route.get("/single/list", vaccineController.getSingleVaccineList);

route.get("/package/list", vaccineController.getPackageVaccineList);

route.delete("/single/list/delete/:id", vaccineController.deleteSingleVaccine);

route.get("/single/list/edit/:id", vaccineController.getSingleVaccineById);

route.post("/single/list/edit/:id", vaccineController.updateSingleVaccineById);

route.get("/single/create", vaccineController.renderSingleVaccine);

route.post("/single/create", vaccineController.createSingleVaccine);

module.exports = route;
