const bookingModel = require("../../models/booking.model");
const branchModel = require("../../models/branch.model");
const staffModel = require("../../models/staff.model");
const customerModel = require("../../models/customer.model");
const petModel = require("../../models/pet.model");

module.exports.bookingHome = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const status = req.query.status || "";
    const branchId = req.query.branch || "";
    const date = req.query.date || "";
    const keyword = req.query.keyword || "";

    const data = await bookingModel.findAllBookings({
      page: page,
      limit: 10,
      status: status,
      branchId: branchId,
      date: date,
      keyword: keyword,
    });

    const branches = await branchModel.findAllBranch();

    const totalPages = Math.ceil(data.total / 10);

    res.render("admin/pages/manage-booking-list", {
      pageTitle: "Quản lý Đặt lịch",
      pathAdmin: "admin", 
      bookings: data.bookings,
      branches: branches,

      currentPage: page,
      totalPages: totalPages,
      filterStatus: status,
      filterBranch: branchId,
      filterDate: date,
      keyword: keyword,
    });
  } catch (error) {
    console.error("Lỗi controller booking:", error);
    res.render("admin/pages/dashboard");
  }
};

module.exports.bookingDetail = async (req, res) => {
  try {
    const id = req.params.id;
    const booking = await bookingModel.getBookingById(id);

    if (!booking) {
      return res.redirect(`/${res.locals.pathAdmin}/booking`);
    }

    res.render("admin/pages/manage-booking-detail", {
      pageTitle: "Chi tiết Lịch hẹn",
      booking: booking,
    });
  } catch (error) {
    console.error(error);
    res.redirect(`/${res.locals.pathAdmin}/booking`);
  }
};

module.exports.updateBookingStatus = async (req, res) => {
  try {
    const id = req.params.id;
    const status = req.body.status;

    await bookingModel.updateStatus(id, status);

    res.json({
      code: "success",
      message: "Cập nhật trạng thái thành công!",
    });
  } catch (error) {
    console.error(error);
    res.json({
      code: "error",
      message: "Lỗi cập nhật trạng thái!",
    });
  }
};

module.exports.bookingCreate = async (req, res) => {
  try {
    const petModel = require("../../models/pet.model");
    const branches = await branchModel.findAllBranch();
    const allExamsTypes = await petModel.getAllExamTypes();
    const allSpecies = await petModel.getAllSpecies();
    
    res.render("admin/pages/manage-booking-create", {
      pageTitle: "Tạo Lịch Đặt Khám",
      pathAdmin: "admin",
      branches: branches,
      allExamsTypes: allExamsTypes,
      allSpecies: allSpecies,
    });
  } catch (error) {
    console.error("Lỗi khi load trang tạo booking:", error);
    res.status(500).send("Lỗi khi tải trang");
  }
};

module.exports.getDoctorsByBranch = async (req, res) => {
  try {
    const { branchId } = req.query;
    const doctors = await staffModel.findDoctorsByBranch(branchId);
    res.json(doctors);
  } catch (error) {
    console.error("Error fetching doctors by branch:", error);
    res.status(500).json({ error: "Không thể tải danh sách bác sĩ" });
  }
};

module.exports.getAvailableDoctors = async (req, res) => {
  try {
    const { branchId, date } = req.query;
    const doctors = await staffModel.findAvailableDoctors(branchId, date);
    res.json(doctors);
  } catch (error) {
    console.error("Error fetching available doctors:", error);
    res.status(500).json({ error: "Không thể tải danh sách bác sĩ trống" });
  }
};

module.exports.getAvailableTimes = async (req, res) => {
  try {
    const { doctorId, date } = req.query;
    const times = await staffModel.getAvailableTimes(doctorId, date);
    res.json(times);
  } catch (error) {
    console.error("Error fetching available times:", error);
    res.status(500).json({ error: "Không thể tải giờ trống" });
  }
};

module.exports.searchCustomer = async (req, res) => {
  try {
    const { phone } = req.query;

    if (!phone || phone.trim() === "") {
      return res.status(400).json({ error: "Vui lòng nhập số điện thoại" });
    }

    const customer = await customerModel.findCustomerWithPhone(phone);

    if (!customer) {
      return res.json({ found: false, customer: null });
    }

    const pets = await petModel.getPetsByCustomerId(customer.customer_id);

    res.json({
      found: true,
      customer: {
        customer_id: customer.customer_id,
        full_name: customer.full_name,
        phone_number: customer.phone_number,
      },
      pets: pets || [],
    });
  } catch (error) {
    console.error("Error searching customer:", error);
    res.status(500).json({ error: "Lỗi khi tra cứu khách hàng" });
  }
};