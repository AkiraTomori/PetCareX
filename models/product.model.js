const sql = require("mssql");
const getDb = require("../config/database.config");

/**
 * Lấy tổng số sản phẩm
 * @returns {Promise<number>} Tổng số sản phẩm
 */
module.exports.getTotalProducts = async function() {
  try {
    const pool = await getDb();
    const result = await pool.request().execute('sp_GetTotalProducts');
    return result.recordset[0].total;
  } catch (error) {
    console.error("Error in getTotalProducts:", error);
    throw error;
  }
}

/**
 * Lấy sản phẩm có phân trang (Food, Medicine, Accessory)
 * @param {number} offset - Vị trí bắt đầu
 * @param {number} limit - Số lượng sản phẩm
 * @returns {Promise<Array>} Danh sách sản phẩm
 */
module.exports.getAllProducts = async function(offset = 0, limit = 10) {
  try {
    const pool = await getDb();
    const result = await pool.request()
      .input('offset', sql.Int, offset)
      .input('limit', sql.Int, limit)
      .execute('sp_GetAllProducts');

    // Flatten kết quả theo product_type
    const products = result.recordset.map(row => {
      const base = {
        product_id: row.product_id,
        product_name: row.product_name,
        product_price: row.product_price,
        product_type: row.product_type
      };

      if (row.product_type === 'food') {
        return {
          ...base,
          min_age: row.food_min_age,
          max_age: row.food_max_age,
          species: row.food_species,
          breed: row.food_breed,
          weight: row.food_weight,
          entry_date: row.food_entry_date,
          expiry_date: row.food_expiry_date
        };
      } else if (row.product_type === 'medicine') {
        return {
          ...base,
          min_age: row.medicine_min_age,
          max_age: row.medicine_max_age,
          species: row.medicine_species,
          breed: row.medicine_breed,
          origin: row.medicine_origin,
          entry_date: row.medicine_entry_date,
          expiry_date: row.medicine_expiry_date
        };
      } else if (row.product_type === 'accessory') {
        return {
          ...base,
          material: row.accessory_material,
          color: row.accessory_color,
          size: row.accessory_size
        };
      }
      return base;
    });

    return products;
  } catch (error) {
    console.error("Error in getAllProducts:", error);
    throw error;
  }
}

/**
 * Lấy chi tiết một sản phẩm theo ID
 * @param {number} productId - ID sản phẩm
 * @returns {Promise<Object|null>} Thông tin sản phẩm hoặc null nếu không tìm thấy
 */
module.exports.getProductById = async function(productId) {
  try {
    const pool = await getDb();
    const result = await pool.request()
      .input('product_id', sql.Int, productId)
      .execute('sp_GetProductById');

    if (result.recordset.length === 0) {
      return null;
    }

    const row = result.recordset[0];
    const base = {
      product_id: row.product_id,
      product_name: row.product_name,
      product_price: row.product_price,
      product_type: row.product_type
    };

    if (row.product_type === 'food') {
      return {
        ...base,
        min_age: row.food_min_age,
        max_age: row.food_max_age,
        species: row.food_species,
        breed: row.food_breed,
        weight: row.food_weight,
        entry_date: row.food_entry_date,
        expiry_date: row.food_expiry_date
      };
    } else if (row.product_type === 'medicine') {
      return {
        ...base,
        min_age: row.medicine_min_age,
        max_age: row.medicine_max_age,
        species: row.medicine_species,
        breed: row.medicine_breed,
        origin: row.medicine_origin,
        entry_date: row.medicine_entry_date,
        expiry_date: row.medicine_expiry_date
      };
    } else if (row.product_type === 'accessory') {
      return {
        ...base,
        material: row.accessory_material,
        color: row.accessory_color,
        size: row.accessory_size
      };
    }
    return base;
  } catch (error) {
    console.error("Error in getProductById:", error);
    throw error;
  }
}

/**
 * Lấy danh sách sản phẩm theo loại
 * @param {string} productType - Loại sản phẩm ('food', 'medicine', 'accessory')
 * @returns {Promise<Array>} Danh sách sản phẩm theo loại
 */
