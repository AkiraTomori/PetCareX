const customerModel = require("../../models/customer.model");

module.exports.renderCustomer = async (req, res) => {
    const customers = await customerModel.findAllCustomers();

    res.render('admin/pages/customer-list.pug', {
        pageTitle: "Danh sách tài khoản khách hàng",
        customers: customers
    })
}

module.exports.handleDelete = async (req, res) => {
    try {
        const customerID = req.params.id;
        const id = parseInt(customerID);

        const customer = await customerModel.findCustomerWithID(id);
        if (!customer) {
            return res.json({
                code: "error",
                message: "Không tìm thấy khách hàng cần xóa.",
            });
        }
        const accountID = customer.account_id;

        // Xóa MembershipHistory
        await customerModel.deleteMembershipHistory(accountID);

        // Xóa CustomerAccount (trước khi xóa Customer)
        await customerModel.deleteCustomerAccount(accountID);

        // Xóa Customer
        await customerModel.deleteCustomer(id);

        res.json({
            code: "success",
            message: "Xóa khách hàng thành công!",
        });
    } catch (error) {
        console.error("Lỗi khi xóa khách hàng:", error);
        res.json({
            code: "error",
            message: "Đã xảy ra lỗi hệ thống khi xóa khách hàng.",
        });
    }
};