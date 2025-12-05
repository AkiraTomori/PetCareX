const route = require("express").Router();
const serviceController = require("../../controllers/admin/service.controller")


route.get("/list", serviceController.list)

route.get("/create", serviceController.create)

route.post("/create", serviceController.createPost)

route.get("/edit/:id", serviceController.edit)

route.patch("/edit/:id", serviceController.editPatch)

route.delete("/delete/:id", serviceController.handleDelete)

module.exports = route;
