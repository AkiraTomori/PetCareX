// controllers/client/package.controller.js
const packageModel = require("../../models/package.model");
const branchModel = require("../../models/branch.model"); // bạn đã có
// (Nếu bạn chưa có branchModel thì bỏ branches ra cũng được)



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