module.exports.getProductsByType = async function(productType) {
  try {
    const pool = await getDb();
    const result = await pool.request()
      .input('product_type', sql.NVarChar(10), productType)
      .execute('sp_GetProductsByType');

    const products = result.recordset.map(row => {
      const base = {
        product_id: row.product_id,
        product_name: row.product_name,
        product_price: row.product_price,
        product_type: row.product_type
      };

      if (row.product_type === 'food') {
        return {
          ...base,
          min_age: row.food_min_age,
          max_age: row.food_max_age,
          species: row.food_species,
          breed: row.food_breed,
          weight: row.food_weight,
          entry_date: row.food_entry_date,
          expiry_date: row.food_expiry_date
        };
      } else if (row.product_type === 'medicine') {
        return {
          ...base,
          min_age: row.medicine_min_age,
          max_age: row.medicine_max_age,
          species: row.medicine_species,
          breed: row.medicine_breed,
          origin: row.medicine_origin,
          entry_date: row.medicine_entry_date,
          expiry_date: row.medicine_expiry_date
        };
      } else if (row.product_type === 'accessory') {
        return {
          ...base,
          material: row.accessory_material,
          color: row.accessory_color,
          size: row.accessory_size
        };
      }
      return base;
    });

    return products;
  } catch (error) {
    console.error("Error in getProductsByType:", error);
    throw error;
  }
}

/**
 * Tạo sản phẩm mới (Food)
 */
module.exports.createFood = async function(productData) {
  try {
    const pool = await getDb();
    const result = await pool.request()
      .input('product_name', sql.NVarChar(50), productData.name)
      .input('product_price', sql.Decimal(15, 2), productData.price)
      .input('min_age', sql.Int, productData.min_age || null)
      .input('max_age', sql.Int, productData.max_age || null)
      .input('species', sql.NVarChar(10), productData.species || null)
      .input('breed', sql.NVarChar(10), productData.breed || null)
      .input('weight', sql.NVarChar(10), productData.weight || null)
      .input('entry_date', sql.Date, productData.entry_date || null)
      .input('expiry_date', sql.Date, productData.expiry_date || null)
      .execute('sp_InsertFood');

    return result.recordset[0].new_product_id;
  } catch (error) {
    console.error("Error in createFood:", error);
    throw error;
  }
}

/**
 * Tạo sản phẩm mới (Medicine)
 */
module.exports.createMedicine = async function(productData) {
  try {
    const pool = await getDb();
    const result = await pool.request()
      .input('product_name', sql.NVarChar(50), productData.name)
      .input('product_price', sql.Decimal(15, 2), productData.price)
      .input('min_age', sql.Int, productData.min_age || null)
      .input('max_age', sql.Int, productData.max_age || null)
      .input('species', sql.NVarChar(10), productData.species || null)
      .input('breed', sql.NVarChar(10), productData.breed || null)
      .input('origin', sql.NVarChar(20), productData.origin || null)
      .input('entry_date', sql.Date, productData.entry_date || null)
      .input('expiry_date', sql.Date, productData.expiry_date || null)
      .execute('sp_InsertMedicine');

    return result.recordset[0].new_product_id;
  } catch (error) {
    console.error("Error in createMedicine:", error);
    throw error;
  }
}

/**
 * Tạo sản phẩm mới (Accessory)
 */
module.exports.createAccessory = async function(productData) {
  try {
    const pool = await getDb();
    const result = await pool.request()
      .input('product_name', sql.NVarChar(50), productData.name)
      .input('product_price', sql.Decimal(15, 2), productData.price)
      .input('material', sql.NVarChar(20), productData.material || null)
      .input('color', sql.NVarChar(20), productData.color || null)
      .input('size', sql.VarChar(10), productData.size || null)
      .execute('sp_InsertAccessory');

    return result.recordset[0].new_product_id;
  } catch (error) {
    console.error("Error in createAccessory:", error);
    throw error;
  }
}

/**
 * Cập nhật sản phẩm (Food)
 */
