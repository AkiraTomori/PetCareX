const route = require("express").Router();
const profileController = require("../../controllers/admin/profile.controller");



route.get("/edit", profileController.edit);

module.exports = route;
