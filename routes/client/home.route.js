const route = require("express").Router();
const homeController = require("../../controllers/client/home.controller");
const authMiddleware = require("../../middleware/auth.middleware"); 

route.get("/", authMiddleware.infoUser, homeController.home);

module.exports = route;
