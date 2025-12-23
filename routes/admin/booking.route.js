const express = require("express");
const bookingController = require("../../controllers/admin/booking.controller.js");
const route = express.Router();

route.get("/list", bookingController.bookingHome);

route.get("/detail/:id", bookingController.bookingDetail);

route.patch("/update-status/:id", bookingController.updateBookingStatus);

module.exports = route;