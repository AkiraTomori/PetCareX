const route = require("express").Router();
const profileController = require("../../controllers/client/profile.controller");
const packageController = require("../../controllers/client/package.controller");

route.get("/", profileController.profile);

route.patch("/edit", profileController.editProfile);

route.get("/pet", profileController.profilePet);

route.post("/pet", profileController.addPet);

route.patch("/pet/edit/:id", profileController.editPet);

route.delete("/pet/delete/:id", profileController.deletePet);

route.get("/orders", profileController.orderProfile);

route.get("/orders/detail/:invoiceId", profileController.orderDetailProfile);

route.get("/booking-history", profileController.bookingHistory);

route.get(
  "/exam-booking-history/detail/:bookingId",
  profileController.examBookingDetailProfile
);

route.get(
  "/inoculation-booking-history/detail/:bookingId",
  profileController.inoculationBookingDetailProfile
);

route.get("/vaccine-package", profileController.myPackagesPage);

// routes/client/service.route.js (ví dụ)
route.get(
  "/vaccine-package/:invoiceId/:no/:petId/:packageId",
  packageController.packageDetailPage
);

module.exports = route;
