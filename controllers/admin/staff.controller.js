const branchModel = require("../../models/branch.model");
const accountModel = require("../../models/account.model");
const roleModel = require("../../models/role.model");
const staffModel = require("../../models/staff.model");
const moment = require("moment");

module.exports.list = async (req, res) => {
  // 1. Xử lý phân trang
  let page = parseInt(req.query.page) || 1;
  if (page < 1) page = 1;
  const limit = 10; // Số nhân viên mỗi trang

  const data = await staffModel.findStaffPagination(page, limit);
  const allStaff = data.staffList;
  const totalPages = Math.ceil(data.total / limit);

  const allBranch = await branchModel.findAllBranch();
  for (const staff of allStaff) {
    staff.role_name = (await roleModel.findRoleById(staff.role_id)).role_name;
  }

  res.render("admin/pages/staff-list.pug", {
    pageTitle: "Quản lí nhân viên",
    allBranch: allBranch,
    allStaff: allStaff,
    currentPage: page,
    totalPages: totalPages,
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

module.exports.createPost = async (req, res) => {
  try {
    const isSuccess = await staffModel.createStaffWithAccount(req.body);

    if (isSuccess) {
      return res.json({
        code: "success",
        message: "Tạo tài khoản nhân viên thành công!",
      });
    } else {
      return res.json({
        code: "error",
        message: "Tạo thất bại (Có thể do trùng Email/CCCD hoặc lỗi hệ thống).",
      });
    }
  } catch (error) {
    console.error("Controller Error:", error);
    return res.json({
      code: "error",
      message: "Lỗi Server nội bộ.",
    });
  }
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
  const staffBranch = await staffModel.findStaffBranchById(staffId);
  staff.branch_id = staffBranch ? staffBranch.branch_id : null;

  staff.role_name = (await roleModel.findRoleById(staff.role_id)).role_name;
  let allRoles = await roleModel.findAllRoles();
  allRoles = allRoles.filter((role) => role.role_code !== "CUSTOMER");

  const allBranch = await branchModel.findAllBranch();
  if (staff.date_of_birth) {
    staff.date_of_birth = moment.utc(staff.date_of_birth).format("YYYY-MM-DD");
    // hoặc: staffInfo.date_of_birth.toISOString().slice(0, 10);
  }
  if (staff.start_date) {
    staff.start_date = moment.utc(staff.start_date).format("YYYY-MM-DD");
  }

  if (staff.salary) {
    staff.salary = staff.salary.toLocaleString("vi-VN");
  }

  res.render("admin/pages/staff-edit.pug", {
    pageTitle: "Chỉnh sửa thông tin nhân viên",
    staffInfo: staff,
    allRoles: allRoles,
    allBranch: allBranch,
  });
};

module.exports.editPatch = async (req, res) => {
  const staffId = req.params.id;
  req.body.staff_id = staffId;

  try {
    const isSame = await staffModel.hasStaffInfoChanged(req.body);
    if (isSame) {
      return res.json({
        code: "same",
        message:
          "Dữ liệu bạn gửi giống hệt dữ liệu hiện tại, không có gì để cập nhật!",
      });
    } else {
      const updateResult = await staffModel.updateStaffInfo(req.body);
      if (!updateResult.success) {
        return res.status.json({
          code: "error",
          message: updateResult.message,
        });
      }

      return res.json({
        code: "success",
        message: "Thông tin nhân viên đã được cập nhật thành công!",
      });
    }
  } catch (error) {
    res.json({
      code: "error",
      message: "Có lỗi server khi kiểm tra thay đổi thông tin nhân viên!",
    });
  }
};

module.exports.deleteStaff = async (req, res) => {
  const { id } = req.params; // Lấy ID từ URL ví dụ: /staff/delete/5

  const result = await staffModel.deleteStaffById(id);

  if (result.success) {
    return res.json({ code: "success", message: result.message });
  } else {
    return res.status(400).json({ code: "error", message: result.message });
  }
};
