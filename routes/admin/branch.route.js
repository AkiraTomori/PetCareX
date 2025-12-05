const route = require("express").Router();
const branchController = require("../../controllers/admin/branch.controller");

route.get("/list", branchController.list);

route.get("/create", branchController.create);

route.post("/create", branchController.createPost);

route.get("/edit/:id", branchController.edit);

route.patch("/edit/:id", branchController.editPatch);

route.delete("/delete/:id", branchController.handleDelete)
module.exports = route;
