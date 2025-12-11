const staffModel = require("../../models/staff.model");
const branchModel = require("../../models/branch.model");

module.exports.report = async (req, res) => {
  try {
    // Lấy tham số từ query string
    const startDate = req.query.startDate || null;
    const endDate = req.query.endDate || null;
    const staffId = req.query.staffId ? parseInt(req.query.staffId) : null;
    const branch_id = req.query.branch_id || null;

    // Lấy dữ liệu hiệu suất nhân viên
    const staffPerformanceData = await staffModel.reportStaffPerformance(startDate, endDate, staffId, branch_id);

    // Lấy danh sách tất cả nhân viên và chi nhánh để hiển thị trong dropdown
    const [allStaff, allBranches] = await Promise.all([
      staffModel.getAllStaff(),
      branchModel.findAllBranch()
    ]);

    // Tính tổng các chỉ số
    const totalStaff = staffPerformanceData.length;
    const totalInvoices = staffPerformanceData.reduce((sum, s) => sum + (s.total_invoices || 0), 0);
    const totalExams = staffPerformanceData.reduce((sum, s) => sum + (s.total_exams || 0), 0);
    const totalInoculations = staffPerformanceData.reduce((sum, s) => sum + (s.total_inoculations || 0), 0);

    // Sắp xếp để lấy top 5 (dựa trên tổng công việc và điểm đánh giá)
    const topStaff = [...staffPerformanceData]
      .sort((a, b) => {
        const scoreA = (a.total_invoices || 0) + (a.total_exams || 0) + (a.total_inoculations || 0) + (a.avg_score || 0) * 10;
        const scoreB = (b.total_invoices || 0) + (b.total_exams || 0) + (b.total_inoculations || 0) + (b.avg_score || 0) * 10;
        return scoreB - scoreA;
      })
      .slice(0, 5);

    res.render("admin/pages/staff-performance", {
      pageTitle: "Báo cáo hiệu suất nhân viên",
      staffPerformance: staffPerformanceData,
      allStaff: allStaff,
      allBranches: allBranches,
      topStaff: topStaff,
      totalStaff: totalStaff,
      totalInvoices: totalInvoices,
      totalExams: totalExams,
      totalInoculations: totalInoculations,
      startDate: startDate || '',
      endDate: endDate || '',
      selectedStaffId: staffId,
      selectedBranchId: branch_id
    });
  } catch (error) {
    console.error("Lỗi khi lấy dữ liệu hiệu suất nhân viên:", error);
    res.status(500).send("Lỗi khi tải báo cáo hiệu suất");
  }
};  