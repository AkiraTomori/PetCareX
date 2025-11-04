module.exports.register = async (req, res) => {
  res.render("client/page/register", { pageTitle: "Đăng ký" });
};

module.exports.registerPost = async (req, res) => {
  console.log(req.body);
  res.json({ code: "success", message: "Thành công" });
};

module.exports.login = async (req, res) => {
  res.render("client/page/login", { pageTitle: "Đăng nhập" });
};
