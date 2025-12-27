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
    return [];
  }
};

module.exports.vetRevenue = async (req, res) => {
  try {
    const { dateFrom, dateTo } = req.query;
    
    const vetRevenueData = await revenueModel.getVetRevenueAtCurrentBranch(
      dateFrom || null,
      dateTo || null
    );
    
    const branches = await branchModel.findAllBranch();

    res.render("admin/pages/vet-revenue", {
      pageTitle: "Doanh thu bác sĩ",
      branches: branches,
      vetRevenueData: JSON.stringify(vetRevenueData)
    });
  } catch (error) {
    console.error("Lỗi:", error);
    res.status(500).send("Có lỗi xảy ra");
  }
};