// controllers/client.controller.js (ví dụ)
// Mock data (chưa kết nối DB)

const products = [
  // FOOD
  {
    id: 1,
    code: "SP001",
    name: "Pate cho mèo cao cấp",
    category: "FOOD",
    categoryLabel: "Thức ăn",
    price: 120000,
    priceDisplay: "120.000₫",
    stock: 15,
    description:
      "Pate cho mèo cao cấp với thành phần dinh dưỡng cân đối, giúp mèo khỏe mạnh và năng động. Làm từ nguyên liệu tự nhiên, không chất bảo quản.",
  },
  {
    id: 2,
    code: "SP002",
    name: "Hạt khô cho chó lớn",
    category: "FOOD",
    categoryLabel: "Thức ăn",
    price: 350000,
    priceDisplay: "350.000₫",
    stock: 8,
    description:
      "Hạt khô cho chó lớn giàu đạm và khoáng chất, hỗ trợ xương khớp và cơ bắp cho các giống chó kích thước lớn.",
  },
  {
    id: 8,
    code: "SP008",
    name: "Hạt mèo Royal Canin",
    category: "FOOD",
    categoryLabel: "Thức ăn",
    price: 480000,
    priceDisplay: "480.000₫",
    stock: 10,
    description:
      "Hạt mèo Royal Canin dành cho mèo trưởng thành, hỗ trợ hệ tiêu hoá và lông mượt.",
  },
  {
    id: 10,
    code: "SP010",
    name: "Gel dinh dưỡng cho mèo",
    category: "FOOD",
    categoryLabel: "Thức ăn",
    price: 95000,
    priceDisplay: "95.000₫",
    stock: 18,
    description:
      "Gel dinh dưỡng bổ sung năng lượng cho mèo, thích hợp cho mèo biếng ăn hoặc đang hồi phục.",
  },
  {
    id: 12,
    code: "SP012",
    name: "Pate cho chó vị bò Úc",
    category: "FOOD",
    categoryLabel: "Thức ăn",
    price: 50000,
    priceDisplay: "50.000₫",
    stock: 30,
    description:
      "Pate cho chó vị bò Úc thơm ngon, dễ tiêu hoá, thích hợp cho nhiều giống chó.",
  },
  {
    id: 15,
    code: "SP015",
    name: "Bánh thưởng cho mèo vị cá hồi",
    category: "FOOD",
    categoryLabel: "Thức ăn",
    price: 35000,
    priceDisplay: "35.000₫",
    stock: 50,
    description:
      "Bánh thưởng giòn rụm cho mèo, hương vị cá hồi hấp dẫn, hỗ trợ làm sạch răng.",
  },
  {
    id: 16,
    code: "SP016",
    name: "Hạt cho chó con Pedigree",
    category: "FOOD",
    categoryLabel: "Thức ăn",
    price: 90000,
    priceDisplay: "90.000₫",
    stock: 20,
    description:
      "Hạt cho chó con Pedigree cung cấp dưỡng chất cần thiết trong giai đoạn phát triển đầu đời.",
  },

  // MEDICINE
  {
    id: 3,
    code: "SP003",
    name: "Thuốc nhỏ gáy trị ve rận cho chó",
    category: "MEDICINE",
    categoryLabel: "Thuốc",
    price: 220000,
    priceDisplay: "220.000₫",
    stock: 20,
    description:
      "Thuốc nhỏ gáy diệt ve rận cho chó, tác dụng nhanh và kéo dài, an toàn khi dùng đúng liều.",
  },
  {
    id: 5,
    code: "SP005",
    name: "Sữa tắm diệt khuẩn cho chó mèo",
    category: "MEDICINE",
    categoryLabel: "Thuốc",
    price: 150000,
    priceDisplay: "150.000₫",
    stock: 12,
    description:
      "Sữa tắm diệt khuẩn giúp làm sạch da và lông, hỗ trợ giảm ngứa và mùi hôi cho chó mèo.",
  },
  {
    id: 9,
    code: "SP009",
    name: "Vitamin tổng hợp cho chó",
    category: "MEDICINE",
    categoryLabel: "Thuốc",
    price: 180000,
    priceDisplay: "180.000₫",
    stock: 14,
    description:
      "Vitamin tổng hợp giúp tăng sức đề kháng và cải thiện sức khoẻ tổng thể cho chó.",
  },
  {
    id: 13,
    code: "SP013",
    name: "Thuốc xổ giun định kỳ",
    category: "MEDICINE",
    categoryLabel: "Thuốc",
    price: 75000,
    priceDisplay: "75.000₫",
    stock: 16,
    description:
      "Thuốc xổ giun dùng định kỳ cho chó mèo, hỗ trợ tẩy các loại giun đường ruột phổ biến.",
  },
  {
    id: 17,
    code: "SP017",
    name: "Dung dịch vệ sinh tai chó mèo",
    category: "MEDICINE",
    categoryLabel: "Thuốc",
    price: 120000,
    priceDisplay: "120.000₫",
    stock: 12,
    description:
      "Dung dịch vệ sinh tai giúp làm sạch ráy tai, giảm mùi hôi và phòng ngừa viêm tai.",
  },
  {
    id: 20,
    code: "SP020",
    name: "Thuốc bổ gan cho chó",
    category: "MEDICINE",
    categoryLabel: "Thuốc",
    price: 130000,
    priceDisplay: "130.000₫",
    stock: 13,
    description:
      "Thuốc bổ gan hỗ trợ chức năng gan, phù hợp cho chó dùng thuốc dài ngày hoặc bệnh gan.",
  },

  // ACCESSORY / VỆ SINH / ĐỒ DÙNG
  {
    id: 4,
    code: "SP004",
    name: "Vòng cổ da kèm chuông cho mèo",
    category: "ACCESSORY",
    categoryLabel: "Phụ kiện",
    price: 90000,
    priceDisplay: "90.000₫",
    stock: 30,
    description:
      "Vòng cổ da mềm cho mèo, kèm chuông nhỏ dễ thương, có thể điều chỉnh kích thước.",
  },
  {
    id: 6,
    code: "SP006",
    name: "Cát vệ sinh cho mèo mùi oải hương",
    category: "ACCESSORY",
    categoryLabel: "Vệ sinh",
    price: 110000,
    priceDisplay: "110.000₫",
    stock: 40,
    description:
      "Cát vệ sinh vón cục, mùi oải hương dễ chịu, giúp khử mùi hôi hiệu quả cho khay vệ sinh mèo.",
  },
  {
    id: 7,
    code: "SP007",
    name: "Dây dắt chó loại to 1m2",
    category: "ACCESSORY",
    categoryLabel: "Phụ kiện",
    price: 65000,
    priceDisplay: "65.000₫",
    stock: 25,
    description:
      "Dây dắt chó bản to, dài 1.2m, phù hợp cho các giống chó trung bình và lớn.",
  },
  {
    id: 11,
    code: "SP011",
    name: "Bát ăn đôi inox cho chó mèo",
    category: "ACCESSORY",
    categoryLabel: "Phụ kiện",
    price: 70000,
    priceDisplay: "70.000₫",
    stock: 22,
    description:
      "Bát ăn đôi inox chống gỉ, tiện dụng cho việc cho ăn và uống nước cùng lúc.",
  },
  {
    id: 14,
    code: "SP014",
    name: "Lược chải lông chuyên dụng",
    category: "ACCESSORY",
    categoryLabel: "Phụ kiện",
    price: 45000,
    priceDisplay: "45.000₫",
    stock: 28,
    description:
      "Lược chải lông giúp gỡ rối và loại bỏ lông rụng, phù hợp cho cả chó và mèo.",
  },
  {
    id: 18,
    code: "SP018",
    name: "Lồng vận chuyển chó mèo size M",
    category: "ACCESSORY",
    categoryLabel: "Phụ kiện",
    price: 350000,
    priceDisplay: "350.000₫",
    stock: 6,
    description:
      "Lồng vận chuyển size M, thiết kế chắc chắn, thoáng khí, phù hợp cho chó mèo cỡ nhỏ và trung bình.",
  },
  {
    id: 19,
    code: "SP019",
    name: "Nệm ngủ cho mèo lông mềm",
    category: "ACCESSORY",
    categoryLabel: "Phụ kiện",
    price: 180000,
    priceDisplay: "180.000₫",
    stock: 9,
    description:
      "Nệm ngủ lông mềm cho mèo, êm ái và ấm áp, giúp thú cưng ngủ sâu hơn.",
  },
];

