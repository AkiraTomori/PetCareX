const invoiceModel = require("../../models/invoice.model");

module.exports.inoculationList = async (req, res) => {
  res.render("admin/pages/order-inoculation-list.pug", {
    pageTitle: "Quản lý đơn vaccine",
  });
};

module.exports.examinationList = async (req, res) => {
  let page = parseInt(req.query.page) || 1;
  if (page < 1) page = 1;
  const limit = 10; // Số đơn hàng mỗi trang

  try {
    // Gọi Model phân trang mới
    const data = await invoiceModel.findInvoicePagination(page, limit, 'exam');

    const invoices = data.invoices;
    const totalPages = Math.ceil(data.total / limit);

    // 2. Render ra View
    res.render("admin/pages/order-examination-list.pug", {
      pageTitle: "Quản lý đơn khám bệnh",
      invoices: invoices,
      currentPage: page,
      totalPages: totalPages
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
    const data = await invoiceModel.findInvoicePagination(page, limit, 'product');

    const invoices = data.invoices;
    const totalPages = Math.ceil(data.total / limit);

    // 2. Render ra View
    res.render("admin/pages/order-product-list.pug", {
      pageTitle: "Quản lý đơn sản phẩm",
      invoices: invoices,
      currentPage: page,
      totalPages: totalPages
    });
  }
  catch (error) {
    console.error("Lỗi lấy danh sách đơn sản phẩm:", error);
    return [];
  }
};

module.exports.productDetail = async (req, res) => {
  const orderId = req.params.id;
  console.log(await invoiceModel.findAllInvoiceProducts(orderId));
  res.render("admin/pages/order-product-detail.pug", {
    pageTitle: `Chi tiết đơn hàng #${orderId}`,
    orderId: orderId,
    products: await invoiceModel.findAllInvoiceProducts(orderId),
  });
};
