const jwt = require("jsonwebtoken");
const Account = require("../models/account.model");

module.exports.verifyAdminToken = async (req, res, next) => {
  const token = req.cookies.token;

  if (!token) {
    res.redirect(`/`);
    return;
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const existAccount = await Account.verifyAdminToken(
      decoded.email,
      decoded.id
    );
    if (!existAccount) {
      res.clearCookie(token);
      res.redirect(`/`);
      return;
    }

    if (existAccount.role_code !== "ADMIN") {
      res.redirect(`/`);
      return;
    }

    next();
  } catch (error) {
    res.clearCookie(token);
    res.redirect(`/`);
  }
};

module.exports.infoUser = async (req, res, next) => {
  const token = req.cookies.token;
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const existAccount = await Account.verifyAdminToken(
        decoded.email,
        decoded.id
      );
      if (!existAccount) {
        res.clearCookie(token);
        res.redirect(`/`);
        return;
      }

      req.user = existAccount;
      next();
    } catch (error) {}
  }
  req.user = null;
  next();
};
