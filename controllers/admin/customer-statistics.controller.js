const customerModel = require('../../models/customer.model');
const branchModel = require('../../models/branch.model');

module.exports.statistics = async (req, res) => {
  try {
    // Lấy tham số từ query string
    const branch_id = req.query.branch_id || null;
    const days_inactive = req.query.days_inactive ? parseInt(req.query.days_inactive) : 90;

    // Lấy dữ liệu thống kê khách hàng và danh sách chi nhánh
    const [customerStatisticsData, allBranches] = await Promise.all([
      customerModel.getCustomerStatistics(branch_id, days_inactive),
      branchModel.findAllBranch()
    ]);

    res.render('admin/pages/customer-statistics', {
      pageTitle: 'Thống kê khách hàng',
      customerStatistics: customerStatisticsData,
      allBranches: allBranches,
      selectedBranchId: branch_id,
      daysInactive: days_inactive
    });
  } catch (error) {
    console.error('Lỗi khi lấy dữ liệu thống kê khách hàng:', error);
    res.status(500).send('Lỗi khi tải thống kê khách hàng');
  }
};