module.exports.list = async (req, res) => {
  res.render("admin/pages/tour-list.pug", {
    pageTitle: "Dịch vụ",
  });
};
