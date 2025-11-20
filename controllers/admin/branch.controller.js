const branchModel = require("../../models/branch.model");

module.exports.list = async (req, res) => {
  const branchList = await branchModel.findAllBranch();
  res.render("admin/pages/branch-list.pug", {
    pageTitle: "Chi nhánh",
    branchList: branchList,
  });
};

module.exports.create = async (req, res) => {
  res.render("admin/pages/branch-create.pug", {
    pageTitle: "Tạo chi nhánh",
  });
};

module.exports.createPost = async (req, res) => {
  try {
    if (req.body.openTime && req.body.openTime.length === 5)
      req.body.openTime += ":00";
    if (req.body.closeTime && req.body.closeTime.length === 5)
      req.body.closeTime += ":00";
    await branchModel.insertBranch(req.body);
    res.json({ code: "success", message: "Đã tạo chi nhánh mói thành công" });
  } catch (error) {
    res.json({ code: "error", message: "Có lỗi khi tạo" });
  }
};

module.exports.edit = async (req, res) => {
  const { id } = req.params;
  const existedBranch = await branchModel.findBranchWithID(id);
  res.render("admin/pages/branch-edit.pug", {
    pageTitle: "Chỉnh sửa chi nhánh",
    branchInfo: existedBranch,
  });
};

module.exports.editPatch = async (req, res) => {
  try {
    const { id } = req.params;
    await branchModel.updateBranch(id, req.body);
    res.json({
      code: "success",
      message: "Cập nhật thành công",
    });
  } catch (error) {
    res.json({
      code: "error",
      message: "Bản ghi không hợp lệ",
    });
  }
};
