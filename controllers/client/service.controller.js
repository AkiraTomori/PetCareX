const productModel = require("../../models/product.model");
const branchModel = require("../../models/branch.model");
const petModel = require("../../models/pet.model");
const staffModel = require("../../models/staff.model");
module.exports.product = async (req, res) => {
  try {
    const limit = 4;
    const page = parseInt(req.query.page || "1", 10);
    const offset = (page - 1) * limit;

    // Lấy tổng số sản phẩm và danh sách sản phẩm song song
    const [total, productsData] = await Promise.all([
      productModel.getTotalProducts(),
      productModel.getAllProducts(offset, limit),
    ]);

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
      products: products,
      empty: products.length === 0,
      page_numbers: page_numbers,
      currentPage: page,
      nPages: nPages,
    });
  } catch (error) {
    console.error("Error in buyProduct:", error);
    res.status(500).send("Lỗi khi tải sản phẩm");
  }
};

module.exports.examine = async (req, res) => {
  const allBranches = await branchModel.findAllBranch();
  const allSpecies = await petModel.getAllSpecies();
  const allExamsTypes = await petModel.getAllExamTypes();
  res.render("client/pages/examine", {
    pageTitle: "Đặt khám",
    allBranches: allBranches,
    allSpecies: allSpecies,
    allExamsTypes: allExamsTypes,
  });
};

module.exports.postExamine = async (req, res) => {
  console.log("Received examine form data:", req.body);
  res.json({ code: "success", message: "Đặt lịch khám thành công!" });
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

module.exports.productDetail = async (req, res) => {
  try {
    const productId = parseInt(req.params.id, 10);

    if (isNaN(productId)) {
      return res.status(400).render("client/pages/404", {
        pageTitle: "Yêu cầu không hợp lệ",
        message: "ID sản phẩm không hợp lệ.",
      });
    }

    const productData = await productModel.getProductById(productId);

    if (!productData) {
      return res.status(404).render("client/pages/404", {
        pageTitle: "Không tìm thấy sản phẩm",
        message: "Sản phẩm bạn yêu cầu không tồn tại.",
      });
    }

    // Map field names for client view
    const product = {
      id: productData.product_id,
      name: productData.product_name,
      price: productData.product_price,
      category: productData.product_type,
      ...productData,
    };

    res.render("client/pages/product-detail", {
      pageTitle: "Chi tiết sản phẩm",
      product: product,
    });
  } catch (error) {
    console.error("Error in productDetail:", error);
    res.status(500).send("Lỗi khi tải chi tiết sản phẩm");
  }
};

module.exports.getDoctorsByBranch = async (req, res) => {
  try {
    const { branchId } = req.query;
    const doctors = await staffModel.findDoctorsByBranch(branchId);
    console.log(doctors);
    res.json(doctors);
  } catch (error) {
    console.error("Error fetching doctors by branch:", error);
    res.status(500).json({ error: "Không thể tải danh sách bác sĩ" });
  }
};

module.exports.getAvailableDoctors = async (req, res) => {
  try {
    const { branchId, date } = req.query;
    const doctors = await staffModel.findAvailableDoctors(branchId, date);
    res.json(doctors);
  } catch (error) {
    console.error("Error fetching available doctors:", error);
    res.status(500).json({ error: "Không thể tải danh sách bác sĩ trống" });
  }
};

module.exports.getAvailableTimes = async (req, res) => {
  try {
    const { doctorId, date } = req.query;
    const times = await staffModel.getAvailableTimes(doctorId, date);
    res.json(times);
  } catch (error) {
    console.error("Error fetching available times:", error);
    res.status(500).json({ error: "Không thể tải giờ trống" });
  }
};
