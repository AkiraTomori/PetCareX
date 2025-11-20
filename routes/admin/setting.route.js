const route = require("express").Router();
const settingController = require("../../controllers/admin/setting.controller");

route.get("/account-staff/list", settingController.accountStaffList);

route.get("/account-staff/create", settingController.accountStaffCreate);

route.get("/list", settingController.list);

module.exports = route;
