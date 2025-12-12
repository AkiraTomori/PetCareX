const customerModel = require('../../models/customer.model');
const branchModel = require('../../models/branch.model');

module.exports.statistics = async (req, res) => {
  try {
    // Lấy danh sách tất cả chi nhánh trước khi render
    const allBranches = await branchModel.findAllBranch();
    
    res.render('admin/pages/customer-statistics', {
      pageTitle: 'Thống Kê Khách Hàng',
      allBranches: allBranches,
    });
  } catch (error) {
    console.error('Lỗi Render Customer Statistics:', error);
    res.redirect('/admin/dashboard');
  }
};

module.exports.getStatisticsAPI = async (req, res) => {
  try {
    let { scope, branch_id, days_inactive } = req.query;

    const selectedScope = scope || "company";
    const selectedBranchId = (branch_id && branch_id.trim() !== '') ? branch_id : null;
    const selectedDaysInactive = days_inactive ? parseInt(days_inactive) : 90;


    const data = await customerModel.getCustomerStatistics(
      selectedScope === "branch" ? selectedBranchId : null,
      selectedDaysInactive
    );


    res.json({
      code: "success",
      data: {
        statistics: data,
      },
    });
  } catch (error) {
    console.error('Lỗi API Customer Statistics:', error);
    console.error('Error stack:', error.stack);
    res.json({
      code: "error",
      message: "Lỗi hệ thống khi tải dữ liệu báo cáo.",
      error: error.message
    });
  }
};