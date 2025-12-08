const sql = require("mssql");
const getDb = require("../config/database.config");

/**
 * Lấy tổng số sản phẩm
 * @returns {Promise<number>} Tổng số sản phẩm
 */
module.exports.getTotalProducts = async function() {
  try {
    const pool = await getDb();
    const result = await pool.request().query(`
      SELECT COUNT(*) as total FROM Product
    `);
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
    const result = await pool.request().query(`
      SELECT 
        p.product_id,
        p.product_name,
        p.product_price,
        p.product_type,
        -- Food fields
        f.min_age AS food_min_age,
        f.max_age AS food_max_age,
        f.species AS food_species,
        f.breed AS food_breed,
        f.weight AS food_weight,
        f.entry_date AS food_entry_date,
        f.expiry_date AS food_expiry_date,
        -- Medicine fields
        m.min_age AS medicine_min_age,
        m.max_age AS medicine_max_age,
        m.species AS medicine_species,
        m.breed AS medicine_breed,
        m.origin AS medicine_origin,
        m.entry_date AS medicine_entry_date,
        m.expiry_date AS medicine_expiry_date,
        -- Accessory fields
        a.material AS accessory_material,
        a.color AS accessory_color,
        a.size AS accessory_size
      FROM Product p
      LEFT JOIN Food f ON p.product_id = f.product_id
      LEFT JOIN Medicine m ON p.product_id = m.product_id
      LEFT JOIN Accessory a ON p.product_id = a.product_id
      ORDER BY p.product_id
      OFFSET ${offset} ROWS
      FETCH NEXT ${limit} ROWS ONLY
    `);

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
      .input('productId', sql.Int, productId)
      .query(`
        SELECT 
          p.product_id,
          p.product_name,
          p.product_price,
          p.product_type,
          -- Food fields
          f.min_age AS food_min_age,
          f.max_age AS food_max_age,
          f.species AS food_species,
          f.breed AS food_breed,
          f.weight AS food_weight,
          f.entry_date AS food_entry_date,
          f.expiry_date AS food_expiry_date,
          -- Medicine fields
          m.min_age AS medicine_min_age,
          m.max_age AS medicine_max_age,
          m.species AS medicine_species,
          m.breed AS medicine_breed,
          m.origin AS medicine_origin,
          m.entry_date AS medicine_entry_date,
          m.expiry_date AS medicine_expiry_date,
          -- Accessory fields
          a.material AS accessory_material,
          a.color AS accessory_color,
          a.size AS accessory_size
        FROM Product p
        LEFT JOIN Food f ON p.product_id = f.product_id
        LEFT JOIN Medicine m ON p.product_id = m.product_id
        LEFT JOIN Accessory a ON p.product_id = a.product_id
        WHERE p.product_id = @productId
      `);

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
      .input('productType', sql.NVarChar(10), productType)
      .query(`
        SELECT 
          p.product_id,
          p.product_name,
          p.product_price,
          p.product_type,
          -- Food fields
          f.min_age AS food_min_age,
          f.max_age AS food_max_age,
          f.species AS food_species,
          f.breed AS food_breed,
          f.weight AS food_weight,
          f.entry_date AS food_entry_date,
          f.expiry_date AS food_expiry_date,
          -- Medicine fields
          m.min_age AS medicine_min_age,
          m.max_age AS medicine_max_age,
          m.species AS medicine_species,
          m.breed AS medicine_breed,
          m.origin AS medicine_origin,
          m.entry_date AS medicine_entry_date,
          m.expiry_date AS medicine_expiry_date,
          -- Accessory fields
          a.material AS accessory_material,
          a.color AS accessory_color,
          a.size AS accessory_size
        FROM Product p
        LEFT JOIN Food f ON p.product_id = f.product_id
        LEFT JOIN Medicine m ON p.product_id = m.product_id
        LEFT JOIN Accessory a ON p.product_id = a.product_id
        WHERE p.product_type = @productType
        ORDER BY p.product_id
      `);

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
    const transaction = new sql.Transaction(pool);
    await transaction.begin();

    try {
      // Insert vào bảng Product
      const productResult = await transaction.request()
        .input('product_name', sql.NVarChar(50), productData.name)
        .input('product_price', sql.Decimal(15, 2), productData.price)
        .input('product_type', sql.NVarChar(10), 'food')
        .query(`
          INSERT INTO Product (product_name, product_price, product_type)
          OUTPUT INSERTED.product_id
          VALUES (@product_name, @product_price, @product_type)
        `);

      const productId = productResult.recordset[0].product_id;

      // Insert vào bảng Food
      await transaction.request()
        .input('product_id', sql.Int, productId)
        .input('min_age', sql.Int, productData.min_age || null)
        .input('max_age', sql.Int, productData.max_age || null)
        .input('species', sql.NVarChar(10), productData.species || null)
        .input('breed', sql.NVarChar(10), productData.breed || null)
        .input('weight', sql.NVarChar(10), productData.weight || null)
        .input('entry_date', sql.Date, productData.entry_date || null)
        .input('expiry_date', sql.Date, productData.expiry_date || null)
        .query(`
          INSERT INTO Food (product_id, min_age, max_age, species, breed, weight, entry_date, expiry_date)
          VALUES (@product_id, @min_age, @max_age, @species, @breed, @weight, @entry_date, @expiry_date)
        `);

      await transaction.commit();
      return productId;
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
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
    const transaction = new sql.Transaction(pool);
    await transaction.begin();

    try {
      const productResult = await transaction.request()
        .input('product_name', sql.NVarChar(50), productData.name)
        .input('product_price', sql.Decimal(15, 2), productData.price)
        .input('product_type', sql.NVarChar(10), 'medicine')
        .query(`
          INSERT INTO Product (product_name, product_price, product_type)
          OUTPUT INSERTED.product_id
          VALUES (@product_name, @product_price, @product_type)
        `);

      const productId = productResult.recordset[0].product_id;

      await transaction.request()
        .input('product_id', sql.Int, productId)
        .input('min_age', sql.Int, productData.min_age || null)
        .input('max_age', sql.Int, productData.max_age || null)
        .input('species', sql.NVarChar(10), productData.species || null)
        .input('breed', sql.NVarChar(10), productData.breed || null)
        .input('origin', sql.NVarChar(20), productData.origin || null)
        .input('entry_date', sql.Date, productData.entry_date || null)
        .input('expiry_date', sql.Date, productData.expiry_date || null)
        .query(`
          INSERT INTO Medicine (product_id, min_age, max_age, species, breed, origin, entry_date, expiry_date)
          VALUES (@product_id, @min_age, @max_age, @species, @breed, @origin, @entry_date, @expiry_date)
        `);

      await transaction.commit();
      return productId;
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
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
    const transaction = new sql.Transaction(pool);
    await transaction.begin();

    try {
      const productResult = await transaction.request()
        .input('product_name', sql.NVarChar(50), productData.name)
        .input('product_price', sql.Decimal(15, 2), productData.price)
        .input('product_type', sql.NVarChar(10), 'accessory')
        .query(`
          INSERT INTO Product (product_name, product_price, product_type)
          OUTPUT INSERTED.product_id
          VALUES (@product_name, @product_price, @product_type)
        `);

      const productId = productResult.recordset[0].product_id;

      await transaction.request()
        .input('product_id', sql.Int, productId)
        .input('material', sql.NVarChar(20), productData.material || null)
        .input('color', sql.NVarChar(20), productData.color || null)
        .input('size', sql.VarChar(10), productData.size || null)
        .query(`
          INSERT INTO Accessory (product_id, material, color, size)
          VALUES (@product_id, @material, @color, @size)
        `);

      await transaction.commit();
      return productId;
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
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
    const transaction = new sql.Transaction(pool);
    await transaction.begin();

    try {
      await transaction.request()
        .input('product_id', sql.Int, productId)
        .input('product_name', sql.NVarChar(50), productData.name)
        .input('product_price', sql.Decimal(15, 2), productData.price)
        .query(`
          UPDATE Product
          SET product_name = @product_name, product_price = @product_price
          WHERE product_id = @product_id
        `);

      await transaction.request()
        .input('product_id', sql.Int, productId)
        .input('min_age', sql.Int, productData.min_age || null)
        .input('max_age', sql.Int, productData.max_age || null)
        .input('species', sql.NVarChar(10), productData.species || null)
        .input('breed', sql.NVarChar(10), productData.breed || null)
        .input('weight', sql.NVarChar(10), productData.weight || null)
        .input('entry_date', sql.Date, productData.entry_date || null)
        .input('expiry_date', sql.Date, productData.expiry_date || null)
        .query(`
          UPDATE Food
          SET min_age = @min_age, max_age = @max_age, species = @species,
              breed = @breed, weight = @weight, entry_date = @entry_date, expiry_date = @expiry_date
          WHERE product_id = @product_id
        `);

      await transaction.commit();
      return true;
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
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
    const transaction = new sql.Transaction(pool);
    await transaction.begin();

    try {
      await transaction.request()
        .input('product_id', sql.Int, productId)
        .input('product_name', sql.NVarChar(50), productData.name)
        .input('product_price', sql.Decimal(15, 2), productData.price)
        .query(`
          UPDATE Product
          SET product_name = @product_name, product_price = @product_price
          WHERE product_id = @product_id
        `);

      await transaction.request()
        .input('product_id', sql.Int, productId)
        .input('min_age', sql.Int, productData.min_age || null)
        .input('max_age', sql.Int, productData.max_age || null)
        .input('species', sql.NVarChar(10), productData.species || null)
        .input('breed', sql.NVarChar(10), productData.breed || null)
        .input('origin', sql.NVarChar(20), productData.origin || null)
        .input('entry_date', sql.Date, productData.entry_date || null)
        .input('expiry_date', sql.Date, productData.expiry_date || null)
        .query(`
          UPDATE Medicine
          SET min_age = @min_age, max_age = @max_age, species = @species,
              breed = @breed, origin = @origin, entry_date = @entry_date, expiry_date = @expiry_date
          WHERE product_id = @product_id
        `);

      await transaction.commit();
      return true;
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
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
    const transaction = new sql.Transaction(pool);
    await transaction.begin();

    try {
      await transaction.request()
        .input('product_id', sql.Int, productId)
        .input('product_name', sql.NVarChar(50), productData.name)
        .input('product_price', sql.Decimal(15, 2), productData.price)
        .query(`
          UPDATE Product
          SET product_name = @product_name, product_price = @product_price
          WHERE product_id = @product_id
        `);

      await transaction.request()
        .input('product_id', sql.Int, productId)
        .input('material', sql.NVarChar(20), productData.material || null)
        .input('color', sql.NVarChar(20), productData.color || null)
        .input('size', sql.VarChar(10), productData.size || null)
        .query(`
          UPDATE Accessory
          SET material = @material, color = @color, size = @size
          WHERE product_id = @product_id
        `);

      await transaction.commit();
      return true;
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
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
    const transaction = new sql.Transaction(pool);
    await transaction.begin();

    try {
      // Xóa từ bảng con trước (Food/Medicine/Accessory sẽ tự động xóa do CASCADE)
      // hoặc xóa thủ công
      await transaction.request()
        .input('product_id', sql.Int, productId)
        .query(`DELETE FROM Food WHERE product_id = @product_id`);
      
      await transaction.request()
        .input('product_id', sql.Int, productId)
        .query(`DELETE FROM Medicine WHERE product_id = @product_id`);
      
      await transaction.request()
        .input('product_id', sql.Int, productId)
        .query(`DELETE FROM Accessory WHERE product_id = @product_id`);

      // Xóa từ bảng Product
      await transaction.request()
        .input('product_id', sql.Int, productId)
        .query(`DELETE FROM Product WHERE product_id = @product_id`);

      await transaction.commit();
      return true;
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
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
      .input('productType', sql.NVarChar(10), productType)
      .input('keyword', sql.NVarChar(255), `%${keyword}%`)
      .query(`
        SELECT 
          p.product_id,
          p.product_name,
          p.product_price,
          p.product_type,
          -- Food fields
          f.min_age AS food_min_age,
          f.max_age AS food_max_age,
          f.species AS food_species,
          f.breed AS food_breed,
          f.weight AS food_weight,
          f.entry_date AS food_entry_date,
          f.expiry_date AS food_expiry_date,
          -- Medicine fields
          m.min_age AS medicine_min_age,
          m.max_age AS medicine_max_age,
          m.species AS medicine_species,
          m.breed AS medicine_breed,
          m.origin AS medicine_origin,
          m.entry_date AS medicine_entry_date,
          m.expiry_date AS medicine_expiry_date,
          -- Accessory fields
          a.material AS accessory_material,
          a.color AS accessory_color,
          a.size AS accessory_size
        FROM Product p
        LEFT JOIN Food f ON p.product_id = f.product_id
        LEFT JOIN Medicine m ON p.product_id = m.product_id
        LEFT JOIN Accessory a ON p.product_id = a.product_id
        WHERE p.product_type = @productType 
        AND p.product_name LIKE @keyword
        ORDER BY p.product_id
      `);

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

