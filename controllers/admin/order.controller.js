const invoiceModel = require("../../models/invoice.model");
const bookingModel = require("../../models/booking.model");
const branchModel = require("../../models/branch.model");
const staffModel = require("../../models/staff.model");
const moment = require("moment");
module.exports.inoculationList = async (req, res) => {
  let page = parseInt(req.query.page) || 1;
  if (page < 1) page = 1;
  const limit = 10; // Số đơn hàng mỗi trang

  try {
    // Gọi Model phân trang mới
    const data = await invoiceModel.findInvoicePagination(
      page,
      limit,
      "inoculation"
    );

    const invoices = data.invoices;
    const totalPages = Math.ceil(data.total / limit);

    // 2. Render ra View
    res.render("admin/pages/order-inoculation-list.pug", {
      pageTitle: "Quản lý đơn vaccine",
      invoices: invoices,
      currentPage: page,
      totalPages: totalPages,
    });
  } catch (error) {
    console.error("Lỗi lấy danh sách đơn khám:", error);
    return [];
  }
};

module.exports.examinationList = async (req, res) => {
  let page = parseInt(req.query.page) || 1;
  if (page < 1) page = 1;
  const limit = 10; // Số đơn hàng mỗi trang

  try {
    // Gọi Model phân trang mới
    const data = await invoiceModel.findInvoicePagination(page, limit, "exam");

    const invoices = data.invoices;
    const totalPages = Math.ceil(data.total / limit);

    // 2. Render ra View
    res.render("admin/pages/order-examination-list.pug", {
      pageTitle: "Quản lý đơn khám bệnh",
      invoices: invoices,
      currentPage: page,
      totalPages: totalPages,
    });
  } catch (error) {
    console.error("Lỗi lấy danh sách đơn khám:", error);
    return [];
  }
};

module.exports.productList = async (req, res) => {
  let page = parseInt(req.query.page) || 1;
  if (page < 1) page = 1;
  const limit = 10; // Số đơn hàng mỗi trang
  try {
    // Gọi Model phân trang mới
    const data = await invoiceModel.findInvoicePagination(
      page,
      limit,
      "product"
    );

    const invoices = data.invoices;
    const totalPages = Math.ceil(data.total / limit);

    // 2. Render ra View
    res.render("admin/pages/order-product-list.pug", {
      pageTitle: "Quản lý đơn sản phẩm",
      invoices: invoices,
      currentPage: page,
      totalPages: totalPages,
    });
  } catch (error) {
    console.error("Lỗi lấy danh sách đơn sản phẩm:", error);
    return [];
  }
};

module.exports.productDetail = async (req, res) => {
  const orderId = req.params.id;
  const products = await invoiceModel.findAllInvoiceProducts(orderId);
  for (const p of products) {
    p.created_at = moment(p.created_at).format("DD/MM/YYYY HH:mm:ss");
    if (p.med_entry_date) {
      p.med_entry_date = moment(p.med_entry_date).format("DD/MM/YYYY");
    }
    if (p.med_expiry_date) {
      p.med_expiry_date = moment(p.med_expiry_date).format("DD/MM/YYYY");
    }
  }
  const products = await invoiceModel.findAllInvoiceProducts(orderId);
  
  // Tính tổng tiền từ database hoặc từ các sản phẩm
  let total = 0;
  
  if (products && products.length > 0) {
    // Ưu tiên lấy total_price từ database
    if (products[0].total_price !== null && products[0].total_price !== undefined) {
      total = products[0].total_price;
    } else {
      // Nếu không có, tính tổng từ các sản phẩm
      products.forEach(product => {
        const itemTotal = (product.quantity || 0) * (product.product_price || 0);
        total += itemTotal;
      });
    }
  }
  
  console.log('Order details:', {
    orderId,
    total,
    productsCount: products.length
  });
  
  res.render("admin/pages/order-product-detail.pug", {
    pageTitle: `Chi tiết đơn hàng #${orderId}`,
    orderId: orderId,
    products: await invoiceModel.findAllInvoiceProducts(orderId),
  });
};

module.exports.orderHome = async (req, res) => {
  try {
    // 1. Lấy tham số từ URL
    const page = parseInt(req.query.page) || 1;
    const status = req.query.status || "";
    const branchId = req.query.branch || "";
    const date = req.query.date || "";
    const keyword = req.query.keyword || "";

    // 2. Gọi Model lấy danh sách Booking
    const data = await bookingModel.findAllBookings({
      page: page,
      limit: 10,
      status: status,
      branchId: branchId,
      date: date,
      keyword: keyword,
    });

    const branches = await branchModel.findAllBranch();

    // 4. Tính toán phân trang
    const totalPages = Math.ceil(data.total / 10);

    // 5. Render View
    res.render("admin/pages/manage-booking-list", {
      pageTitle: "Quản lý Đặt lịch",
      pathAdmin: "admin", // Thay bằng prefix admin của bạn
      bookings: data.bookings,
      branches: branches,

      // Truyền lại giá trị để giữ trạng thái bộ lọc trên UI
      currentPage: page,
      totalPages: totalPages,
      filterStatus: status,
      filterBranch: branchId,
      filterDate: date,
      keyword: keyword,
    });
  } catch (error) {
    console.error("Lỗi controller booking:", error);
    // Render trang lỗi hoặc redirect
    res.render("admin/pages/dashboard");
  }
};

