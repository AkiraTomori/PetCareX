const route = require("express").Router();
const customerController = require("../../controllers/admin/manage-customer.controller");

route.get('/list', customerController.renderCustomer);

route.delete('/delete/:id', customerController.handleDelete);

route.get('/detail/:id', customerController.detailCustomer);

route.get('/create', customerController.createCustomer);

route.post('/create', customerController.createCustomerPost);

route.get('/statistics', customerController.statisticsMembership);

route.get('/statistics/api', customerController.getStatisticsAPI);

module.exports = route;
