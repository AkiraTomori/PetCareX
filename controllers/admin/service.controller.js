const branchModel = require("../../models/branch.model");
const serviceModel = require("../../models/service.model");
const { all } = require("../../routes/admin/service.route");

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
    const { branches } = req.body;
    delete req.body.branches;
    await serviceModel.insertService(req.body);
    const service = await serviceModel.findServiceWithName(req.body.name);
    const serviceId = service.service_id;

    if (Array.isArray(branches) && branches.length > 0) {
      for (const branchId of branches) {
        await serviceModel.insertServiceBranch(serviceId, Number(branchId));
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

    await serviceModel.deleteServiceBranch(Number(id));
    if (Array.isArray(branches) && branches.length > 0) {
      for (const branchId of branches) {
        await serviceModel.insertServiceBranch(id, Number(branchId));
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
