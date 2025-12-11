const route = require("express").Router();
const vaccinePetController = require("../../controllers/admin/vaccine-pet.controller");

route.get("/list", vaccinePetController.vaccinePetListPage);

module.exports = route;