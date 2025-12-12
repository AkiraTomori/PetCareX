const jwt = require("jsonwebtoken");
const Account = require("../models/account.model");
const staffModel = require("../models/staff.model");
const roleModel = require("../models/role.model");
const customerModel = require("../models/customer.model");
const moment = require("moment");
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

    if (existAccount.role_code === "CUSTOMER") {
      res.redirect(`/`);
      return;
    }

    req.staffInfo = await staffModel.findInfoStaffById(decoded.id);
    const roleInfo = await roleModel.findRoleById(existAccount.role_id);

    const tmp = req.staffInfo;
    tmp.role_code = roleInfo.role_code;

    res.locals.staffInfo = tmp;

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
        req.infoUser = null;
        return next();
      }
      const customerInfo =
        await customerModel.getDetailCustomerAccountByAccountId(
          existAccount.account_id
        );

      if (existAccount.date_of_birth) {
        existAccount.date_of_birth = moment(existAccount.date_of_birth).format(
          "YYYY-MM-DD"
        );
      }
      if (customerInfo.year) {
        customerInfo.year = moment(customerInfo.year).format("YYYY-MM-DD");
      }
      req.infoUser = { ...existAccount, ...customerInfo };
      res.locals.infoUser = { ...existAccount, ...customerInfo };
      return next(); // Thêm return
    } catch (error) {
      req.infoUser = null;
      return next(); // Thêm return
    }
  }

  req.infoUser = null;
  next();
};
