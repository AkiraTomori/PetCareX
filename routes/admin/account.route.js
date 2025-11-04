const route = require("express").Router();
const accountController = require("../../controllers/admin/account.controller");

route.get("/register", accountController.register);

route.post("/register", accountController.registerPost);

module.exports = route;
