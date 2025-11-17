const route = require("express").Router();
const branchController = require("../../controllers/admin/branch.controller")


route.get("/list", branchController.list)

route.get("/create", branchController.create)

route.post("/create", branchController.createPost)

module.exports = route;
