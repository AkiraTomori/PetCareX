const branchModel = require("../../models/branch.model");
const moment = require("moment");

module.exports.list = async (req, res) => {
  const branchList = await branchModel.findAllBranch();

  for (const branch of branchList) {
    branch.open_time = moment.utc(branch.open_time).format("HH:mm:ss");
    branch.close_time = moment.utc(branch.close_time).format("HH:mm:ss");
  }

  res.render("admin/pages/branch-list.pug", {
    pageTitle: "Chi nhánh",
    branchList,
  });
};

module.exports.create = async (req, res) => {
  res.render("admin/pages/branch-create.pug", {
    pageTitle: "Tạo chi nhánh",
  });
};

module.exports.createPost = async (req, res) => {
  try {
    if (req.body.open_time)
      req.body.open_time = moment(req.body.open_time, "HH:mm").format(
        "HH:mm:ss"
      );

    if (req.body.close_time)
      req.body.close_time = moment(req.body.close_time, "HH:mm").format(
        "HH:mm:ss"
      );
    console.log(req.body);
    const result = await branchModel.insertBranch(req.body);
    if (result) {
      res.json({ code: "success", message: "Đã tạo chi nhánh mói thành công" });
    } else {
      res.json({ code: "error", message: "Có lỗi khi tạo" });
    }
  } catch (error) {
    res.json({ code: "error", message: "Có lỗi khi tạo" });
  }
};

module.exports.edit = async (req, res) => {
  const { id } = req.params;
  const existedBranch = await branchModel.findBranchWithID(id);
  existedBranch.open_time = moment.utc(existedBranch.open_time).format("HH:mm:ss");
  existedBranch.close_time = moment
    .utc(existedBranch.close_time)
    .format("HH:mm:ss");
  res.render("admin/pages/branch-edit.pug", {
    pageTitle: "Chỉnh sửa chi nhánh",
    branchInfo: existedBranch,
  });
};

module.exports.editPatch = async (req, res) => {
  try {
    const { id } = req.params;
    console.log(req.body);
    const result = await branchModel.updateBranch(id, req.body);

    if (!result) {
      return res.json({
        code: "error",
        message: "Bản ghi không hợp lệ",
      });
    }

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

module.exports.handleDelete = async (req, res) => {
  try {
    const branchID = req.params.id;

    if (!branchID || isNaN(parseInt(branchID))) {
      return res.json({
        code: "error",
        message: "ID dịch vụ không hợp lệ.",
      });
    }

    const id = parseInt(branchID);
    await branchModel.deleteBranchService(id);
    await branchModel.deleteBranch(id);

    res.json({
      code: "success",
      message: "Xóa dịch vụ thành công!",
    });
  } catch (error) {
    res.json({
      code: "error",
      message: "Bản ghi không hợp lệ",
    });
  }
};
