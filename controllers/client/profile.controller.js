const customerModel = require("../../models/customer.model");
const petModel = require("../../models/pet.model");
const invoiceModel = require("../../models/invoice.model");
const bookingModel = require("../../models/booking.model");
const packageModel = require("../../models/package.model");
const vaccineModel = require("../../models/vaccine.model");
const branchModel = require("../../models/branch.model");

const moment = require("moment");

module.exports.profile = (req, res) => {
  res.render("client/pages/profile", { pageTitle: "Chi tiết khách hàng" });
};

module.exports.myPackagesPage = async (req, res) => {
  try {
    const customerId = req.infoUser.customer_id;
    const packages = await packageModel.getUnusedVaccines(customerId);

    // Process each package to get vaccine details
    for (const pack of packages) {
      try {
        const listVaccines = JSON.parse(pack.list_vaccines_json || "[]");
        const vaccineIds = listVaccines.map((v) => v.vaccine_id);

        // Get vaccine details for this package
        const vaccinesInPackage = await vaccineModel.findVaccinesByIds(
          vaccineIds
        );
        pack.vaccines = (vaccinesInPackage || []).map((v) => ({
          ...v,
          status: "pending",
        }));
      } catch (parseError) {
        console.error("Error parsing list_vaccines_json:", parseError);
        pack.vaccines = [];
      }
    }

    const branches = await branchModel.findAllBranch();

    return res.render("client/pages/profile-vaccine-packages", {
      pageTitle: "Gói tiêm của tôi",
      packages: packages,
      branches: branches,
    });
  } catch (err) {
    console.error("myPackagesPage error:", err);
    return res.render("client/pages/profile-vaccine-packages", {
      pageTitle: "Gói tiêm của tôi",
      packages: [],
      branches: [],
    });
  }
};

module.exports.editProfile = async (req, res) => {
  try {
    const result = await customerModel.updateCustomerProfile(
      req.infoUser.account_id,
      req.body
    );

    if (result.success) {
      return res.json({
        code: "success",
        message: result.message,
      });
    }

    return res.json({
      code: "error",
      message: result.message,
    });
  } catch (error) {
    console.error("Edit Profile Controller Error:", error);
    return res.json({
      code: "error",
      message: "Lỗi hệ thống, vui lòng thử lại sau!",
    });
  }
};

module.exports.profilePet = async (req, res) => {
  try {
    const customerId = req.infoUser.customer_id;
    const pets = await petModel.getPetsByCustomerId(customerId);
    const species = await petModel.getAllSpecies();
    res.render("client/pages/profile-pet", {
      pageTitle: "Thú cưng của tôi",
      pets: pets,
      species: species,
    });
  } catch (error) {
    console.error("Profile Pet Controller Error:", error);
    res.render("client/pages/profile-pet", {
      pageTitle: "Thú cưng của tôi",
      pets: [],
      species: [],
    });
  }
};

module.exports.addPet = async (req, res) => {
  try {
    const petData = {
      ...req.body,
      customer_id: req.infoUser.customer_id,
    };
    const success = await petModel.addPet(petData);
    if (success) {
      return res.json({
        code: "success",
        message: "Thêm thú cưng thành công!",
      });
    }
    return res.json({
      code: "error",
      message: "Thêm thú cưng thất bại!",
    });
  } catch (error) {
    console.error("Add Pet Controller Error:", error);
    return res.json({
      code: "error",
      message: "Lỗi hệ thống, vui lòng thử lại sau!",
    });
  }
};

module.exports.editPet = async (req, res) => {
  try {
    const petId = req.params.id;
    const petData = req.body;
    const success = await petModel.updatePet(petId, petData);
    if (success) {
      return res.json({
        code: "success",
        message: "Cập nhật thú cưng thành công!",
      });
    }
    return res.json({
      code: "error",
      message: "Cập nhật thú cưng thất bại!",
    });
  } catch (error) {
    console.error("Edit Pet Controller Error:", error);
    return res.json({
      code: "error",
      message: "Lỗi hệ thống, vui lòng thử lại sau!",
    });
  }
};

module.exports.deletePet = async (req, res) => {
  try {
    const petId = req.params.id;

    const resultCode = await petModel.deletePet(petId);

    if (resultCode === 1) {
      return res.json({
        code: "success",
        message: "Xóa thú cưng thành công!",
      });
    }

    if (resultCode === -1) {
      return res.json({
        code: "error",
        message:
          "Không thể xóa thú cưng này vì đang có lịch sử đặt dịch vụ (Booking).",
      });
    }

    if (resultCode === 0) {
      return res.json({
        code: "error",
        message: "Thú cưng không tồn tại hoặc đã bị xóa trước đó.",
      });
    }
  } catch (error) {
    console.error("Delete Pet Controller Error:", error);
    return res.json({
      code: "error",
      message: "Lỗi hệ thống, vui lòng thử lại sau!",
    });
  }
};

