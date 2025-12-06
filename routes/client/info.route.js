const route = require("express").Router();
const infoController = require("../../controllers/client/info.controller");

route.get("/event", infoController.renderEvent);

route.get("/knowledge", infoController.renderKnowledge);

route.get("/experience", infoController.renderExperience);

module.exports = route;
