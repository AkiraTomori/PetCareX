module.exports.list = async (req, res) => {
  res.render("admin/pages/service-list.pug", {
    pageTitle: "Dịch vụ",
  });
};

module.exports.create = async (req, res) => {
  res.render("admin/pages/service-create.pug", {
    pageTitle: "Tạo dịch vụ",
  });
};

module.exports.buyProduct = async (req, res) => {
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

  res.render("admin/pages/buy-product.pug", {
    pageTitle: "Mua sản phẩm",
    products, // truyền xuống view
  });
};
