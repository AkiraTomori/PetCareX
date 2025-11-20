module.exports.list = async (req, res) => {
  res.render("admin/pages/setting-list.pug", {
    pageTitle: "Cài đặt chung",
  });
};

module.exports.accountStaffList = async (req, res) => {
  res.render("admin/pages/setting-account-staff-list.pug", {
    pageTitle: "Quản lí nhân viên",
  });
};

module.exports.accountStaffCreate = async (req, res) => {
  res.render("admin/pages/setting-account-staff-create.pug", {
    pageTitle: "Tạo mới nhân viên",
  });
};
