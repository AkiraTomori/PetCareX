const route = require("express").Router();
const customerController = require("../../controllers/admin/customer.controller");

route.get('/list', customerController.renderCustomer);

route.delete('/delete/:id', customerController.handleDelete);

route.get('/detail/:id', customerController.detailCustomer);

module.exports = route;
