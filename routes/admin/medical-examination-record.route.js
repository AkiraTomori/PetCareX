const route = require("express").Router();
const controller = require("../../controllers/admin/medical-examination-record.controller");

route.get("/list", controller.recordList);
route.get("/detail/:id", controller.recordDetail);
route.get("/edit/:id", controller.recordEdit);
route.post("/edit/:id", controller.recordUpdate);


module.exports = route;
