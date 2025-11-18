const route = require("express").Router();
const accountController = require("../../controllers/client/account.controller");

route.get("/register", accountController.register);

route.post("/register", accountController.registerPost);

route.get("/login", accountController.login);

route.post("/login", accountController.loginPost);

module.exports = route;
