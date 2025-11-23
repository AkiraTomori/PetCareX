module.exports.report = async (req, res) => {
  res.render("admin/pages/revenue", {
    pageTitle: "Quản lý doanh thu"
  })
}