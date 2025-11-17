const route = require("express").Router();
const accountController = require("../../controllers/admin/account.controller");


route.get("/login", accountController.login)

module.exports = route;
