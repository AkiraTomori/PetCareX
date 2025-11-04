module.exports.register = async (req, res) => {
  res.render("client/page/register", { pageTitle: "Đăng ký" });
};

module.exports.login = async (req, res) => {
  res.render("client/page/login", { pageTitle: "Đăng nhập" });
};
