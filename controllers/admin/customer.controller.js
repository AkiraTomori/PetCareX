const customerModel = require("../../models/customer.model");
const moment = require("moment");

module.exports.renderCustomer = async (req, res) => {
  let page = parseInt(req.query.page) || 1;
  if (page < 1) page = 1;

  const limit = 10; // Số lượng mỗi trang

  const data = await customerModel.findCustomersPagination(page, limit);

  const totalPages = Math.ceil(data.total / limit);

  res.render("admin/pages/customer-list.pug", {
    pageTitle: "Danh sách tài khoản khách hàng",
    customers: data.customers, 
    currentPage: page, 
    totalPages: totalPages, 
  });
};

module.exports.handleDelete = async (req, res) => {
  try {
    const customerID = req.params.id;

    if (!customerID || isNaN(parseInt(customerID))) {
      return res.status(400).json({
        code: "error",
        message: "ID khách hàng không hợp lệ.",
      });
    }
    const id = parseInt(customerID);
    await customerModel.deleteCustomerFull(id);
    res.json({
      code: "success",
      message: "Xóa khách hàng và dữ liệu liên quan thành công!",
    });
  } catch (error) {
    if (error.message.includes("Không tìm thấy")) {
      return res.status(404).json({
        code: "error",
        message: "Khách hàng không tồn tại.",
      });
    }

    res.status(500).json({
      code: "error",
      message: "Lỗi hệ thống hoặc ràng buộc dữ liệu.",
    });
  }
};

module.exports.detailCustomer = async (req, res) => {
  const customerID = req.params.id;

  const infoDetail = await customerModel.getDetailCustomerAccount(customerID);
  infoDetail.date_of_birth = moment(infoDetail.date_of_birth).format(
    "DD-MM-YYYY"
  );
  infoDetail.created_at = moment(infoDetail.created_at).format(
    "DD-MM-YYYY HH:mm:ss"
  );

  const petDetails = await customerModel.getPetsByCustomerID(customerID);
  for (const pet of petDetails) {
    pet.date_of_birth = moment(pet.date_of_birth).format("DD-MM-YYYY");
  }
  res.render("admin/pages/customer-detail.pug", {
    pageTitle: "Chi tiết khách hàng",
    infoDetail: infoDetail,
    petDetails: petDetails,
  });
};
