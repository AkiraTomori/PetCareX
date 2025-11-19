module.exports.list = async (req, res) => {
  res.render("admin/pages/service-list.pug", {
    pageTitle: "Dịch vụ",
  });
};

module.exports.create = async (req, res) => {
  res.render("admin/pages/service-create.pug", {
    pageTitle: "Tạo dịch vụ",
  });
};

