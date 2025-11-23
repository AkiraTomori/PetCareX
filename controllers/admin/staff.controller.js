const branchModel = require("../../models/branch.model");
const accountModel = require("../../models/account.model");
const roleModel = require("../../models/role.model");
const variableConfig = require("../../config/variable.config");

module.exports.list = async (req, res) => {
  res.render("admin/pages/staff-list.pug", {
    pageTitle: "Quản lí nhân viên",
  });
};

module.exports.create = async (req, res) => {
  const allBranch = await branchModel.findAllBranch();
  const allRoles = await roleModel.findAllRoles();

  const roleLabelMap = Object.fromEntries(
    variableConfig.roles.map((r) => [r.value, r.label])
  );

  const allRolesWithVI = allRoles.map((r) => ({
    ...r,
    role_label_vi: roleLabelMap[r.role_name] || r.role_name,
  }));


  res.render("admin/pages/staff-create.pug", {
    pageTitle: "Tạo tài khoản nhân viên",
    allBranch: allBranch,
    allRoles: allRolesWithVI,
  });
};

module.exports.checkEmail = async (req, res) => {
  const { baseEmail } = req.body;
  const cnt = await accountModel.countEmailByBase(baseEmail);

  const [local, domain] = baseEmail.toLowerCase().split("@");

  let uniqueEmail = baseEmail.toLowerCase();
  if (cnt > 0) {
    uniqueEmail = `${local}${cnt + 1}@${domain}`;
  }

  return res.json({
    uniqueEmail: uniqueEmail,
  });
};
