const { infoUser } = require("../../middleware/auth.middleware");
const feedbackModel = require("../../models/feedback.model");

module.exports.home = async (req, res) => {
  const feedbacks = await feedbackModel.findAllFeedbacks();
  res.render("client/pages/home", {
    pageTitle: "Trang chủ",
    feedbacks: feedbacks,
  });
};

module.exports.renderBlog1 = async (req, res) => {
  res.render("client/pages/blog1", {
    pageTitle: "Hưỡng dẫn huấn luyện chó đi vệ sinh đúng giờ",
  });
};

module.exports.renderBlog2 = async (req, res) => {
  res.render("client/pages/blog2", {
    pageTitle: "Mèo có biết khi nào chúng dễ thương không?",
  });
};

module.exports.renderBlog3 = async (req, res) => {
  res.render("client/pages/blog3", {
    pageTitle: "Chăm sóc thú cưng mùa nắng nóng và những điều cần biết",
  });
};

module.exports.renderBlog4 = async (req, res) => {
  res.render("client/pages/blog4", {
    pageTitle: "Bệnh thiếu máu ở chó mèo có nguy hiểm không",
  });
};

module.exports.renderBlog5 = async (req, res) => {
  res.render("client/pages/blog5", {
    pageTitle: "Chó đi lại khập khiễng vì nguyên nhân gì?",
  });
};

module.exports.renderContract = async (req, res) => {
  res.render("client/pages/contract", {
    pageTitle: "Điều khoản và chính sách",
  });
};
