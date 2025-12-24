const express = require("express");
const bookingController = require("../../controllers/admin/booking.controller.js");
const route = express.Router();

route.get("/create", bookingController.bookingCreate);

route.get("/list", bookingController.bookingHome);

route.get("/detail/:id", bookingController.bookingDetail);

route.patch("/update-status/:id", bookingController.updateBookingStatus);

route.get("/api/search-customer", bookingController.searchCustomer);

route.get("/api/doctors-by-branch", bookingController.getDoctorsByBranch);

route.get("/api/available-doctors", bookingController.getAvailableDoctors);

route.get("/api/available-times", bookingController.getAvailableTimes);

module.exports = route;