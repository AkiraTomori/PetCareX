const productModel = require("../../models/product.model");
const branchModel = require("../../models/branch.model");
const petModel = require("../../models/pet.model");
const staffModel = require("../../models/staff.model");
const vaccineModel = require("../../models/vaccine.model");
const bookingModel = require("../../models/booking.model");
const invoiceModel = require("../../models/invoice.model");
const customerModel = require("../../models/customer.model");
const moment = require("moment");

module.exports.product = async (req, res) => {
  try {
    const limit = 7;
    const page = parseInt(req.query.page || "1", 10);
    const offset = (page - 1) * limit;
    const keyword = req.query.keyword || "";

    let total, productsData;

    // Nếu có keyword, tìm kiếm trên toàn bộ data
    if (keyword.trim()) {
      [total, productsData] = await Promise.all([
        productModel.countSearchProducts(keyword),
        productModel.searchAllProducts(keyword, offset, limit),
      ]);
    } else {
      // Nếu không có keyword, lấy tất cả sản phẩm với phân trang
      [total, productsData] = await Promise.all([
        productModel.getTotalProducts(),
        productModel.getAllProducts(offset, limit),
      ]);
    }

    // Lấy tất cả chi nhánh
    const allBranches = await branchModel.findAllBranch();
    
    // Lấy chi nhánh được chọn từ query string, nếu không có thì lấy chi nhánh đầu tiên
    const selectedBranchId = req.query.branch || (allBranches.length > 0 ? allBranches[0].branch_id : null);
    
    if (!selectedBranchId) {
      return res.status(500).send("Không có chi nhánh nào trong hệ thống");
    }

    // Lấy tồn kho theo chi nhánh đã chọn
    const stockMap = await productModel.getAllProductsStockByBranch(selectedBranchId);

    // Gán thông tin stock vào từng sản phẩm
    const productsWithStock = productsData.map((product) => ({
      ...product,
      stock: stockMap[product.product_id] || 0,
    }));

    const nPages = Math.ceil(total / limit);

    // Tạo danh sách các trang với ellipsis
    const page_numbers = [];
    for (let i = 1; i <= nPages; i++) {
      // Hiển thị: trang đầu, trang cuối, và các trang gần trang hiện tại
      if (i === 1 || i === nPages || (i >= page - 1 && i <= page + 1)) {
        page_numbers.push({
          value: i,
          isCurrent: i === page,
          isEllipsis: false,
        });
      }
      // Thêm dấu ... khi có khoảng cách
      else if (i === page - 2 || i === page + 2) {
        // Chỉ thêm ellipsis nếu chưa có trong danh sách
        if (
          page_numbers.length === 0 ||
          !page_numbers[page_numbers.length - 1].isEllipsis
        ) {
          page_numbers.push({
            value: "...",
            isCurrent: false,
            isEllipsis: true,
          });
        }
      }
    }

    res.render("client/pages/buy-product", {
      pageTitle: "Mua sản phẩm",
      products: productsWithStock,
      empty: productsWithStock.length === 0,
      page_numbers: page_numbers,
      currentPage: page,
      nPages: nPages,
      allBranches: allBranches,
      selectedBranchId: selectedBranchId,
      keyword: keyword,
    });
  } catch (error) {
    console.error("Error in buyProduct:", error);
    res.status(500).send("Lỗi khi tải sản phẩm");
  }
};

module.exports.examine = async (req, res) => {
  try {
    if (!req.infoUser) {
      return res.redirect("/account/login?redirect=/service/examine");
    }

    const allBranches = await branchModel.findActiveBranchesByService("SV01");
    const allSpecies = await petModel.getAllSpecies();
    const allExamsTypes = await petModel.getAllExamTypes();

    let userPets = [];
    if (req.infoUser && req.infoUser.customer_id) {
      userPets = await petModel.getPetsByCustomerId(req.infoUser.customer_id);
    }

    res.render("client/pages/examine", {
      pageTitle: "Đặt khám",
      allBranches: allBranches,
      allSpecies: allSpecies,
      allExamsTypes: allExamsTypes,
      userPets: userPets,
      infoUser: req.infoUser,
    });
  } catch (error) {
    console.error("Error in examine:", error);
    res.status(500).send("Lỗi khi tải trang đặt khám");
  }
};

