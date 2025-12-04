const { infoUser } = require("../../middleware/auth.middleware");

module.exports.home = async (req, res) => {
  console.log("Info User:", req.user);
  res.render("client/pages/home", {
    pageTitle: "Trang chủ",
    infoUser: req.user,
  });
};
