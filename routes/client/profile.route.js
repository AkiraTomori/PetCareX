const route = require("express").Router();
const profileController = require("../../controllers/client/profile.controller");

route.get("/", profileController.profile);

route.patch("/edit", profileController.editProfile);


module.exports = route;