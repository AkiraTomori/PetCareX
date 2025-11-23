const route = require("express").Router();
const authMiddleware = require("../../middleware/auth.middleware.js");
const dashboardRouters = require("./dashboard.route");
const serviceRouters = require("./service.route");
const branchRouters = require("./branch.route");
const userRouters = require("./user.route");
const settingRouters = require("./setting.route");
const orderRouters = require("./order.route");
const manageProductRouters = require("./manage-product.route");
route.use("/dashboard", dashboardRouters);

route.use("/service", serviceRouters);


route.use("/branch", branchRouters); 

route.use("/user", userRouters); 

route.use("/setting", settingRouters); 

route.use("/order", orderRouters);

route.use("/manage/product", manageProductRouters);

route.use((req, res) => {
  res.render("admin/pages/error-404", {
    pageTitle: "404 Not Found",
  });
});

module.exports = route;
