const accountModel = require("../../models/account.model");
const bcrypt = require("bcryptjs");

const SALT_ROUND = 10;
async function hashPassword(password) {
  const salt = await bcrypt.genSalt(SALT_ROUND);
  return await bcrypt.hash(password, salt);
}

module.exports.register = async (req, res) => {
  res.render("client/page/register", { pageTitle: "Đăng ký" });
};

module.exports.registerPost = async (req, res) => {
  if (existAccount) {
    res.json({
      code: "error",
      message: "Email đã tồn tại trong hệ thống",
    });
    return;
  }

  req.body.status = "initial";
  const salt = await bcrypt.genSalt(10);
  req.body.password = await bcrypt.hash(req.body.password, salt);

  req.body = {
    fullName: req.body.fullName,
    email: req.body.email,
    password: req.body.password,
    status: req.body.status,
  };

  const newAccount = new AccountAdmin(req.body);
  await newAccount.save();

  res.json({
    code: "success",
    message: "Đăng ký tài khoản thành công",
  });
};

module.exports.registerPost = async (req, res) => {
  console.log(req.body);
  res.json({ code: "success", message: "Thành công" });
};

module.exports.login = async (req, res) => {
  res.render("client/page/login", { pageTitle: "Đăng nhập" });
};

module.exports.loginPost = async (req, res) => {
  const { email, password, rememberPassword } = req.body;

  const existedAccount = await accountModel.findEmail(email);
  if (!existedAccount) {
    res.json({
      code: "error",
      message: "Email không tồn tại trong hệ thông",
    });
    return;
  }

  const isPasswordValidate = await bcrypt.compare(
    password,
    existedAccount.password
  );

  if (!isPasswordValidate) {
    res.json({
      code: "error",
      message: "Mật khẩu không đúng",
    });
    return;
  }

  if (existedAccount.role_id == 1) {
    res.json({
      code: "success for client",
      message: "Đăng nhập thành công",
    });
    return;
  }

  res.json({
    code: "success for admin",
    message: "Đăng nhập thành công",
  });
  return;

  // const token = jwt.sign(
  //   {
  //     id: existAccount.id,
  //     email: existAccount.email,
  //   },
  //   process.env.JWT_SECRET,
  //   {
  //     expiresIn: rememberPassword ? "7d" : "1d",
  //   }
  // );

  // res.cookie("token", token, {
  //   maxAge: rememberPassword ? 7 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000,
  //   httpOnly: true,
  //   sameSite: "strict",
  // });

  // res.json({
  //   code: "success",
  //   message: "Đăng nhập thành công",
  // });
  // return;
};
