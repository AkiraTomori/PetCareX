const productModel = require("../../models/product.model");

module.exports.productList = async (req, res) => {
    res.render("admin/pages/manage-product-list.pug", {
        pageTitle: "Quản lý sản phẩm",
    });
}

module.exports.foodList = async (req, res) => {
    try {
        const keyword = req.query.keyword || '';
        let foods;
        
        if (keyword) {
            foods = await productModel.searchProductsByType('food', keyword);
        } else {
            foods = await productModel.getProductsByType('food');
        }
        
        res.render("admin/pages/manage-product-food-list.pug", {
            pageTitle: "Danh sách sản phẩm - Thức ăn",
            foods: foods,
            keyword: keyword
        });
    } catch (error) {
        console.error("Error in foodList:", error);
        res.status(500).send("Lỗi khi tải danh sách thức ăn");
    }
}

module.exports.medicineList = async (req, res) => {
    try {
        const keyword = req.query.keyword || '';
        let medicines;
        
        if (keyword) {
            medicines = await productModel.searchProductsByType('medicine', keyword);
        } else {
            medicines = await productModel.getProductsByType('medicine');
        }
        
        res.render("admin/pages/manage-product-medicine-list.pug", {
            pageTitle: "Danh sách sản phẩm - Thuốc",
            medicines: medicines,
            keyword: keyword
        });
    } catch (error) {
        console.error("Error in medicineList:", error);
        res.status(500).send("Lỗi khi tải danh sách thuốc");
    }
}

module.exports.accessoryList = async (req, res) => {
    try {
        const keyword = req.query.keyword || '';
        let accessories;
        
        if (keyword) {
            accessories = await productModel.searchProductsByType('accessory', keyword);
        } else {
            accessories = await productModel.getProductsByType('accessory');
        }
        
        res.render("admin/pages/manage-product-accessory-list.pug", {
            pageTitle: "Danh sách sản phẩm - Phụ kiện",
            accessories: accessories,
            keyword: keyword
        });
    } catch (error) {
        console.error("Error in accessoryList:", error);
        res.status(500).send("Lỗi khi tải danh sách phụ kiện");
    }
}

// CREATE FOOD
module.exports.createFood = async (req, res) => {
    res.render("admin/pages/manage-product-create-food.pug", {
        pageTitle: "Tạo sản phẩm - Thức ăn",
    });
}

module.exports.createFoodPost = async (req, res) => {
    try {
        const productData = {
            name: req.body.product_name,
            price: parseFloat(req.body.product_price),
            min_age: req.body.min_age ? parseInt(req.body.min_age) : null,
            max_age: req.body.max_age ? parseInt(req.body.max_age) : null,
            species: req.body.species,
            breed: req.body.breed,
            weight: req.body.weight,
            entry_date: req.body.entry_date || null,
            expiry_date: req.body.expiry_date || null
        };

        await productModel.createFood(productData);
        res.redirect(`/${req.app.locals.pathAdmin}/manage/product/food/list`);
    } catch (error) {
        console.error("Error in createFoodPost:", error);
        res.status(500).send("Ớỗi khi tạo thức ăn");
    }
}

// CREATE MEDICINE
module.exports.createMedicine = async (req, res) => {
    res.render("admin/pages/manage-product-create-medicine.pug", {
        pageTitle: "Tạo sản phẩm - Thuốc",
    });
}

module.exports.createMedicinePost = async (req, res) => {
    try {
        const productData = {
            name: req.body.product_name,
            price: parseFloat(req.body.product_price),
            min_age: req.body.min_age ? parseInt(req.body.min_age) : null,
            max_age: req.body.max_age ? parseInt(req.body.max_age) : null,
            species: req.body.species,
            breed: req.body.breed,
            origin: req.body.origin,
            entry_date: req.body.entry_date || null,
            expiry_date: req.body.expiry_date || null
        };

        await productModel.createMedicine(productData);
        res.redirect(`/${req.app.locals.pathAdmin}/manage/product/medicine/list`);
    } catch (error) {
        console.error("Error in createMedicinePost:", error);
        res.status(500).send("Lỗi khi tạo thuốc");
    }
}

// CREATE ACCESSORY
module.exports.createAccessory = async (req, res) => {
    res.render("admin/pages/manage-product-create-accessory.pug", {
        pageTitle: "Tạo sản phẩm - Phụ kiện",
    });
}

module.exports.createAccessoryPost = async (req, res) => {
    try {
        const productData = {
            name: req.body.product_name,
            price: parseFloat(req.body.product_price),
            material: req.body.material,
            color: req.body.color,
            size: req.body.size
        };

        await productModel.createAccessory(productData);
        res.redirect(`/${req.app.locals.pathAdmin}/manage/product/accessory/list`);
    } catch (error) {
        console.error("Error in createAccessoryPost:", error);
        res.status(500).send("Lỗi khi tạo phụ kiện");
    }
}

