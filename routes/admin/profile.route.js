const route = require("express").Router();
const profileController = require("../../controllers/admin/profile.controller");
const authMiddleware = require("../../middleware/auth.middleware");

route.get("/edit", profileController.edit);

route.patch("/edit", profileController.update);

module.exports = route;
