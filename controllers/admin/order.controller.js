

module.exports.inoculationList = (req, res) => {
  res.render("admin/pages/order-inoculation-list.pug", {
    pageTitle: "Quản lý đơn vaccine"
  });
};

module.exports.examinationList = (req, res) => {
  res.render("admin/pages/order-examination-list.pug", {
    pageTitle: "Quản lý đơn khám bệnh"
  });
};

module.exports.productList = (req, res) => {
  res.render("admin/pages/order-product-list.pug", {
    pageTitle: "Quản lý đơn sản phẩm"
  });
};