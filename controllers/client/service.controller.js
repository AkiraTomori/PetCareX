module.exports.buyProduct = (req, res) => {
  // DỮ LIỆU MẪU
  const products = [
    {
      id: 1,
      code: "SP001",
      name: "Pate cho mèo cao cấp",
      categoryLabel: "Thức ăn",
      priceDisplay: "120.000₫",
      stock: 15,
    },
    {
      id: 2,
      code: "SP002",
      name: "Hạt khô cho chó lớn",
      categoryLabel: "Thức ăn",
      priceDisplay: "350.000₫",
      stock: 8,
    },
    {
      id: 3,
      code: "SP003",
      name: "Thuốc nhỏ gáy trị ve rận cho chó",
      categoryLabel: "Thuốc",
      priceDisplay: "220.000₫",
      stock: 20,
    },
    {
      id: 4,
      code: "SP004",
      name: "Vòng cổ da kèm chuông cho mèo",
      categoryLabel: "Phụ kiện",
      priceDisplay: "90.000₫",
      stock: 30,
    },
  ];

  res.render("client/pages/buy-product.pug", {
    pageTitle: "Mua sản phẩm",
    products, // truyền xuống view
  });
};

module.exports.examine = (req, res) => {
  res.render("client/pages/examine", {
    pageTitle: "Đặt khám"
  });
}

module.exports.inoculate = (req, res) => {
  res.render("client/pages/inoculate", {
    pageTitle: "Tiêm phòng"
  })
}

module.exports.infovaccine = (req, res) => {
  res.render("client/pages/infovaccine", {
    pageTitle: "thông tin chi tiết vaccine"
  })
}