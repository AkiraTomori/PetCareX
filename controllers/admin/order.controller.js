const invoiceModel = require("../../models/invoice.model");
const staffModel = require("../../models/staff.model");
const branchModel = require("../../models/branch.model");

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

    // Lấy danh sách chi nhánh
    const branches = await branchModel.findAllBranch();

    // 2. Render ra View
    res.render("admin/pages/order-inoculation-list.pug", {
      pageTitle: "Quản lý đơn vaccine",
      invoices: invoices,
      currentPage: page,
      totalPages: totalPages,
      branches: branches,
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

    for (let invoice of invoices) {
      const examItems = await invoiceModel.getExamInvoiceDetail(invoice.invoice_id);
      if (examItems.items && examItems.items.length > 0) {
        invoice.exam_total = examItems.items.reduce((sum, item) => sum + (item.exam_price || 0), 0);
      } else {
        invoice.exam_total = 0;
      }
    }

    // Lấy danh sách chi nhánh
    const branches = await branchModel.findAllBranch();

    // 2. Render ra View
    res.render("admin/pages/order-examination-list.pug", {
      pageTitle: "Quản lý đơn khám bệnh",
      invoices: invoices,
      currentPage: page,
      totalPages: totalPages,
      branches: branches,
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

    // Lấy danh sách chi nhánh
    const branches = await branchModel.findAllBranch();

    // 2. Render ra View
    res.render("admin/pages/order-product-list.pug", {
      pageTitle: "Quản lý đơn sản phẩm",
      invoices: invoices,
      currentPage: page,
      totalPages: totalPages,
      branches: branches,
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
  // Tính tổng tiền từ database hoặc từ các sản phẩm
  let total = 0;

  if (products && products.length > 0) {
    // Ưu tiên lấy total_price từ database
    if (
      products[0].total_price !== null &&
      products[0].total_price !== undefined
    ) {
      total = products[0].total_price;
    } else {
      // Nếu không có, tính tổng từ các sản phẩm
      products.forEach((product) => {
        const itemTotal =
          (product.quantity || 0) * (product.product_price || 0);
        total += itemTotal;
      });
    }
  }
};

module.exports.detailExam = async (req, res) => {
  try {
    const id = req.params.id;

    const data = await invoiceModel.getExamInvoiceDetail(id);

    if (!data.info) {
      return res.redirect(`/${res.locals.pathAdmin}/order/examination/list`);
    }

    const branchId = data.info.branch_id;
    const staffList = await staffModel.getStaffByBranchForInvoice(branchId);

    // 3. Render ra View
    res.render("admin/pages/order-examination-detail", {
      pageTitle: "Chi tiết Đơn Khám",
      invoice: data.info,
      items: data.items,
      staffList: staffList,
    });
  } catch (error) {
    console.error("Lỗi xem chi tiết đơn khám:", error);
    res.redirect(`/${res.locals.pathAdmin}/order/examination/list`);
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

    const data = await invoiceModel.getInoculationInvoiceDetail(id);

    if (!data?.info) {
      return res.redirect(`/${res.locals.pathAdmin}/order/inoculation`);
    }

    const branchId = data.info.branch_id;
    const staffList = await staffModel.getStaffByBranchForInvoice(branchId);

    res.render("admin/pages/order-inoculation-detail", {
      pageTitle: "Chi tiết Đơn Tiêm",
      invoice: data.info,
      items: data.items || [],
      staffList: staffList || [],
    });
  } catch (error) {
    console.error("Lỗi xem chi tiết đơn tiêm:", error);
  }
};

module.exports.updateShotStatus = async (req, res) => {
  try {
    const { invoiceId, no, vaccineId, petId, newStatus } = req.body;

    // Validate required parameters
    if (!invoiceId || !no || !vaccineId || !petId || !newStatus) {
      return res.json({
        code: "error",
        message: "Thiếu thông tin cần thiết!",
      });
    }

    const result = await invoiceModel.updateShotStatus({
      invoiceId: Number(invoiceId),
      no: Number(no),
      vaccineId: Number(vaccineId),
      petId: Number(petId),
      newStatus: newStatus,
    });

    if (result.Success) {
      return res.json({
        code: "success",
        message: result.Message || "Cập nhật trạng thái mũi tiêm thành công!",
      });
    }

    return res.json({
      code: "error",
      message: result.Message || "Cập nhật trạng thái mũi tiêm thất bại!",
    });
  } catch (error) {
    console.error("Lỗi cập nhật trạng thái mũi tiêm:", error);
    res.json({
      code: "error",
      message: "Lỗi cập nhật trạng thái mũi tiêm!",
    });
  }
};

