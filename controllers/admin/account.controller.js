module.exports.login = async (req, res) => {
  res.render("admin/pages/register.pug", {
    pageTitle: "Login",
  });
};
