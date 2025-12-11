const customerModel = require("../../models/customer.model");

module.exports.profile = (req, res) => {
  res.render("client/pages/profile", { pageTitle: "Chi tiết khách hàng" });
};

module.exports.editProfile = async (req, res) => {
  try {
    console.log("Received profile edit request:", req.body);

    const result = await customerModel.updateCustomerProfile(
      req.infoUser.account_id, 
      req.body
    );

    if (result.success) {
      return res.json({
        code: "success",
        message: result.message, 
      });
    }

    return res.json({
      code: "error",
      message: result.message,
    });
  } catch (error) {
    console.error("Edit Profile Controller Error:", error);
    return res.json({
      code: "error",
      message: "Lỗi hệ thống, vui lòng thử lại sau!",
    });
  }
};
