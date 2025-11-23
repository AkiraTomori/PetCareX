

module.exports.buyProduct = (req, res) => {
  // DỮ LIỆU MẪU 20 SẢN PHẨM
  const products = [
    { id: 1, code: "SP001", name: "Pate cho mèo cao cấp", categoryLabel: "Thức ăn", priceDisplay: "120.000₫", stock: 15 },
    { id: 2, code: "SP002", name: "Hạt khô cho chó lớn", categoryLabel: "Thức ăn", priceDisplay: "350.000₫", stock: 8 },
    { id: 3, code: "SP003", name: "Thuốc nhỏ gáy trị ve rận cho chó", categoryLabel: "Thuốc", priceDisplay: "220.000₫", stock: 20 },
    { id: 4, code: "SP004", name: "Vòng cổ da kèm chuông cho mèo", categoryLabel: "Phụ kiện", priceDisplay: "90.000₫", stock: 30 },
    { id: 5, code: "SP005", name: "Sữa tắm diệt khuẩn cho chó mèo", categoryLabel: "Vệ sinh", priceDisplay: "150.000₫", stock: 12 },
    { id: 6, code: "SP006", name: "Cát vệ sinh cho mèo mùi oải hương", categoryLabel: "Vệ sinh", priceDisplay: "110.000₫", stock: 40 },
    { id: 7, code: "SP007", name: "Dây dắt chó loại to 1m2", categoryLabel: "Phụ kiện", priceDisplay: "65.000₫", stock: 25 },
    { id: 8, code: "SP008", name: "Hạt mèo Royal Canin", categoryLabel: "Thức ăn", priceDisplay: "480.000₫", stock: 10 },
    { id: 9, code: "SP009", name: "Vitamin tổng hợp cho chó", categoryLabel: "Thuốc", priceDisplay: "180.000₫", stock: 14 },
    { id: 10, code: "SP010", name: "Gel dinh dưỡng cho mèo", categoryLabel: "Thức ăn", priceDisplay: "95.000₫", stock: 18 },

    { id: 11, code: "SP011", name: "Bát ăn đôi inox cho chó mèo", categoryLabel: "Phụ kiện", priceDisplay: "70.000₫", stock: 22 },
    { id: 12, code: "SP012", name: "Pate cho chó vị bò Úc", categoryLabel: "Thức ăn", priceDisplay: "50.000₫", stock: 30 },
    { id: 13, code: "SP013", name: "Thuốc xổ giun định kỳ", categoryLabel: "Thuốc", priceDisplay: "75.000₫", stock: 16 },
    { id: 14, code: "SP014", name: "Lược chải lông chuyên dụng", categoryLabel: "Phụ kiện", priceDisplay: "45.000₫", stock: 28 },
    { id: 15, code: "SP015", name: "Bánh thưởng cho mèo vị cá hồi", categoryLabel: "Thức ăn", priceDisplay: "35.000₫", stock: 50 },
    { id: 16, code: "SP016", name: "Hạt cho chó con Pedigree", categoryLabel: "Thức ăn", priceDisplay: "90.000₫", stock: 20 },
    { id: 17, code: "SP017", name: "Dung dịch vệ sinh tai chó mèo", categoryLabel: "Vệ sinh", priceDisplay: "120.000₫", stock: 12 },
    { id: 18, code: "SP018", name: "Lồng vận chuyển chó mèo size M", categoryLabel: "Phụ kiện", priceDisplay: "350.000₫", stock: 6 },
    { id: 19, code: "SP019", name: "Nệm ngủ cho mèo lông mềm", categoryLabel: "Phụ kiện", priceDisplay: "180.000₫", stock: 9 },
    { id: 20, code: "SP020", name: "Thuốc bổ gan cho chó", categoryLabel: "Thuốc", priceDisplay: "130.000₫", stock: 13 }
  ];
  const limit = 4;
  const page = req.query.page || 1;
  const offset = (page - 1) * limit;
  const listProducts = products.slice(offset, offset + limit);
  const total = products.length;
  const nPages = Math.ceil(total / limit);
  const page_numbers = [];
  for (let i = 1; i <= nPages; i++) {
    page_numbers.push({
      value: i,
      isCurrent: i === +page
    });
  }
  res.render("client/pages/buy-product.pug", {
    pageTitle: "Mua sản phẩm",
    products: listProducts,
    empty: listProducts.length === 0,
    page_numbers: page_numbers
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
module.exports.cart = (req, res) => {
  res.render("client/pages/cart", {
    pageTitle: "Giỏ hàng"
  })
}