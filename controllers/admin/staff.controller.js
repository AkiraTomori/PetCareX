const branchModel = require("../../models/branch.model");
const accountModel = require("../../models/account.model");
const roleModel = require("../../models/role.model");
const staffModel = require("../../models/staff.model");
const moment = require("moment");

module.exports.list = async (req, res) => {
  const allStaff = await staffModel.findAllStaff();
  const allBranch = await branchModel.findAllBranch();
  for (const staff of allStaff) {
    staff.role_name = (await roleModel.findRoleById(staff.role_id)).role_name;
  }

  res.render("admin/pages/staff-list.pug", {
    pageTitle: "Quản lí nhân viên",
    allBranch: allBranch,
    allStaff: allStaff,
  });
};

module.exports.create = async (req, res) => {
  const allBranch = await branchModel.findAllBranch();
  let allRoles = await roleModel.findAllRoles();

  allRoles = allRoles.filter((role) => role.role_code !== "CUSTOMER");

  res.render("admin/pages/staff-create.pug", {
    pageTitle: "Tạo tài khoản nhân viên",
    allBranch: allBranch,
    allRoles: allRoles,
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

module.exports.edit = async (req, res) => {
  const staffId = req.params.id;
  const staff = await staffModel.findInfoStaffById(staffId);
  staff.role_name = (await roleModel.findRoleById(staff.role_id)).role_name;
  let allRoles = await roleModel.findAllRoles();
  allRoles = allRoles.filter((role) => role.role_code !== "CUSTOMER");

  const allBranch = await branchModel.findAllBranch();
  if (staff.date_of_birth) {
    staff.date_of_birth = moment
      .utc(staff.date_of_birth)
      .format("YYYY-MM-DD");
    // hoặc: staffInfo.date_of_birth.toISOString().slice(0, 10);
  }

  res.render("admin/pages/staff-edit.pug", {
    pageTitle: "Chỉnh sửa thông tin nhân viên",
    staffInfo: staff,
    allRoles: allRoles,
    allBranch: allBranch,
  });
};
