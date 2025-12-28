const invoiceModel = require("../../models/invoice.model");
const staffModel = require("../../models/staff.model");
const branchModel = require("../../models/branch.model");
const moment = require("moment");

module.exports.inoculationList = async (req, res) => {
  let page = parseInt(req.query.page) || 1;
  if (page < 1) page = 1;
  const limit = 10; // Số đơn hàng mỗi trang
  const allBranches = await branchModel.findAllBranch();
  const filters = {
    keyword: req.query.keyword,
    branch_id: req.query.branch,
    invoice_status: req.query.statusOrder,
    // Sử dụng moment để parse, nếu không có thì để null
    start_date: req.query.startDate
      ? moment(req.query.startDate).startOf("day").toDate()
      : null,
    end_date: req.query.endDate
      ? moment(req.query.endDate).endOf("day").toDate()
      : null,
  };
  try {
    // Gọi Model phân trang mới
    const data = await invoiceModel.findInvoicePagination(
      page,
      limit,
      "inoculation",
      filters
    );

    const invoices = data.invoices;
    const totalPages = Math.ceil(data.total / limit);

    // Lấy danh sách chi nhánh

    // 2. Render ra View
    res.render("admin/pages/order-inoculation-list.pug", {
      pageTitle: "Quản lý đơn vaccine",
      invoices: invoices,
      currentPage: page,
      allBranches: allBranches,
      totalPages: totalPages,
      keyword: filters.keyword || '',
      req: req,
    });
  } catch (error) {
    console.error("Lỗi lấy danh sách đơn khám:", error);
    return [];
  }
};

module.exports.examinationList = async (req, res) => {
  let page = parseInt(req.query.page) || 1;
  if (page < 1) page = 1;
  const limit = 10;

  // Lấy danh sách chi nhánh cho dropdown filter
  const allBranches = await branchModel.findAllBranch();

  // Chuẩn bị bộ lọc từ req.query
  const filters = {
    keyword: req.query.keyword,
    branch_id: req.query.branch,
    invoice_status: req.query.statusOrder,
    // Sử dụng moment để parse, nếu không có thì để null
    start_date: req.query.startDate
      ? moment(req.query.startDate).startOf("day").toDate()
      : null,
    end_date: req.query.endDate
      ? moment(req.query.endDate).endOf("day").toDate()
      : null,
  };

  try {
    // Gọi Model phân trang có truyền filters
    const data = await invoiceModel.findInvoicePagination(
      page,
      limit,
      "exam",
      filters
    );

    const invoices = data.invoices;
    const totalPages = Math.ceil(data.total / limit);

    // Logic tính tổng tiền khám riêng (giữ nguyên logic cũ của bạn)
    for (let invoice of invoices) {
      const examItems = await invoiceModel.getExamInvoiceDetail(
        invoice.invoice_id
      );
      if (examItems.items && examItems.items.length > 0) {
        invoice.exam_total = examItems.items.reduce(
          (sum, item) => sum + (item.exam_price || 0),
          0
        );
      } else {
        invoice.exam_total = 0;
      }
    }

    // Lấy danh sách chi nhánh
    const branches = await branchModel.findAllBranch();

    res.render("admin/pages/order-examination-list.pug", {
      pageTitle: "Quản lý đơn khám bệnh",
      invoices: invoices,
      currentPage: page,
      totalPages: totalPages,
      allBranches: allBranches,
      queries: req.query, // Quan trọng: Truyền lại query để Pug render lại trạng thái filter
    });
  } catch (error) {
    console.error("Lỗi lấy danh sách đơn khám:", error);
    // Có thể render trang lỗi hoặc quay về dashboard
    res.redirect("/admin/dashboard");
  }
};

module.exports.productList = async (req, res) => {
  let page = parseInt(req.query.page) || 1;
  if (page < 1) page = 1;
  const limit = 10; // Số đơn hàng mỗi trang
  const allBranches = await branchModel.findAllBranch();
  const filters = {
    keyword: req.query.keyword,
    branch_id: req.query.branch,
    invoice_status: req.query.statusOrder,
    // Sử dụng moment để parse, nếu không có thì để null
    start_date: req.query.startDate
      ? moment(req.query.startDate).startOf("day").toDate()
      : null,
    end_date: req.query.endDate
      ? moment(req.query.endDate).endOf("day").toDate()
      : null,
  };
  try {
    // Gọi Model phân trang mới
    const data = await invoiceModel.findInvoicePagination(
      page,
      limit,
      "product",
      filters
    );

    const invoices = data.invoices;
    const totalPages = Math.ceil(data.total / limit);

    // 2. Render ra View
    res.render("admin/pages/order-product-list.pug", {
      pageTitle: "Quản lý đơn sản phẩm",
      invoices: invoices,
      currentPage: page,
      totalPages: totalPages,
      allBranches: allBranches,
      pathAdmin: "admin",
      keyword: filters.keyword || '',
      req: req,
    });
  } catch (error) {
    console.error("Lỗi lấy danh sách đơn sản phẩm:", error);
    return [];
  }
};

module.exports.productDetail = async (req, res) => {
  try {
    const orderId = req.params.id;
    console.log('============================================');
    console.log('📦 PRODUCT DETAIL - DEBUG START');
    console.log('Order ID:', orderId);
    console.log('============================================');
    
    const products = await invoiceModel.findAllInvoiceProducts(orderId);
    
    console.log('✅ Data returned from DB:');
    console.log('Number of products:', products ? products.length : 0);
    if (products && products.length > 0) {
      console.log('First product data:', JSON.stringify(products[0], null, 2));
    } else {
      console.log('❌ NO PRODUCTS RETURNED FROM DATABASE!');
    }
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
    
    // Render view
    res.render("admin/pages/order-product-detail.pug", {
      pageTitle: "Chi tiết đơn hàng sản phẩm",
      products: products,
      orderId: orderId,
      totalPrice: total,
      pathAdmin: res.locals.pathAdmin || "admin",
    });
  } catch (error) {
    console.error("Lỗi xem chi tiết đơn sản phẩm:", error);
    res.redirect(`/${res.locals.pathAdmin || 'admin'}/order/product/list`);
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
