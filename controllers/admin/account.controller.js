const getDb = require("../../config/database.config");

module.exports.register = async (req, res) => {
  res.render("admin/pages/register.pug", {
    pageTitle: "Đăng ký",
  });
};

module.exports.login = async (req, res) => {
  res.render("admin/pages/login.pug", {
    pageTitle: "Đăng nhập",
  });
};

module.exports.registerPost = async (req, res) => {
  console.log(req.body);
  const { fullName, email, password } = req.body;
//   const db = await getDb();
//   await db.query(`
//   INSERT INTO Admin (fullName, email, password)
//   VALUES ('${fullName}', '${password}', '${email}')
// `);
//   db.insert;
  res.json({ code: "success", message: "Thành công" });
};
