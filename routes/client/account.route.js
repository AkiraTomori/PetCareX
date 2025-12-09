const route = require("express").Router();
const accountController = require("../../controllers/client/account.controller");

route.get("/register", accountController.register);

route.post("/register", accountController.registerPost);

route.get("/login", accountController.login);

route.post("/login", accountController.loginPost);

route.get("/logout", accountController.logout);

route.get("/forgot-password", accountController.forgotPassword);

// route.post("/forgot-password", accountController.forgotPasswordPost);

// route.get("/otp-password", accountController.otpPassword);

// route.post("/otp-password", accountController.otpPasswordPost);

// route.get("/reset-password", accountController.resetPassword);

// route.post("/reset-password", accountController.resetPasswordPost);

module.exports = route;
