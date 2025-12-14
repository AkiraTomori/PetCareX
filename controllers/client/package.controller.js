// controllers/client/package.controller.js
const packageModel = require("../../models/package.model");
const branchModel = require("../../models/branch.model"); // bạn đã có
// (Nếu bạn chưa có branchModel thì bỏ branches ra cũng được)

module.exports.myPackagesPage = async (req, res) => {
  try {
    // tuỳ hệ thống bạn lưu info user ở đâu:
    // - nếu bạn set res.locals.infoUser từ middleware infoUser
    const infoUser = res.locals.infoUser;

    const customerId = infoUser.customer_id;

    const packages = await packageModel.getPackagesByCustomer(customerId);
    const branches = await branchModel.findAllBranch();

    // load shots cho từng gói (đơn giản, dễ chạy)
    for (const pkg of packages) {
      pkg.shots = await packageModel.getPackageShots(pkg.invoice_id, pkg.pet_id);
    }
    console.log(packages);
    return res.render("client/pages/vaccine-packages", {
      pageTitle: "Gói tiêm của tôi",
      packages,
      branches,
    });
  } catch (err) {
    console.error("myPackagesPage error:", err);
    return res.redirect("/");
  }
};

module.exports.packageDetailPage = async (req, res) => {
  const { invoiceId, no, petId, packageId } = req.params;

  const shots = await packageModel.getPackageShots(
    Number(invoiceId),
    Number(no),
    Number(petId),
    packageId
  );

  res.render("client/pages/vaccine-package-detail", {
    pageTitle: "Chi tiết gói tiêm",
    invoiceId,
    no,
    petId,
    packageId,
    shots,
  });
};


