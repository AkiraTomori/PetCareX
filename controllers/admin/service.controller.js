const branchModel = require("../../models/branch.model");
const serviceModel = require("../../models/service.model");

module.exports.list = async (req, res) => {
  const allService = await serviceModel.findAllService();
  res.render("admin/pages/service-list.pug", {
    pageTitle: "Dịch vụ",
    services: allService,
  });
};

module.exports.create = async (req, res) => {
  const allBranch = await branchModel.findAllBranchWithStatus("active");
  res.render("admin/pages/service-create.pug", {
    pageTitle: "Tạo dịch vụ",
    allBranch: allBranch,
  });
};

module.exports.createPost = async (req, res) => {
  try {
    console.log(req.body);
    const { branches } = req.body;
    delete req.body.branches;

    const service_id = (await serviceModel.getCurrentMaxID()) + 1;
    req.body.service_id = service_id;
    await serviceModel.insertService(req.body);
    console.log(req.body);
    if (Array.isArray(branches) && branches.length > 0) {
      for (const branchId of branches) {
        await serviceModel.insertBranchService(service_id, Number(branchId));
      }
    }

    res.json({
      code: "success",
      message: "Tạo mới thành công",
    });
  } catch (error) {
    res.json({
      code: "error",
      message: "Có lỗi khi tạo mới",
    });
  }
};

module.exports.edit = async (req, res) => {
  const { id } = req.params;
  const allBranch = await branchModel.findAllBranchWithStatus("active");
  const serviceInfo = await serviceModel.findServiceWithID(id);
  const serviceBranch = await serviceModel.findServiceBranchWithID(id);

  const serviceBelongsBranches = serviceBranch.map((item) => item.branch_id);

  res.render("admin/pages/service-edit.pug", {
    pageTitle: "Chỉnh sửa dịch vụ",
    allBranch: allBranch,
    serviceInfo: serviceInfo,
    serviceBelongsBranches: serviceBelongsBranches,
  });
};

module.exports.editPatch = async (req, res) => {
  try {

    const { id } = req.params;
    const { branches } = req.body;
    delete req.body.branches;

    await serviceModel.updateService(id, req.body);

    await serviceModel.deleteBranchService(Number(id));
    if (Array.isArray(branches) && branches.length > 0) {
      for (const branchId of branches) {
        await serviceModel.insertBranchService(id, Number(branchId));
      }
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
    const serviceID = req.params.id;

    if (!serviceID || isNaN(parseInt(serviceID))) {
      return res.json({
        code: "error",
        message: "ID dịch vụ không hợp lệ.",
      });
    }

    const id = parseInt(serviceID);
    await serviceModel.deleteBranchService(id);
    await serviceModel.deleteService(id);

    res.json({
      code: "success",
      message: "Xóa dịch vụ thành công!",
    });
  }
  catch (error) {
    res.json({
      code: "error",
      message: "Bản ghi không hợp lệ"
    })
  }
}