module.exports.orderProfile = async (req, res) => {
  try {
    const customer_id = req.infoUser.customer_id;
    const page = parseInt(req.query.page) || 1;
    const limit = 3;
    const invoiceType = "product";
    const result = await invoiceModel.getUserInvoices(
      customer_id,
      page,
      limit,
      invoiceType
    );
    // 4. Render ra View
    res.render("client/pages/profile-order", {
      pageTitle: "Đơn hàng của tôi",
      invoices: result.data,
      currentPage: result.pagination.page,
      totalPages: result.pagination.totalPages,
      // -------------------------------

      currentType: invoiceType,
    });
  } catch (error) {
    console.error("Controller Error:", error);
    // Xử lý lỗi: Render trang 500 hoặc thông báo lỗi
    res.status(500).send("Lỗi khi tải danh sách đơn hàng");
  }
};

module.exports.orderDetailProfile = async (req, res) => {
  try {
    const invoiceId = req.params.invoiceId;
    const userId = req.infoUser.customer_id;
    const products = await invoiceModel.findAllInvoiceProducts(invoiceId);
    res.render("client/pages/profile-order-detail", {
      pageTitle: "Chi tiết đơn hàng",
      invoiceId: invoiceId,
      userId: userId,
      products: products,
    });
  } catch (error) {
    console.error("Controller Error:", error);
    // Xử lý lỗi: Render trang 500 hoặc thông báo lỗi
    res.status(500).send("Lỗi khi tải chi tiết đơn hàng");
  }
};

module.exports.bookingHistory = async (req, res) => {
  try {
    const customer_id = req.infoUser.customer_id;
    const page = parseInt(req.query.page) || 1;
    const limit = 5;
    const bookings = await bookingModel.getUserBookings(
      customer_id,
      page,
      limit
    );
    for (const booking of bookings.data) {
      booking.booking_time = moment(booking.booking_time, "HH:mm:ss").format(
        "HH:mm"
      );
    }
    res.render("client/pages/profile-booking-history", {
      pageTitle: "Lịch sử đặt dịch vụ",
      bookings: bookings.data,
      currentPage: bookings.pagination.page,
      totalPages: bookings.pagination.totalPages,
    });
  } catch (error) {
    console.error("Controller Error:", error);
    res.status(500).send("Lỗi khi tải lịch sử đặt dịch vụ");
  }
};

module.exports.examBookingDetailProfile = async (req, res) => {
  try {
    const bookingId = req.params.bookingId;
    const userId = req.infoUser.customer_id;

    if (!bookingId) {
      return res.status(400).send("Thiếu mã đặt lịch");
    }

    const bookingDetail = await bookingModel.getExamBookingDetail(bookingId);

    if (!bookingDetail) {
      return res.status(404).send("Không tìm thấy thông tin đặt lịch");
    }

    // Verify that this booking belongs to the logged-in user
    if (bookingDetail.customer_id !== userId) {
      return res.status(403).send("Bạn không có quyền xem thông tin này");
    }

    // Format time
    if (bookingDetail.booking_time) {
      bookingDetail.booking_time = moment(
        bookingDetail.booking_time,
        "HH:mm:ss"
      ).format("HH:mm");
    }
    console.log("Booking Detail:", bookingDetail);
    res.render("client/pages/profile-exam-booking-history-detail", {
      pageTitle: "Chi tiết lịch khám",
      booking: bookingDetail,
    });
  } catch (error) {
    console.error("Controller Error:", error);
    res.status(500).send("Lỗi khi tải chi tiết lịch khám");
  }
};

module.exports.inoculationBookingDetailProfile = async (req, res) => {
  try {
    const bookingId = parseInt(req.params.bookingId);
    const userId = req.infoUser.customer_id;

    if (!bookingId) {
      return res.status(400).send("Thiếu mã đặt lịch");
    }

    const bookingDetail = await bookingModel.getInoculationBookingDetail(
      bookingId
    );

    if (!bookingDetail) {
      return res.status(404).send("Không tìm thấy thông tin đặt lịch");
    }

    // Verify that this booking belongs to the logged-in user
    if (bookingDetail.customer_id !== userId) {
      return res.status(403).send("Bạn không có quyền xem thông tin này");
    }

    // Format time
    if (bookingDetail.booking_time) {
      bookingDetail.booking_time = moment(
        bookingDetail.booking_time,
        "HH:mm:ss"
      ).format("HH:mm");
    }

    res.render("client/pages/profile-inoculation-booking-history-detail", {
      pageTitle: "Chi tiết lịch tiêm chủng",
      booking: bookingDetail,
    });
  } catch (error) {
    console.error("Controller Error:", error);
    res.status(500).send("Lỗi khi tải chi tiết lịch tiêm chủng");
  }
};
