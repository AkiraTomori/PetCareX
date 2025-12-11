const roleModel = require("../../models/role.model");
const branchModel = require("../../models/branch.model");
const staffModel = require("../../models/staff.model");
const moment = require("moment");

module.exports.edit = async (req, res) => {
  const staffInfo = req.staffInfo;
  staffInfo.role_name = (
    await roleModel.findRoleById(staffInfo.role_id)
  ).role_name;

  let allRoles = await roleModel.findAllRoles();
  allRoles = allRoles.filter((role) => role.role_code !== "CUSTOMER");
  const allBranch = await branchModel.findAllBranch();

  if (staffInfo.date_of_birth) {
    staffInfo.date_of_birth = moment
      .utc(staffInfo.date_of_birth)
      .format("YYYY-MM-DD");
  }
  if (staffInfo.start_date) {
    staffInfo.start_date = moment
      .utc(staffInfo.start_date)
      .format("YYYY-MM-DD");
  }

  if (staffInfo.salary) {
    staffInfo.salary = staffInfo.salary.toLocaleString("vi-VN");
  }
  res.render("admin/pages/profile-edit.pug", {
    pageTitle: "Thông tin cá nhân",
    staffInfo: staffInfo,
    allRoles: allRoles,
    allBranch: allBranch,
  });
};

module.exports.update = async (req, res) => {
  const staffId = req.staffInfo.staff_id;
  req.body.staff_id = staffId;
  try {
    const isSame = await staffModel.hasStaffInfoChanged_Self(req.body);
    if (isSame) {
      return res.json({
        code: "same",
        message:
          "Dữ liệu bạn gửi giống hệt dữ liệu hiện tại, không có gì để cập nhật!",
      });
    } else {
      const updateResult = await staffModel.updateStaffInfo_Self(req.body);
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