module.exports.postExamine = async (req, res) => {
  try {
    let customerId;
    let petId = req.body.petId ? parseInt(req.body.petId) : null;

    if (req.infoUser && req.infoUser.customer_id) {
      customerId = req.infoUser.customer_id;
    } else {
      const { phone, fullName } = req.body;

      if (!phone || !fullName) {
        return res.status(400).json({
          code: "error",
          message: "Thông tin khách hàng không đầy đủ (SĐT, Họ tên)!",
        });
      }

      const existedCustomer = await customerModel.findCustomerWithPhone(phone);

      if (!existedCustomer) {
        try {
          const newCustomer = await customerModel.createCustomerInfo({
            phone_number: phone,
            full_name: fullName,
          });
          customerId = newCustomer.customer_id;

          if (req.body.pet_name && req.body.species_id) {
            const {
              pet_name,
              species_id,
              gender,
              breed,
              date_of_birth,
              health_condition,
            } = req.body;

            if (!pet_name.trim()) {
              return res.status(400).json({
                code: "error",
                message: "Tên thú cưng không được để trống!",
              });
            }

            const newPet = await petModel.addPet({
              pet_name: pet_name.trim(),
              species_id,
              gender: gender || null,
              breed: breed || null,
              date_of_birth: date_of_birth || null,
              health_condition: health_condition || null,
              customer_id: customerId,
            });

            if (newPet && newPet.success && newPet.new_pet_id) {
              petId = newPet.new_pet_id;
            } else {
              return res.status(400).json({
                code: "error",
                message: "Lỗi khi tạo thú cưng! Vui lòng thử lại.",
              });
            }
          }
        } catch (createError) {
          return res.status(400).json({
            code: "error",
            message:
              "Lỗi khi tạo khách hàng: " +
              (createError.message || "Vui lòng thử lại"),
          });
        }
      } else {
        customerId = existedCustomer.customer_id;
      }
    }

    if (!petId) {
      return res.status(400).json({
        code: "error",
        message: "Vui lòng chọn hoặc tạo thú cưng!",
      });
    }

    const bookingData = {
      "branch-service-booking": req.body["branch-service-booking"],
      "date-service-booking": req.body["date-service-booking"],
      "time-service-booking": req.body["time-service-booking"],
      doctorId: req.body.doctorId || null,
      symptoms: req.body.symptoms || "",
      serviceType: req.body.serviceType,
      bookingType: "exam",
      petId: petId,
    };

    const result = await bookingModel.createBookingExam(bookingData, {
      customer_id: customerId,
    });

    if (result && result.Success === 1) {
      return res.json({
        code: "success",
        message: "Đặt lịch khám thành công!",
        bookingId: result.BookingId,
        data: {
          customerId: customerId,
          petId: petId,
          bookingId: result.BookingId,
        },
      });
    } else {
      return res.status(400).json({
        code: "error",
        message: result?.Message || "Đặt lịch khám thất bại!",
      });
    }
  } catch (error) {
    return res.status(500).json({
      code: "error",
      message: "Lỗi server! Vui lòng thử lại sau.",
    });
  }
};