module.exports.updateFood = async function(productId, productData) {
  try {
    const pool = await getDb();
    await pool.request()
      .input('product_id', sql.Int, productId)
      .input('product_name', sql.NVarChar(50), productData.name)
      .input('product_price', sql.Decimal(15, 2), productData.price)
      .input('min_age', sql.Int, productData.min_age || null)
      .input('max_age', sql.Int, productData.max_age || null)
      .input('species', sql.NVarChar(10), productData.species || null)
      .input('breed', sql.NVarChar(10), productData.breed || null)
      .input('weight', sql.NVarChar(10), productData.weight || null)
      .input('entry_date', sql.Date, productData.entry_date || null)
      .input('expiry_date', sql.Date, productData.expiry_date || null)
      .execute('sp_UpdateFood');

    return true;
  } catch (error) {
    console.error("Error in updateFood:", error);
    throw error;
  }
}

/**
 * Cập nhật sản phẩm (Medicine)
 */
module.exports.updateMedicine = async function(productId, productData) {
  try {
    const pool = await getDb();
    await pool.request()
      .input('product_id', sql.Int, productId)
      .input('product_name', sql.NVarChar(50), productData.name)
      .input('product_price', sql.Decimal(15, 2), productData.price)
      .input('min_age', sql.Int, productData.min_age || null)
      .input('max_age', sql.Int, productData.max_age || null)
      .input('species', sql.NVarChar(10), productData.species || null)
      .input('breed', sql.NVarChar(10), productData.breed || null)
      .input('origin', sql.NVarChar(20), productData.origin || null)
      .input('entry_date', sql.Date, productData.entry_date || null)
      .input('expiry_date', sql.Date, productData.expiry_date || null)
      .execute('sp_UpdateMedicine');

    return true;
  } catch (error) {
    console.error("Error in updateMedicine:", error);
    throw error;
  }
}

/**
 * Cập nhật sản phẩm (Accessory)
 */
module.exports.updateAccessory = async function(productId, productData) {
  try {
    const pool = await getDb();
    await pool.request()
      .input('product_id', sql.Int, productId)
      .input('product_name', sql.NVarChar(50), productData.name)
      .input('product_price', sql.Decimal(15, 2), productData.price)
      .input('material', sql.NVarChar(20), productData.material || null)
      .input('color', sql.NVarChar(20), productData.color || null)
      .input('size', sql.VarChar(10), productData.size || null)
      .execute('sp_UpdateAccessory');

    return true;
  } catch (error) {
    console.error("Error in updateAccessory:", error);
    throw error;
  }
}

/**
 * Xóa sản phẩm
 */
module.exports.deleteProduct = async function(productId) {
  try {
    const pool = await getDb();
    await pool.request()
      .input('product_id', sql.Int, productId)
      .execute('sp_DeleteProduct');

    return true;
  } catch (error) {
    console.error("Error in deleteProduct:", error);
    throw error;
  }
}

/**
 * Tìm kiếm sản phẩm theo tên và loại
 * @param {string} productType - Loại sản phẩm ('food', 'medicine', 'accessory')
 * @param {string} keyword - Từ khóa tìm kiếm
 * @returns {Promise<Array>} Danh sách sản phẩm tìm được
 */
module.exports.searchProductsByType = async function(productType, keyword) {
  try {
    const pool = await getDb();
    const result = await pool.request()
      .input('product_type', sql.NVarChar(10), productType)
      .input('keyword', sql.NVarChar(255), `%${keyword}%`)
      .execute('sp_SearchProductsByType');

    const products = result.recordset.map(row => {
      const base = {
        product_id: row.product_id,
        product_name: row.product_name,
        product_price: row.product_price,
        product_type: row.product_type
      };

      if (row.product_type === 'food') {
        return {
          ...base,
          min_age: row.food_min_age,
          max_age: row.food_max_age,
          species: row.food_species,
          breed: row.food_breed,
          weight: row.food_weight,
          entry_date: row.food_entry_date,
          expiry_date: row.food_expiry_date
        };
      } else if (row.product_type === 'medicine') {
        return {
          ...base,
          min_age: row.medicine_min_age,
          max_age: row.medicine_max_age,
          species: row.medicine_species,
          breed: row.medicine_breed,
          origin: row.medicine_origin,
          entry_date: row.medicine_entry_date,
          expiry_date: row.medicine_expiry_date
        };
      } else if (row.product_type === 'accessory') {
        return {
          ...base,
          material: row.accessory_material,
          color: row.accessory_color,
          size: row.accessory_size
        };
      }
      return base;
    });

    return products;
  } catch (error) {
    console.error("Error in searchProductsByType:", error);
    throw error;
  }
}

