const revenueModel = require("../../models/revenue.model");
const branchModel = require("../../models/branch.model");

module.exports.report = async (req, res) => {
  try {
    const [rawInvoices, branches] = await Promise.all([
      revenueModel.getRawInvoiceData(),
      branchModel.findAllBranch()
    ]);

    res.render("admin/pages/revenue", {
      pageTitle: "Quản lý doanh thu",
      branches: branches,
      rawInvoices: JSON.stringify(rawInvoices) 
    });
  } catch (error) {
    console.error("Lỗi:", error);
    res.render("admin/pages/500");
  }
};