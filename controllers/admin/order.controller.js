import * as invoiceModel from "../../models/invoice.model.js";
module.exports.inoculationList = (req, res) => {
  res.render("admin/pages/order-inoculation-list.pug", {
    pageTitle: "Quản lý đơn vaccine",
  });
};

module.exports.examinationList = (req, res) => {
  res.render("admin/pages/order-examination-list.pug", {
    pageTitle: "Quản lý đơn khám bệnh",
  });
};

module.exports.productList = async (req, res) => {
  res.render("admin/pages/order-product-list.pug", {
    pageTitle: "Quản lý đơn sản phẩm",
    invoices: await invoiceModel.findAllProductInvoices(),
  });
};

module.exports.productDetail = (req, res) => {
  const orderId = req.params.id;
  res.render("admin/pages/order-product-detail.pug", {
    pageTitle: `Chi tiết đơn hàng #${orderId}`,
    orderId: orderId,
  });
};
