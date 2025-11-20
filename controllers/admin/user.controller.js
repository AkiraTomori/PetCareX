module.exports.list = async (req, res) => {
  res.render("admin/pages/user-list.pug", {
    pageTitle: "Quản lí nhân viên",
  });
};

