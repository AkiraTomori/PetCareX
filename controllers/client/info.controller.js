module.exports.renderEvent = async (req, res) => {
    res.render("client/pages/event", { pageTitle: "Sự kiện và khuyến mãi" });
}

module.exports.renderKnowledge = async (req, res) => {
    res.render("client/pages/knowledge", { pageTitle: "Kiến thức thú y" });
}

module.exports.renderExperience = async (req, res) => {
    res.render("client/pages/experience", { pageTitle: "Kinh nghiệm chăm sóc" });
}