// ========== CONTROLLERS ==========

module.exports.buyProduct = (req, res) => {
  const limit = 4;
  const page = parseInt(req.query.page || "1", 10);
  const offset = (page - 1) * limit;

  const listProducts = products.sort((a, b) => a.id - b.id).slice(offset, offset + limit);
  const total = products.length;
  const nPages = Math.ceil(total / limit);

  const page_numbers = [];
  for (let i = 1; i <= nPages; i++) {
    page_numbers.push({
      value: i,
      isCurrent: i === page,
    });
  }

  res.render("client/pages/buy-product", {
    pageTitle: "Mua sản phẩm",
    products: listProducts,
    empty: listProducts.length === 0,
    page_numbers: page_numbers,
    currentPage: page,
    nPages: nPages,
  });
};

module.exports.examine = (req, res) => {
  res.render("client/pages/examine", {
    pageTitle: "Đặt khám",
  });
};

module.exports.inoculate = (req, res) => {
  res.render("client/pages/inoculate", {
    pageTitle: "Tiêm phòng",
  });
};

module.exports.infovaccine = (req, res) => {
  res.render("client/pages/infovaccine", {
    pageTitle: "Thông tin chi tiết vaccine",
  });
};

module.exports.cart = (req, res) => {
  res.render("client/pages/cart", {
    pageTitle: "Giỏ hàng",
  });
};

module.exports.productDetail = (req, res) => {
  const productId = parseInt(req.params.id, 10);

  const product = products.find((p) => p.id === productId);

  if (!product) {
    // Tuỳ bạn xử lý: redirect 404, hoặc quay lại trang mua hàng
    return res.status(404).render("client/pages/404", {
      pageTitle: "Không tìm thấy sản phẩm",
      message: "Sản phẩm bạn yêu cầu không tồn tại.",
    });
  }

  res.render("client/pages/product-detail", {
    pageTitle: "Chi tiết sản phẩm",
    product: product,
  });
};
