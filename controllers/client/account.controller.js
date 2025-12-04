const accountModel = require("../../models/account.model");
const roleModel = require("../../models/role.model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const SALT_ROUND = 10;
async function hashPassword(password) {
  const salt = await bcrypt.genSalt(SALT_ROUND);
  return await bcrypt.hash(password, salt);
}

module.exports.register = async (req, res) => {
  res.render("client/pages/register", { pageTitle: "Đăng ký" });
};

module.exports.registerPost = async (req, res) => {
  const existAccount = await accountModel.findEmail(req.body.email);
  if (existAccount) {
    res.json({
      code: "error",
      message: "Email đã tồn tại trong hệ thống",
    });
    return;
  }

  try {
    const salt = await bcrypt.genSalt(10);
    req.body.password = await bcrypt.hash(req.body.password, salt);
    delete req.body.full_name;
    const countMaxAccountId = await accountModel.getMaxAccountId();
    req.body.account_id = countMaxAccountId + 1;
    await accountModel.insertAccount(req.body);

    res.json({
      code: "success",
      message: "Đăng ký tài khoản thành công",
    });
  } catch (error) {
    res.json({
      code: "error",
      message: "Đăng ký tài khoản thất bại",
    });
  }
};

module.exports.login = async (req, res) => {
  res.render("client/pages/login", { pageTitle: "Đăng nhập" });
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

  const token = jwt.sign(
    {
      id: existedAccount.account_id,
      email: existedAccount.email,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: rememberPassword ? "7d" : "1d",
    }
  );

  res.cookie("token", token, {
    maxAge: rememberPassword ? 7 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000,
    httpOnly: true,
    sameSite: "strict",
  });

  const roleDetails = await roleModel.findRoleById(existedAccount.role_id);
  res.json({
    code: "success",
    message: "Đăng nhập thành công",
    role_code: roleDetails.role_code,
  });
};

module.exports.logout = async (req, res) => {
  res.clearCookie("token");
  res.redirect("/");
};
