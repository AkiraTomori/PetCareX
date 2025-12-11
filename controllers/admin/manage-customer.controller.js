const customerModel = require("../../models/customer.model");
const branchModel = require("../../models/branch.model");
const moment = require("moment");

module.exports.renderCustomer = async (req, res) => {
  try {
    let page = parseInt(req.query.page) || 1;
    if (page < 1) page = 1;
    const limit = 10; // Số lượng mỗi trang

    const filters = {
      keyword: req.query.keyword, // Tìm theo tên/sđt
      membership_id: req.query.membership, // Lọc theo hạng thành viên
    };

    const data = await customerModel.findCustomersPagination(
      page,
      limit,
      filters
    );
    const totalPages = Math.ceil(data.total / limit);
    const allMembershipLevel = await customerModel.getAllMembershipLevel();
    res.render("admin/pages/manage-customer-list.pug", {
      pageTitle: "Danh sách tài khoản khách hàng",
      customers: data.customerList,
      currentPage: page,
      totalPages: totalPages,
      membershipLevels: allMembershipLevel,
      queries: req.query,
    });
  } catch (error) {
    console.error("Lỗi Render Customer List:", error);
    res.redirect("/admin/dashboard"); // Redirect về trang chủ nếu lỗi
  }
};

module.exports.handleDelete = async (req, res) => {
  try {
    const customerID = req.params.id;

    if (!customerID || isNaN(parseInt(customerID))) {
      return res.status(400).json({
        code: "error",
        message: "ID khách hàng không hợp lệ.",
      });
    }
    const id = parseInt(customerID);
    await customerModel.deleteCustomerFull(id);
    res.json({
      code: "success",
      message: "Xóa khách hàng và dữ liệu liên quan thành công!",
    });
  } catch (error) {
    if (error.message.includes("Không tìm thấy")) {
      return res.status(404).json({
        code: "error",
        message: "Khách hàng không tồn tại.",
      });
    }

    res.status(500).json({
      code: "error",
      message: "Lỗi hệ thống hoặc ràng buộc dữ liệu.",
    });
  }
};

module.exports.detailCustomer = async (req, res) => {
  try {
    const customerID = req.params.id;
    let infoDetail = await customerModel.getDetailCustomerAccount(customerID);

    // KIỂM TRA: Nếu không tìm thấy khách hàng (infoDetail là undefined)
    if (!infoDetail) {
      console.log("Không tìm thấy khách hàng ID:", customerID);
      return res.json({
        code: "error",
        message: "Không tìm thấy khách hàng với ID đã cho.",
      });
    }

    // --- ĐOẠN CODE BÊN DƯỚI CHỈ CHẠY KHI infoDetail ĐÃ TỒN TẠI ---

    // Format ngày sinh (nếu có)
    if (infoDetail.date_of_birth) {
      infoDetail.date_of_birth = moment(infoDetail.date_of_birth).format(
        "DD-MM-YYYY"
      );
    } else {
      infoDetail.date_of_birth = "Chưa cập nhật";
    }

    // Format ngày tạo (nếu có)
    if (infoDetail.created_at) {
      infoDetail.created_at = moment(infoDetail.created_at).format(
        "DD-MM-YYYY HH:mm:ss"
      );
    }

    const petDetails = await customerModel.getPetsByCustomerID(customerID);
    for (const pet of petDetails) {
      if (pet.date_of_birth)
        pet.date_of_birth = moment(pet.date_of_birth).format("DD-MM-YYYY");
    }

    res.render("admin/pages/manage-customer-detail.pug", {
      pageTitle: "Chi tiết khách hàng",
      infoDetail: infoDetail,
      petDetails: petDetails,
    });
  } catch (error) {
    console.error(error);
    res.redirect("/admin/dashboard"); // Xử lý lỗi chung
  }
};

module.exports.createCustomer = async (req, res) => {
  res.render("admin/pages/manage-customer-create.pug", {
    pageTitle: "Tạo tài khoản khách hàng mới",
  });
};

module.exports.createCustomerPost = async (req, res) => {
  try {
    const newCustomer = await customerModel.createCustomerInfo(req.body);
    res.json({
      code: "success",
      message: "Tạo khách hàng thành công!",
      data: newCustomer,
    });
  } catch (error) {
    if (error.message.includes("Số điện thoại đã tồn tại")) {
      return res.json({
        code: "error",
        message: "Số điện thoại này đã được đăng ký. Vui lòng dùng số khác.",
      });
    }

    res.json({
      code: "error",
      message: "Lỗi hệ thống, vui lòng thử lại sau.",
    });
  }
};

module.exports.statisticsMembership = async (req, res) => {
  try {
    // Render file Pug giao diện (chưa có dữ liệu, JS sẽ fetch sau)
    res.render("admin/pages/manage-customer-statistics.pug", {
      pageTitle: "Báo Cáo Membership & Khách Hàng",
    });
  } catch (error) {
    console.error("Lỗi Render Statistics:", error);
    res.redirect("/admin/dashboard");
  }
};

module.exports.getStatisticsAPI = async (req, res) => {
  try {
    let { year, period, period_option } = req.query;

    const currentYear = new Date().getFullYear();
    const selectedYear = parseInt(year) || currentYear;
    const selectedPeriod = period || "all";
    const selectedPeriodValue = period_option ? parseInt(period_option) : null;

    const data = await customerModel.getCustomerMembershipStatistics(
      selectedYear,
      selectedPeriod,
      selectedPeriodValue
    );
    res.json({
      code: "success",
      data: data,
    });
  } catch (error) {
    console.error("Lỗi API Statistics:", error);
    res.json({
      code: "error",
      message: "Lỗi hệ thống khi tải dữ liệu báo cáo.",
    });
  }
};
