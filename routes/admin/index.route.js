const route = require("express").Router();
const accountRouters = require("./account.route");
const dashboardRouters = require("./dashboard.route");
const serviceRouters = require("./service.route");
const tourRouters = require("./tour.route");
const branchRouters = require("./branch.route");

route.use("/account", accountRouters);

route.use("/dashboard", dashboardRouters);

route.use("/service", serviceRouters);

route.use("/tour", tourRouters);

route.use("/branch", branchRouters);


route.use((req, res) => {
  res.render("admin/pages/error-404", {
    pageTitle: "404 Not Found",
  });
});


module.exports = route;
