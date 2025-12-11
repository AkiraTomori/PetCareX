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
    const hashedPassword = await hashPassword(req.body.password);
    const gender = req.body.gender === "male" ? "Nam" : "Nữ";

    req.body.password = hashedPassword;
    req.body.gender = gender;
    console.log("Register Data:", req.body);
    await accountModel.registerUser(req.body);

    res.json({
      code: "success",
      message: "Đăng ký tài khoản thành công!",
    });
  } catch (error) {
    if (error.message.includes("CCCD")) {
      return res.json({
        code: "error",
        message: "Số CCCD/CMND này đã được sử dụng.",
      });
    }
    if (error.message.includes("Số điện thoại")) {
      return res.json({
        code: "error",
        message: "Số điện thoại này đã gắn với tài khoản khác.",
      });
    }

    res.status(500).json({
      code: "error",
      message: "Lỗi hệ thống khi đăng ký.",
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

module.exports.forgotPassword = async (req, res) => {
  res.render("client/pages/forgot-password", { pageTitle: "Quên mật khẩu" });
};

// module.exports.forgotPasswordPost = async (req, res) => {
//   const { email } = req.body;
//   const existAccount = await accountModel.findEmail(email);

//   if (!existAccount) {
//     res.json({
//       code: "error",
//       message: "Không tồn tại email trong hệ thống",
//     });
//     return;
//   }

//   const existAccountInForgotPassword = await ForgotPassword.findOne({
//     email: email,
//   });

//   if (existAccountInForgotPassword) {
//     res.json({
//       code: "error",
//       message: "Vui lòng gửi lại yêu câu sau 5 phút",
//     });
//     return;
//   }

//   const length = 5;
//   const otp = generateHelper.generateRandomNumber(length);

//   const record = new ForgotPassword({
//     email: email,
//     otp: otp,
//     expireAt: Date.now() + 5 * 60 * 1000,
//   });
//   await record.save();

//   const title = "Mã OTP lấy lại mật khẩu";
//   const content = `Mã OTP của bạn là <b>${otp}</b>. Mã OTP có hiệu lực trong 5 phút, vui lòng không cung cấp cho bất kỳ ai`;
//   mailHelper.sendMail(email, title, content);

//   res.json({
//     code: "success",
//     message: "Đã gửi OTP qua email của bạn",
//   });
// };

// module.exports.otpPassword = (req, res) => {
//   res.render("admin/pages/otp-password.pug", {
//     pageTitle: "Nhập mã OTP",
//   });
// };

// module.exports.otpPasswordPost = async (req, res) => {
//   const { email, otp } = req.body;
//   console.log(email);
//   console.log(otp);
//   const existRecord = await ForgotPassword.findOne({
//     email: email,
//     otp: otp,
//   });

//   if (!existRecord) {
//     res.json({
//       code: "error",
//       message: "Mã OTP không chính xác",
//     });
//     return;
//   }

//   const account = await AccountAdmin.findOne({ email: email });
//   const token = jwt.sign(
//     {
//       id: account.id,
//       email: account.email,
//     },
//     process.env.JWT_SECRET,
//     {
//       expiresIn: "1d",
//     }
//   );

//   res.cookie("token", token, {
//     maxAge: 24 * 60 * 60 * 1000,
//     httpOnly: true,
//     sameSite: "strict",
//   });

//   res.json({
//     code: "success",
//     message: "Xác thực thành công",
//   });
// };

// module.exports.resetPassword = (req, res) => {
//   res.render("admin/pages/reset-password.pug", {
//     pageTitle: "Đổi mật khẩu",
//   });
// };

// module.exports.resetPasswordPost = async (req, res) => {
//   const { password } = req.body;

//   const salt = await bcrypt.genSalt(10);
//   const newPassword = await bcrypt.hash(password, salt);

//   await AccountAdmin.updateOne(
//     { _id: req.account.id },
//     { password: newPassword }
//   );

//   res.json({
//     code: "success",
//     message: "Đổi mật khẩu thành công",
//   });
// };

module.exports.logout = async (req, res) => {
  res.clearCookie("token");
  res.redirect("/");
};
