module.exports.productList = async (req, res) => {
    res.render("admin/pages/manage-product-list.pug", {
        pageTitle: "Danh sách đơn hàng - Sản phẩm",
    });
}

const foods = [
  {
    id: 1,
    name: "Hạt khô cho chó trưởng thành",
    price: 250000,
    stock: 50,
    min_age: 12,
    max_age: 96,
    species: "Chó",
    breed: "Mọi giống",
    weight: 10,
    entry_date: "2025-11-01",
    expiry_date: "2026-05-01",
  },
  {
    id: 2,
    name: "Pate cho mèo con",
    price: 180000,
    stock: 30,
    min_age: 2,
    max_age: 12,
    species: "Mèo",
    breed: "Mọi giống",
    weight: 5,
    entry_date: "2025-10-20",
    expiry_date: "2026-03-20",
  },
];

const medicines = [
  {
    id: 1,
    name: "Thuốc tẩy giun cho chó",
    price: 120000,
    stock: 40,
    min_age: 3,
    max_age: 120,
    species: "Chó",
    breed: "Mọi giống",
    origin: "Việt Nam",
    entry_date: "2025-09-15",
    expiry_date: "2027-09-15",
  },
  {
    id: 2,
    name: "Vitamin tổng hợp cho mèo",
    price: 150000,
    stock: 25,
    min_age: 2,
    max_age: 96,
    species: "Mèo",
    breed: "Mọi giống",
    origin: "Nhật Bản",
    entry_date: "2025-11-10",
    expiry_date: "2027-11-10",
  },
];

const accessories = [
  {
    id: 1,
    name: "Vòng cổ da cho chó",
    price: 90000,
    stock: 100,
    material: "Da PU",
    color: "Nâu",
    size: "M",
  },
  {
    id: 2,
    name: "Đồ chơi bóng cho mèo",
    price: 50000,
    stock: 60,
    material: "Nhựa",
    color: "Xanh dương",
    size: "Nhỏ",
  },
];
module.exports.foodList = async (req, res) => {
    res.render("admin/pages/manage-product-food-list.pug", {
        pageTitle: "Danh sách sản phẩm - Thức ăn",
        foods: foods,
    });
}

module.exports.medicineList = async (req, res) => {
    res.render("admin/pages/manage-product-medicine-list.pug", {
        pageTitle: "Danh sách sản phẩm - Thuốc",
        medicines: medicines,
    });
}
module.exports.accessoryList = async (req, res) => {
    res.render("admin/pages/manage-product-accessory-list.pug", {
        pageTitle: "Danh sách sản phẩm - Phụ kiện",
        accessories: accessories,
    });
}
module.exports.createFood = async (req, res) => {
    res.render("admin/pages/manage-product-create-food.pug", {
        pageTitle: "Tạo đơn hàng - Thức ăn",
    });
}

module.exports.createMedicine = async (req, res) => {
    res.render("admin/pages/manage-product-create-medicine.pug", {
        pageTitle: "Tạo đơn hàng - Thuốc",
    });
}

module.exports.createAccessory = async (req, res) => {
    res.render("admin/pages/manage-product-create-accessory.pug", {
        pageTitle: "Tạo đơn hàng - Phụ kiện",
    });
}