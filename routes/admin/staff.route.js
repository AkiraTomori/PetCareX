const route = require("express").Router();
const staffController = require("../../controllers/admin/staff.controller");

route.get("/list", staffController.list);

route.get("/create", staffController.create);

route.post("/create", staffController.createPost);

route.get("/edit/:id", staffController.edit);

route.patch("/edit/:id", staffController.editPatch);

route.post("/check-email", staffController.checkEmail);

route.delete("/delete/:id", staffController.deleteStaff);

module.exports = route;
