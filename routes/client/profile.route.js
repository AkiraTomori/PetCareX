const route = require("express").Router();
const profileController = require("../../controllers/client/profile.controller");

route.get("/", profileController.profile);

route.patch("/edit", profileController.editProfile);

route.get("/pet", profileController.profilePet);

route.post("/pet", profileController.addPet);

route.patch("/pet/edit/:id", profileController.editPet);

route.delete("/pet/delete/:id", profileController.deletePet);

module.exports = route;