module.exports.inoculate = async (req, res) => {
  const { packages, vaccines } = await vaccineModel.getALlVaccinesAndPackages();
  const keyword = req.query.keyword || "";

  // Lọc vaccines: chỉ giữ vaccine còn hạn VÀ có stock ở ít nhất 1 chi nhánh
  const validVaccines = [];
  for (const v of vaccines) {
    const hasStock = await vaccineModel.hasStockInAnyBranch(v.vaccine_id);
    if (hasStock) {
      v.entry_date = moment(v.entry_date).format("DD/MM/YYYY");
      v.expiry_date = moment(v.expiry_date).format("DD/MM/YYYY");
      // Lấy danh sách chi nhánh có stock cho vaccine này
      const branches = await vaccineModel.getBranchesByVaccineId(v.vaccine_id);

      v.availableBranches = branches;
      validVaccines.push(v);
    }
  }

  // Filter by keyword if provided
  let filteredVaccines = validVaccines;
  if (keyword.trim()) {
    filteredVaccines = validVaccines.filter((v) =>
      v.vaccine_name.toLowerCase().includes(keyword.toLowerCase())
    );
  }

  let userPets = [];
  if (req.infoUser && req.infoUser.customer_id) {
    userPets = await petModel.getPetsByCustomerId(req.infoUser.customer_id);
  }

  // Pagination for vaccines
  const vaccinePage = parseInt(req.query.vaccinePage) || 1;
  const limitVaccines = 10;
  const totalVaccines = filteredVaccines.length;
  const totalPagesVaccines = Math.ceil(totalVaccines / limitVaccines);
  const startVaccines = (vaccinePage - 1) * limitVaccines;
  const endVaccines = startVaccines + limitVaccines;
  const paginatedVaccines = filteredVaccines.slice(startVaccines, endVaccines);

  // Pagination for packages - chỉ hiển thị gói có tất cả vaccine còn hạn VÀ có stock
  const packagePage = parseInt(req.query.packagePage) || 1;
  const limitPackages = 10;
  const detailedPackages = [];

  for (const p of packages) {
    const vaccinesInPackage = await vaccineModel.getVaccineByPackageId(
      p.vaccine_package_id
    );

    // Kiểm tra tất cả vaccine trong gói còn hạn sử dụng VÀ có stock
    let allVaccinesValid = true;
    const validPackageVaccines = [];

    for (const v of vaccinesInPackage) {
      const expiryDate = new Date(v.expiry_date);
      const today = new Date();
      const hasStock = await vaccineModel.hasStockInAnyBranch(v.vaccine_id);

      if (expiryDate >= today && hasStock) {
        // Lấy chi nhánh có stock cho vaccine này
        v.availableBranches = await vaccineModel.getBranchesByVaccineId(
          v.vaccine_id
        );
        validPackageVaccines.push(v);
      } else {
        allVaccinesValid = false;
        break;
      }
    }

    // Chỉ thêm gói nếu tất cả vaccine còn hạn và có stock
    if (allVaccinesValid && validPackageVaccines.length > 0) {
      // Tìm các chi nhánh có TẤT CẢ vaccine trong gói
      const branchMap = {};
      for (const v of validPackageVaccines) {
        for (const branch of v.availableBranches) {
          if (!branchMap[branch.branch_id]) {
            branchMap[branch.branch_id] = {
              ...branch,
              vaccineCount: 0,
            };
          }
          branchMap[branch.branch_id].vaccineCount++;
        }
      }

      // Chỉ giữ chi nhánh có đầy đủ vaccine trong gói
      p.availableBranches = Object.values(branchMap).filter(
        (b) => b.vaccineCount === validPackageVaccines.length
      );

      // Chỉ thêm gói nếu có ít nhất 1 chi nhánh có đủ vaccine
      if (p.availableBranches.length > 0) {
        detailedPackages.push({ ...p, vaccines: validPackageVaccines });
      }
    }
  }

  // Filter packages by keyword if provided
  let filteredPackages = detailedPackages;
  if (keyword.trim()) {
    filteredPackages = detailedPackages.filter((p) =>
      p.vaccine_package_name.toLowerCase().includes(keyword.toLowerCase())
    );
  }

  const totalPackages = filteredPackages.length;
  const totalPagesPackages = Math.ceil(totalPackages / limitPackages);
  const startPackages = (packagePage - 1) * limitPackages;
  const endPackages = startPackages + limitPackages;
  const paginatedPackages = filteredPackages.slice(startPackages, endPackages);

  const view = req.query.view || "single";
  const allBranches = await branchModel.findAllBranch();
  const allSpecies = await petModel.getAllSpecies();
  res.render("client/pages/inoculate", {
    pageTitle: "Tiêm phòng",
    packages: paginatedPackages,
    vaccines: paginatedVaccines,
    currentPageVaccines: vaccinePage,
    totalPagesVaccines: totalPagesVaccines,
    currentPagePackages: packagePage,
    totalPagesPackages: totalPagesPackages,
    view: view,
    allBranches: allBranches,
    allSpecies: allSpecies,
    userPets: userPets,
    keyword: keyword,
  });
};

module.exports.infovaccine = (req, res) => {
  res.render("client/pages/infovaccine", {
    pageTitle: "Thông tin chi tiết vaccine",
  });
};

