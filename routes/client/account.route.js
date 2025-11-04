const route = require("express").Router();
const accountController = require("../../controllers/client/account.controller");

route.get("/register", accountController.register);

route.get("/login", accountController.login);


module.exports = route;
