const vaccineModel = require("../../models/vaccine.model");
const { origin: vaccineOrigins } = require("../../config/variable.config");

module.exports.getSingleVaccineList = async (req, res) => {
  try {
    let page = parseInt(req.query.page) || 1;
    const limit = 10;
    const filters = {
      keyword: req.query.keyword,
      origin: req.query.origin,
      expiration_status: req.query.expiration_date,
    };
    const data = await vaccineModel.findVaccinePagination(page, limit, filters);
    const totalPages = Math.ceil(data.total / limit);
    const vaccineOrigin = await vaccineModel.getVaccineOrigin();
    for (let i = 0; i < vaccineOrigin.length; i++) {
      const originCode = vaccineOrigin[i];

      const originInfo = vaccineOrigins.find(
        (item) => item.code === originCode
      );

      if (originInfo) {
        vaccineOrigin[i] = originInfo;
      } else {
        vaccineOrigin[i] = { code: originCode, name: originCode };
      }
    }
    res.render("admin/pages/manage-vaccine-single-list", {
      pageTitle: "Quản lý mũi tiêm lẻ",
      vaccines: data.vaccines,
      vaccineOrigin: vaccineOrigin,
      currentPage: page,
      totalPages: totalPages,
      pathAdmin: "admin",
    });
  } catch (error) {
    console.error("Lỗi lấy danh sách vắc xin:", error);
    res.redirect("/admin/dashboard");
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
      vaccine: vaccine,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).send("Lỗi máy chủ nội bộ");
  }
};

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
};

module.exports.createSingleVaccine = async (req, res) => {
  try {
    await vaccineModel.createVaccine(req.body);

    res.json({ code: "success", message: "Tạo mới vắc xin thành công!" });
  } catch (error) {
    console.error(error);
    res.json({ code: "error", message: "Tạo mới thất bại!" });
  }
};

module.exports.getPackageVaccineList = async (req, res) => {
  try {
    let page = parseInt(req.query.page) || 1;
    const limit = 10;

    const filters = {
      keyword: req.query.keyword,
      discount: req.query.discount,
    };

    const data = await vaccineModel.findAllVaccinePackages(
      page,
      limit,
      filters
    );
    const totalPages = Math.ceil(data.total / limit);

    res.render("admin/pages/manage-vaccine-package-list.pug", {
      pageTitle: "Quản lý gói mũi tiêm",
      packages: data.packages,
      currentPage: page,
      totalPages: totalPages,
      queries: req.query,
      pathAdmin: "admin", // Hoặc biến cấu hình prefix của bạn
    });
  } catch (error) {
    console.error("Lỗi controller getPackageVaccineList:", error);
    res.redirect("/admin/dashboard");
  }
};
module.exports.createPackage = async (req, res) => {
  try {
    const data = await vaccineModel.findAllVaccines(1, 100);

    res.render("admin/pages/manage-vaccine-package-list-create", {
      pageTitle: "Tạo gói vắc xin mới",
      vaccines: data.vaccines,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).send("Lỗi máy chủ nội bộ");
  }
};

module.exports.createPackagePost = async (req, res) => {
  try {
    const { name, discount, vaccineIds } = req.body;

    // 1. Tạo gói chính
    // Discount từ FE gửi lên là số nguyên (vd: 10%), cần chia 100 để lưu vào DB (0.1)
    const discountValue = parseFloat(discount) / 100;

    const newPackageId = await vaccineModel.createVaccinePackage({
      name: name,
      discount: discountValue,
    });

    // 2. Thêm các vắc xin lẻ vào gói
    if (vaccineIds && vaccineIds.length > 0) {
      // Nếu vaccineIds là mảng (nhiều item) hoặc string (1 item)
      const listIds = Array.isArray(vaccineIds) ? vaccineIds : [vaccineIds];

      for (const vaccineId of listIds) {
        await vaccineModel.addVaccineToPackage(vaccineId, newPackageId);
      }
    }

    res.json({ code: "success", message: "Tạo gói vắc xin thành công!" });
  } catch (error) {
    console.error(error);
    res.json({ code: "error", message: "Tạo gói thất bại!" });
  }
};

module.exports.editPackage = async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Lấy thông tin gói
    const packageInfo = await vaccineModel.findVaccinePackageById(id);

    // 2. Lấy tất cả vắc xin lẻ (để hiển thị danh sách checkbox)
    const allVaccinesData = await vaccineModel.findAllVaccines(1, 100);
    const allVaccines = allVaccinesData.vaccines;

    // 3. Lấy các vắc xin ĐANG có trong gói này
    const currentVaccines = await vaccineModel.findVaccinesInPackage(id);
    // Chuyển mảng object thành mảng ID cho dễ so sánh: [1, 2, 5]
    const selectedVaccineIds = currentVaccines.map((item) => item.vaccine_id);

    res.render("admin/pages/manage-vaccine-package-list-edit", {
      pageTitle: "Chỉnh sửa gói vắc xin",
      packageInfo: packageInfo,
      allVaccines: allVaccines,
      selectedVaccineIds: selectedVaccineIds,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).send("Lỗi máy chủ nội bộ");
  }
};

module.exports.editPackagePost = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, discount, vaccineIds } = req.body;

    // 1. Cập nhật thông tin chính (Tên, Giảm giá)
    const discountValue = parseFloat(discount) / 100; // Chuyển 10 -> 0.1
    await vaccineModel.updateVaccinePackage(id, {
      name,
      discount: discountValue,
    });

    // 2. Cập nhật danh sách vắc xin trong gói
    // B1: Xóa hết cái cũ
    await vaccineModel.deleteVaccinesInPackage(id);

    // B2: Thêm lại cái mới
    if (vaccineIds && vaccineIds.length > 0) {
      const listIds = Array.isArray(vaccineIds) ? vaccineIds : [vaccineIds];
      for (const vaccineId of listIds) {
        await vaccineModel.addVaccineToPackage(vaccineId, id);
      }
    }

    res.json({ code: "success", message: "Cập nhật gói thành công!" });
  } catch (error) {
    console.error(error);
    res.json({ code: "error", message: "Cập nhật thất bại!" });
  }
};

module.exports.deletePackage = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await vaccineModel.deleteVaccinePackage(id);

    if (result.success) {
      res.json({ code: "success", message: result.message });
    } else {
      res.json({ code: "error", message: result.message });
    }
  } catch (error) {
    console.error(error);
    res.json({ code: "error", message: "Lỗi hệ thống!" });
  }
};