module.exports.cart = async (req, res) => {
  try {
    const allBranches = await branchModel.findAllBranch();
    res.render("client/pages/cart", {
      pageTitle: "Giỏ hàng",
      allBranches: allBranches,
    });
  } catch (error) {
    console.error("Error in cart:", error);
    res.render("client/pages/cart", {
      pageTitle: "Giỏ hàng",
      allBranches: [],
    });
  }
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

/**
 * Checkout - Tạo hóa đơn mua sản phẩm
 */
module.exports.checkout = async (req, res) => {
  try {
    const { branch_id, payment_method, products } = req.body;

    // Kiểm tra user đã đăng nhập
    if (!req.infoUser || !req.infoUser.customer_id) {
      return res.status(401).json({
        code: "error",
        message: "Vui lòng đăng nhập để mua hàng",
      });
    }

    // Validate dữ liệu
    if (!branch_id || !payment_method || !products || products.length === 0) {
      return res.status(400).json({
        code: "error",
        message: "Thông tin đơn hàng không hợp lệ",
      });
    }

    // Kiểm tra tồn kho cho từng sản phẩm
    const stockMap = await productModel.getAllProductsStockByBranch(branch_id);
    for (const item of products) {
      const availableStock = stockMap[item.product_id] || 0;
      if (availableStock < item.quantity) {
        const product = await productModel.getProductById(item.product_id);
        return res.status(400).json({
          code: "error",
          message: `Sản phẩm "${product.product_name}" chỉ còn ${availableStock} trong kho`,
        });
      }
    }

    // Tính tổng tiền
    let total_price = 0;
    for (const item of products) {
      const product = await productModel.getProductById(item.product_id);
      total_price += product.product_price * item.quantity;
    }

    // Tạo invoice
    const invoiceData = {
      customer_id: req.infoUser.customer_id,
      staff_id: null, // Có thể để null nếu khách tự mua online
      branch_id: branch_id,
      payment_method: payment_method,
      invoice_status: "paid", // Mặc định là đã thanh toán
      total_price: total_price,
      products: products.map((p) => ({
        product_id: p.product_id,
        quantity: p.quantity,
      })),
    };

    const invoiceId = await invoiceModel.createProductInvoice(invoiceData);

    return res.json({
      code: "success",
      message: "Đặt hàng thành công!",
      invoice_id: invoiceId,
    });
  } catch (error) {
    console.error("Error in checkout:", error);
    return res.status(500).json({
      code: "error",
      message: error.message || "Đặt hàng thất bại. Vui lòng thử lại!",
    });
  }
};

module.exports.postInoculate = async (req, res) => {
  try {
    const user = req.infoUser; // account_id
    const {
      bookingMode, // 'single' | 'package'
      bookingItemId, // single: vaccine_id | package: vaccine_package_id
      vaccineId, // For package: selected vaccine from package, For single: can be ignored
      vaccineIds, // NEW: Array of vaccine IDs for multi-selection
      branch,
      appointmentDate,
      appointmentTime,
      petId,
      bookingAction,
    } = req.body;

    // Prepare vaccine IDs
    let finalVaccineIds = [];

    if (bookingMode === "single") {
      // Multi-vaccine selection: use vaccineIds array
      if (vaccineIds && Array.isArray(vaccineIds) && vaccineIds.length > 0) {
        finalVaccineIds = vaccineIds;
      }
      // Fallback: single vaccine (backward compatibility)
      else if (bookingItemId) {
        finalVaccineIds = [bookingItemId];
      }
    } else if (bookingMode === "package") {
      // Package: use selected vaccine
      if (vaccineId) {
        finalVaccineIds = [vaccineId];
      }
    }
    if (finalVaccineIds.length === 0) {
      return res.status(400).json({
        code: "error",
        message: "Vui lòng chọn ít nhất một vaccine",
      });
    }

    const data = {
      branch,
      appointmentDate,
      appointmentTime,
      petId,
      vaccineIds: finalVaccineIds, // Pass array to model
      vaccinePackageId: bookingMode === "package" ? bookingItemId : null,
      bookingAction: bookingAction || "buy", // 'buy' hoặc 'use'
    };

    const rs = await bookingModel.createBookingInoculate(data, user);

    if (rs && rs.Success === 1) {
      return res.json({
        code: "success",
        message: "Đặt lịch tiêm thành công!",
        bookingId: rs.BookingId,
      });
    } else {
      return res.status(400).json({
        code: "error",
        message: rs?.Message || "Đặt lịch tiêm thất bại",
      });
    }
  } catch (e) {
    console.error(e);
    return res.status(500).json({
      code: "error",
      message: e.message || "SERVER_ERROR",
    });
  }
};

// POST /booking/inoculation/use
module.exports.createUseBooking = async (req, res) => {
  const accountId = req.infoUser.account_id; // hoặc req.user
  const {
    branch,
    appointmentDate,
    appointmentTime,
    petId,
    vaccineId,
    vaccinePackageId,
  } = req.body;

  // gọi sp_CreateBookingInoculate với booking_action='use'
  const result = await bookingModel.createBookingInoculate({
    AccountId: accountId,
    BranchId: branch,
    AppointmentDate: appointmentDate,
    AppointmentTime: appointmentTime,
    PetId: Number(petId),
    VaccineId: Number(vaccineId),
    VaccinePackageId: vaccinePackageId,
    BookingAction: "use",
  });

  // redirect về trang gói tiêm
  return res.redirect("/profile/vaccine-packages");
};
