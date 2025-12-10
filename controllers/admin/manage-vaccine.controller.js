const vaccineModel = require("../../models/vaccine.model");

module.exports.getSingleVaccineList = async (req, res) => {
  let page = parseInt(req.query.page) || 1;
  const limit = 10;
  try {
    const data = await vaccineModel.findAllVaccines(page, limit);
    const totalPages = Math.ceil(data.total / limit);
    res.render("admin/pages/manage-vaccine-single-list", {
      pageTitle: "Quản lý mũi tiêm lẻ",
      vaccines: data.vaccines,
      currentPage: page,
      totalPages: totalPages
    });
  }
  catch (error) {
    console.error("Lỗi lấy danh sách vắc xin:", error);
    return res.status(500).send("Lỗi máy chủ nội bộ");
  }
};

module.exports.deleteSingleVaccine = async (req, res) => {
  try {
    const id = req.params.id;
    const result = await vaccineModel.deleteVaccine(id);

    if (result.success) {
      res.json({ code: "success", message: result.message });
    } else {
      res.json({ code: "error", message: result.message });
    }
  } catch (error) {
    res.json({ code: "error", message: "Lỗi hệ thống!" });
  }
};

module.exports.getSingleVaccineById = async (req, res) => {
  try {
    const id = req.params.id;
    const vaccine = await vaccineModel.findVaccineById(id);

    res.render("admin/pages/manage-vaccine-single-list-edit", {
      pageTitle: "Chỉnh sửa vắc xin",
      vaccine: vaccine
    });
  } catch (error) {
    console.error(error);
    return res.status(500).send("Lỗi máy chủ nội bộ");
  }
}

module.exports.updateSingleVaccineById = async (req, res) => {
  try {
    const id = req.params.id;
  
    await vaccineModel.updateVaccine(id, req.body);

    res.json({ code: "success", message: "Cập nhật vắc xin thành công!" });
  } catch (error) {
    console.error(error);
    res.json({ code: "error", message: "Cập nhật thất bại!" });
  }
};

module.exports.renderSingleVaccine = async (req, res) => {
  res.render("admin/pages/manage-vaccine-single-list-create", {
    pageTitle: "Tạo mới mũi tiêm lẻ",
  });
}

module.exports.createSingleVaccine = async (req, res) => {
  try {
    await vaccineModel.createVaccine(req.body);

    res.json({ code: "success", message: "Tạo mới vắc xin thành công!" });
  } catch (error) {
    console.error(error);
    res.json({ code: "error", message: "Tạo mới thất bại!" });
  }
}

module.exports.getPackageVaccineList = async (req, res) => {
  res.render("admin/pages/manage-vaccine-package-list", {
    pageTitle: "Quản lý gói mũi tiêm",
  });
}