const invoiceModel = require("../../models/invoice.model");

module.exports.inoculationList = (req, res) => {
  res.render("admin/pages/order-inoculation-list.pug", {
    pageTitle: "Quản lý đơn vaccine",
  });
};

module.exports.examinationList = async (req, res) => {
  res.render("admin/pages/order-examination-list.pug", {
    pageTitle: "Quản lý đơn khám bệnh",
    invoices: await invoiceModel.findAllExaminationInvoices(),
  });
};

module.exports.productList = async (req, res) => {
  res.render("admin/pages/order-product-list.pug", {
    pageTitle: "Quản lý đơn sản phẩm",
    invoices: await invoiceModel.findAllProductInvoices(),
  });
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
