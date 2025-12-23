const bookingModel = require("../../models/booking.model");
const branchModel = require("../../models/branch.model");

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