/**
 * Tìm kiếm tất cả sản phẩm (không giới hạn loại) với phân trang
 * @param {string} keyword - Từ khóa tìm kiếm (mã hoặc tên sản phẩm)
 * @param {number} offset - Vị trí bắt đầu
 * @param {number} limit - Số lượng sản phẩm
 * @returns {Promise<Array>} Danh sách sản phẩm tìm được
 */
module.exports.searchAllProducts = async function(keyword, offset = 0, limit = 10) {
  try {
    const pool = await getDb();
    const result = await pool.request()
      .input('keyword', sql.NVarChar(255), `%${keyword}%`)
      .input('offset', sql.Int, offset)
      .input('limit', sql.Int, limit)
      .execute('sp_SearchAllProducts');

    const products = result.recordset.map(row => {
      const base = {
        product_id: row.product_id,
        product_name: row.product_name,
        product_price: row.product_price,
        product_type: row.product_type
      };

      if (row.product_type === 'food') {
        return {
          ...base,
          min_age: row.food_min_age,
          max_age: row.food_max_age,
          species: row.food_species,
          breed: row.food_breed,
          weight: row.food_weight,
          entry_date: row.food_entry_date,
          expiry_date: row.food_expiry_date
        };
      } else if (row.product_type === 'medicine') {
        return {
          ...base,
          min_age: row.medicine_min_age,
          max_age: row.medicine_max_age,
          species: row.medicine_species,
          breed: row.medicine_breed,
          origin: row.medicine_origin,
          entry_date: row.medicine_entry_date,
          expiry_date: row.medicine_expiry_date
        };
      } else if (row.product_type === 'accessory') {
        return {
          ...base,
          material: row.accessory_material,
          color: row.accessory_color,
          size: row.accessory_size
        };
      }
      return base;
    });

    return products;
  } catch (error) {
    console.error("Error in searchAllProducts:", error);
    throw error;
  }
}

/**
 * Đếm số sản phẩm tìm được
 * @param {string} keyword - Từ khóa tìm kiếm
 * @returns {Promise<number>} Tổng số sản phẩm tìm được
 */
module.exports.countSearchProducts = async function(keyword) {
  try {
    const pool = await getDb();
    const result = await pool.request()
      .input('keyword', sql.NVarChar(255), `%${keyword}%`)
      .execute('sp_CountSearchProducts');
    return result.recordset[0].total;
  } catch (error) {
    console.error("Error in countSearchProducts:", error);
    throw error;
  }
}

/**
 * Lấy tồn kho sản phẩm theo chi nhánh
 * @param {number} productId - ID sản phẩm
 * @param {string} branchId - ID chi nhánh
 * @returns {Promise<Object|null>} Thông tin tồn kho hoặc null nếu không tìm thấy
 */
module.exports.getProductStockByBranch = async function(productId, branchId) {
  try {
    const pool = await getDb();
    const result = await pool.request()
      .input('product_id', sql.Int, productId)
      .input('branch_id', sql.VarChar(10), branchId)
      .execute('sp_GetProductStockByBranch');

    return result.recordset[0] || null;
  } catch (error) {
    console.error("Error in getProductStockByBranch:", error);
    throw error;
  }
}

/**
 * Lấy tồn kho của tất cả sản phẩm tại một chi nhánh
 * @param {string} branchId - ID chi nhánh
 * @returns {Promise<Array>} Danh sách tồn kho sản phẩm
 */
module.exports.getAllProductsStockByBranch = async function(branchId) {
  try {
    const pool = await getDb();
    const result = await pool.request()
      .input('branch_id', sql.VarChar(10), branchId)
      .execute('sp_GetAllProductsStockByBranch');

    // Tạo object map cho việc lookup nhanh
    const stockMap = {};
    result.recordset.forEach(row => {
      stockMap[row.product_id] = row.stock;
    });

    return stockMap;
  } catch (error) {
    console.error("Error in getAllProductsStockByBranch:", error);
    throw error;
  }
}
