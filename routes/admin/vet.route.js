const express = require('express');
const route = express.Router();
const revenueController = require('../../controllers/admin/revenue.controller.js');

route.get('/', revenueController.vetRevenue);

module.exports = route;