module.exports.orderDetail = async (req, res) => {
  try {
    const id = req.params.id;
    const booking = await bookingModel.getBookingById(id);

    if (!booking) {
      return res.redirect(`/${res.locals.pathAdmin}/order`);
    }

    res.render("admin/pages/manage-booking-detail", {
      pageTitle: "Chi tiết Lịch hẹn",
      booking: booking,
    });
  } catch (error) {
    console.error(error);
    res.redirect(`/${res.locals.pathAdmin}/order`);
  }
};

module.exports.updateOrderStatus = async (req, res) => {
  try {
    const id = req.params.id;
    const status = req.body.status; // 'confirmed', 'cancelled', ...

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

module.exports.detailExam = async (req, res) => {
  try {
    const id = req.params.id;

    // 1. Lấy chi tiết hóa đơn trước
    const data = await invoiceModel.getExamInvoiceDetail(id);

    // Nếu không tìm thấy hóa đơn thì quay về danh sách
    if (!data.info) {
      return res.redirect(`/${res.locals.pathAdmin}/order/exam`);
    }

    // 2. Lấy danh sách nhân viên dựa trên Chi nhánh của hóa đơn này
    const branchId = data.info.branch_id;
    const staffList = await staffModel.getStaffByBranchForInvoice(branchId);

    // 3. Render ra View
    res.render("admin/pages/order-examination-detail", {
      pageTitle: "Chi tiết Đơn Khám",
      invoice: data.info,
      items: data.items,
      staffList: staffList, // Danh sách này đã được lọc sạch sẽ
    });
  } catch (error) {
    console.error("Lỗi xem chi tiết đơn khám:", error);
    res.redirect(`/${res.locals.pathAdmin}/order/exam`);
  }
};

module.exports.update = async (req, res) => {
  try {
    const id = req.params.id;
    const { staffId, paymentMethod, status } = req.body;

    await invoiceModel.updateInvoicePayment({
      id: id,
      staffId: staffId,
      paymentMethod: paymentMethod,
      status: status,
    });

    res.json({
      code: "success",
      message: "Cập nhật hóa đơn thành công!",
    });
  } catch (error) {
    console.error("Lỗi cập nhật hóa đơn:", error);
    res.json({
      code: "error",
      message: "Lỗi cập nhật hóa đơn!",
    });
  }
};

module.exports.updateInoculation = async (req, res) => {
  try {
    const id = req.params.id;
    const { staffId, paymentMethod, status } = req.body;

    const sp = await invoiceModel.updateInvoicePaymentInoculation({
      id,
      staffId,
      paymentMethod,
      status,
    });

    if (sp.Success) {
      return res.json({
        code: "success",
        message: sp.Message || "Cập nhật hóa đơn tiêm thành công!",
      });
    }

    return res.json({
      code: "error",
      message: sp.Message || "Cập nhật hóa đơn tiêm thất bại!",
    });
  } catch (error) {
    console.error("Lỗi cập nhật hóa đơn tiêm:", error);
    res.json({
      code: "error",
      message: "Lỗi cập nhật hóa đơn tiêm!",
    });
  }
};

module.exports.detailInoculation = async (req, res) => {
  try {
    const id = req.params.id;

    // 1) Lấy chi tiết hóa đơn tiêm
    const data = await invoiceModel.getInoculationInvoiceDetail(id);

    // Không có invoice -> về list
    if (!data?.info) {
      return res.redirect(`/${res.locals.pathAdmin}/order/inoculation`);
    }

    // 2) Lấy staff theo branch của invoice
    const branchId = data.info.branch_id;
    const staffList = await staffModel.getStaffByBranchForInvoice(branchId);

    // 3) Render
    res.render("admin/pages/order-inoculation-detail", {
      pageTitle: "Chi tiết Đơn Tiêm",
      invoice: data.info,
      items: data.items || [],
      staffList: staffList || [],
    });
  } catch (error) {
    console.error("Lỗi xem chi tiết đơn tiêm:", error);
    res.redirect(`/${res.locals.pathAdmin}/order/inoculation`);
  }
};
