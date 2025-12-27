const medicalRecordModel = require("../../models/medical-examination-record.model");
const branchModel = require("../../models/branch.model");

// Trang danh sách hồ sơ khám
module.exports.recordList = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const branchId = req.query.branch || "";
    const date = req.query.date || "";
    const level = req.query.level || "";
    const keyword = req.query.keyword || "";

    // Lấy staff_id từ staffInfo đã được set trong middleware
    const staffId = res.locals.staffInfo?.staff_id || null;

    const data = await medicalRecordModel.findMedicalRecords({
      page: page,
      limit: 10,
      staffId: staffId, // Lọc theo staff_id của bác sĩ đang đăng nhập
      branchId: branchId,
      date: date,
      level: level,
      keyword: keyword,
    });

    const branches = await branchModel.findAllBranch();
    const totalPages = Math.ceil(data.total / 10);

    res.render("admin/pages/medical-examination-record-list", {
      pageTitle: "Hồ sơ khám bệnh",
      pathAdmin: "admin",
      records: data.records,
      branches: branches,
      currentPage: page,
      totalPages: totalPages,
      filterBranch: branchId,
      filterDate: date,
      filterLevel: level,
      keyword: keyword,
    });
  } catch (error) {
    console.error("Lỗi controller medical records:", error);
    res.redirect(`/${res.locals.pathAdmin}/dashboard`);
  }
};

// Trang chi tiết hồ sơ khám
module.exports.recordDetail = async (req, res) => {
  try {
    const id = req.params.id;
    const record = await medicalRecordModel.getMedicalRecordById(id);

    if (!record) {
      return res.redirect(`/${res.locals.pathAdmin}/medical-record/list`);
    }

    // Kiểm tra quyền: chỉ cho phép xem hồ sơ của chính bác sĩ đó
    const staffId = res.locals.staffInfo?.staff_id || null;
    if (record.staff_id !== staffId) {
      return res.redirect(`/${res.locals.pathAdmin}/medical-record/list`);
    }

    res.render("admin/pages/medical-examination-record-detail", {
      pageTitle: "Chi tiết Hồ sơ khám",
      record: record,
    });
  } catch (error) {
    console.error("Lỗi lấy chi tiết hồ sơ:", error);
    res.redirect(`/${res.locals.pathAdmin}/medical-record/list`);
  }
};

// Trang chỉnh sửa hồ sơ khám
module.exports.recordEdit = async (req, res) => {
  try {
    const id = req.params.id;
    const record = await medicalRecordModel.getMedicalRecordById(id);

    if (!record) {
      return res.redirect(`/${res.locals.pathAdmin}/medical-record/list`);
    }

    // Kiểm tra quyền: chỉ cho phép chỉnh sửa hồ sơ của chính bác sĩ đó
    const staffId = res.locals.staffInfo?.staff_id || null;
    if (record.staff_id !== staffId) {
      return res.redirect(`/${res.locals.pathAdmin}/medical-record/list`);
    }

    // Lấy danh sách để hiển thị trong dropdown
    const petModel = require("../../models/pet.model");
    const examTypes = await petModel.getAllExamTypes();
    const diseases = await petModel.getAllDiseases();

    res.render("admin/pages/medical-examination-record-edit", {
      pageTitle: "Chỉnh sửa Hồ sơ khám",
      record: record,
      examTypes: examTypes,
      diseases: diseases,
    });
  } catch (error) {
    console.error("Lỗi tải trang chỉnh sửa:", error);
    res.redirect(`/${res.locals.pathAdmin}/medical-record/list`);
  }
};

// Xử lý cập nhật hồ sơ khám
module.exports.recordUpdate = async (req, res) => {
  try {
    const id = req.params.id;
    const data = req.body;

    // Kiểm tra quyền
    const record = await medicalRecordModel.getMedicalRecordById(id);
    const staffId = res.locals.staffInfo?.staff_id || null;
    
    if (!record || record.staff_id !== staffId) {
      return res.json({
        code: "error",
        message: "Không có quyền chỉnh sửa hồ sơ này",
      });
    }

    // Cập nhật hồ sơ
    await medicalRecordModel.updateMedicalRecord(id, data);

    res.json({
      code: "success",
      message: "Cập nhật hồ sơ khám thành công!",
      booking_id: id,
    });
  } catch (error) {
    console.error("Lỗi cập nhật hồ sơ:", error);
    res.json({
      code: "error",
      message: "Lỗi khi cập nhật hồ sơ khám",
    });
  }
};

