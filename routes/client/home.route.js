const route = require("express").Router();
const homeController = require("../../controllers/client/home.controller");

route.get("/", homeController.home);

route.get("/", homeController.home);
route.get('/blog1', homeController.renderBlog1);
route.get('/blog2', homeController.renderBlog2);
route.get('/blog3', homeController.renderBlog3);
route.get('/blog4', homeController.renderBlog4);
route.get('/blog5', homeController.renderBlog5);
route.get('/contract', homeController.renderContract);
module.exports = route;
