module.exports.dashboard = async (req, res) => {
  res.render("admin/pages/dashboard.pug", {
    pageTitle: "Trang tổng quan",
  });
};
