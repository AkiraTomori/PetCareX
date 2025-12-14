const jwt = require("jsonwebtoken");
const Account = require("../models/account.model");
const staffModel = require("../models/staff.model");
const roleModel = require("../models/role.model");
const customerModel = require("../models/customer.model");
const serviceModel = require("../models/service.model");
const moment = require("moment");
module.exports.verifyAdminToken = async (req, res, next) => {
  const token = req.cookies.token;
  // console.log(token);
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
    // console.log(existAccount);
    if (existAccount.role_code === "CUSTOMER") {
      res.redirect(`/`);
      return;
    }
    if (existAccount.role_code === "ADMIN") {
      res.locals.staffInfo = {
        role_code: "ADMIN",
        account_id: existAccount.account_id,
        email: existAccount.email,
        full_name: "Admin", // tuỳ bạn
      };
      req.staffInfo = res.locals.staffInfo;
      return next();
    }
    console.log(decoded.id);
    req.staffInfo = await staffModel.findInfoStaffByAccountId(decoded.id);
    console.log("req.staffInfo:");
    console.log(req.staffInfo);
    const roleInfo = await roleModel.findRoleById(existAccount.role_id);
    console.log("roleInfo:");
    console.log(roleInfo);
    const tmp = req.staffInfo;
    tmp.role_code = roleInfo.role_code;
    console.log("tmp:");
    console.log(tmp);
    res.locals.staffInfo = tmp;

    next();
  } catch (error) {
    res.clearCookie("token");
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
        res.clearCookie("token");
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

module.exports.checkServiceStatus = async (req, res, next) => {
  const allService = await serviceModel.findAllService();
  const services = {};
  for (const service of allService) {
    if (service.service_name === "Khám bệnh")
      services["Exam"] = service.service_status;
    else if (service.service_name === "Tiêm phòng")
      services["Inoculate"] = service.service_status;
    else if (service.service_name === "Bán hàng")
      services["BuyProduct"] = service.service_status;
  }
  const path = req.path;
  if (path.startsWith("/service/examine") && services.Exam !== "active") {
    return res.status(403).send("Dịch vụ Khám bệnh hiện không khả dụng.");
  }
  if (
    path.startsWith("/service/inoculate") &&
    services.Inoculate !== "active"
  ) {
    return res.status(403).send("Dịch vụ Tiêm phòng hiện không khả dụng.");
  }
  if (path.startsWith("/service/product") && services.BuyProduct !== "active") {
    return res.status(403).send("Dịch vụ Bán hàng hiện không khả dụng.");
  }
  res.locals.services = services;

  next();
};
