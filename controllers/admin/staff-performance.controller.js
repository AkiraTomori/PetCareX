const staffModel = require("../../models/staff.model");
const branchModel = require("../../models/branch.model");

module.exports.report = async (req, res) => {
  try {
    // Lấy danh sách tất cả chi nhánh trước khi render
    const allBranches = await branchModel.findAllBranch();
    
    res.render("admin/pages/staff-performance", {
      pageTitle: "Báo Cáo Hiệu Suất Nhân Viên",
      allBranches: allBranches,
    });
  } catch (error) {
    console.error("Lỗi Render Staff Performance:", error);
    res.redirect("/admin/dashboard");
  }
};

module.exports.getBranches = async (req, res) => {
  try {
    const branches = await branchModel.findAllBranch();
    res.json({
      code: "success",
      data: branches,
    });
  } catch (error) {
    console.error("Lỗi lấy danh sách chi nhánh:", error);
    res.json({
      code: "error",
      message: "Lỗi khi tải danh sách chi nhánh.",
    });
  }
};

module.exports.getStatisticsAPI = async (req, res) => {
  try {
    let { scope, branch_id, year, period, period_option } = req.query;

    const currentYear = new Date().getFullYear();
    const selectedYear = parseInt(year) || currentYear;
    const selectedScope = scope || "company";
    const selectedBranchId = branch_id || null;
    const selectedPeriod = period || "all";
    const selectedPeriodValue = period_option ? parseInt(period_option) : null;

    const data = await staffModel.getStaffPerformanceStatistics(
      selectedScope,
      selectedBranchId,
      selectedYear,
      selectedPeriod,
      selectedPeriodValue
    );

    res.json({
      code: "success",
      data: data,
    });
  } catch (error) {
    console.error("Lỗi API Staff Performance:", error);
    res.json({
      code: "error",
      message: "Lỗi hệ thống khi tải dữ liệu báo cáo.",
    });
  }
};  