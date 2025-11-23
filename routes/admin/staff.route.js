const route = require("express").Router();
const staffController = require("../../controllers/admin/staff.controller");

route.get("/list", staffController.list);

route.get("/create", staffController.create);

route.post("/check-email", staffController.checkEmail);


module.exports = route;
