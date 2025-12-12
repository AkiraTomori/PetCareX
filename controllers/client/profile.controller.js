const customerModel = require("../../models/customer.model");
const petModel = require("../../models/pet.model");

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

module.exports.profilePet = async (req, res) => {
  try {
    const customerId = req.infoUser.customer_id;
    const pets = await petModel.getPetsByCustomerId(customerId);
    const species = await petModel.getAllSpecies();
    res.render("client/pages/profile-pet", {
      pageTitle: "Thú cưng của tôi",
      pets: pets,
      species: species,
    });
  } catch (error) {
    console.error("Profile Pet Controller Error:", error);
    res.render("client/pages/profile-pet", {
      pageTitle: "Thú cưng của tôi",
      pets: [],
      species: [],
    });
  }
};

module.exports.addPet = async (req, res) => {
  try {
    const petData = {
      ...req.body,
      customer_id: req.infoUser.customer_id,
    };
    const success = await petModel.addPet(petData);
    if (success) {
      return res.json({
        code: "success",
        message: "Thêm thú cưng thành công!",
      });
    }
    return res.json({
      code: "error",
      message: "Thêm thú cưng thất bại!",
    });
  } catch (error) {
    console.error("Add Pet Controller Error:", error);
    return res.json({
      code: "error",
      message: "Lỗi hệ thống, vui lòng thử lại sau!",
    });
  }
};

module.exports.editPet = async (req, res) => {
  try {
    const petId = req.params.id;
    const petData = req.body;
    const success = await petModel.updatePet(petId, petData);
    if (success) {
      return res.json({
        code: "success",
        message: "Cập nhật thú cưng thành công!",
      });
    }
    return res.json({
      code: "error",
      message: "Cập nhật thú cưng thất bại!",
    });
  } catch (error) {
    console.error("Edit Pet Controller Error:", error);
    return res.json({
      code: "error",
      message: "Lỗi hệ thống, vui lòng thử lại sau!",
    });
  }
};

module.exports.deletePet = async (req, res) => {
  try {
    const petId = req.params.id;

    const resultCode = await petModel.deletePet(petId);

    if (resultCode === 1) {
      return res.json({
        code: "success",
        message: "Xóa thú cưng thành công!",
      });
    }

    if (resultCode === -1) {
      return res.json({
        code: "error",
        message:
          "Không thể xóa thú cưng này vì đang có lịch sử đặt dịch vụ (Booking).",
      });
    }

    if (resultCode === 0) {
      return res.json({
        code: "error",
        message: "Thú cưng không tồn tại hoặc đã bị xóa trước đó.",
      });
    }
  } catch (error) {
    console.error("Delete Pet Controller Error:", error);
    return res.json({
      code: "error",
      message: "Lỗi hệ thống, vui lòng thử lại sau!",
    });
  }
};