// EDIT FOOD
module.exports.editFood = async (req, res) => {
    try {
        const productId = parseInt(req.params.id);
        const product = await productModel.getProductById(productId);

        if (!product || product.product_type !== 'food') {
            return res.status(404).send("Không tìm thấy sản phẩm");
        }

        res.render("admin/pages/manage-product-edit-food.pug", {
            pageTitle: "Chỉnh sửa thức ăn",
            product: product
        });
    } catch (error) {
        console.error("Error in editFood:", error);
        res.status(500).send("Lỗi khi tải trang chỉnh sửa");
    }
}

module.exports.editFoodPost = async (req, res) => {
    try {
        const productId = parseInt(req.params.id);
        const productData = {
            name: req.body.product_name,
            price: parseFloat(req.body.product_price),
            min_age: req.body.min_age ? parseInt(req.body.min_age) : null,
            max_age: req.body.max_age ? parseInt(req.body.max_age) : null,
            species: req.body.species,
            breed: req.body.breed,
            weight: req.body.weight,
            entry_date: req.body.entry_date || null,
            expiry_date: req.body.expiry_date || null
        };

        await productModel.updateFood(productId, productData);
        res.redirect(`/${req.app.locals.pathAdmin}/manage/product/food/list`);
    } catch (error) {
        console.error("Error in editFoodPost:", error);
        res.status(500).send("Lỗi khi cập nhật thức ăn");
    }
}

// EDIT MEDICINE
module.exports.editMedicine = async (req, res) => {
    try {
        const productId = parseInt(req.params.id);
        const product = await productModel.getProductById(productId);

        if (!product || product.product_type !== 'medicine') {
            return res.status(404).send("Không tìm thấy sản phẩm");
        }

        res.render("admin/pages/manage-product-edit-medicine.pug", {
            pageTitle: "Chỉnh sửa thuốc",
            product: product
        });
    } catch (error) {
        console.error("Error in editMedicine:", error);
        res.status(500).send("Lỗi khi tải trang chỉnh sửa");
    }
}

module.exports.editMedicinePost = async (req, res) => {
    try {
        const productId = parseInt(req.params.id);
        const productData = {
            name: req.body.product_name,
            price: parseFloat(req.body.product_price),
            min_age: req.body.min_age ? parseInt(req.body.min_age) : null,
            max_age: req.body.max_age ? parseInt(req.body.max_age) : null,
            species: req.body.species,
            breed: req.body.breed,
            origin: req.body.origin,
            entry_date: req.body.entry_date || null,
            expiry_date: req.body.expiry_date || null
        };

        await productModel.updateMedicine(productId, productData);
        res.redirect(`/${req.app.locals.pathAdmin}/manage/product/medicine/list`);
    } catch (error) {
        console.error("Error in editMedicinePost:", error);
        // res.status(500).send("Lỗi khi cập nhật thuốc");
    }
}

// EDIT ACCESSORY
module.exports.editAccessory = async (req, res) => {
    try {
        const productId = parseInt(req.params.id);
        const product = await productModel.getProductById(productId);

        if (!product || product.product_type !== 'accessory') {
            return res.status(404).send("Không tìm thấy sản phẩm");
        }

        res.render("admin/pages/manage-product-edit-accessory.pug", {
            pageTitle: "Chỉnh sửa phụ kiện",
            product: product
        });
    } catch (error) {
        console.error("Error in editAccessory:", error);
        res.status(500).send("Lỗi khi tải trang chỉnh sửa");
    }
}

module.exports.editAccessoryPost = async (req, res) => {
    try {
        const productId = parseInt(req.params.id);
        const productData = {
            name: req.body.product_name,
            price: parseFloat(req.body.product_price),
            material: req.body.material,
            color: req.body.color,
            size: req.body.size
        };

        await productModel.updateAccessory(productId, productData);
        res.redirect(`/${req.app.locals.pathAdmin}/manage/product/accessory/list`);
    } catch (error) {
        console.error("Error in editAccessoryPost:", error);
        res.status(500).send("Lỗi khi cập nhật phụ kiện");
    }
}

// DELETE
module.exports.deleteProduct = async (req, res) => {
    try {
        const productId = parseInt(req.params.id);
        await productModel.deleteProduct(productId);
        res.json({ success: true, message: "Xóa sản phẩm thành công" });
    } catch (error) {
        console.error("Error in deleteProduct:", error);
        res.status(500).json({ success: false, message: "Lỗi khi xóa sản phẩm" });
    }
}
