USE PetCareX
GO

-- =============================================
-- Product Stored Procedures (FIXED VERSION)
-- =============================================

-- 1. Lấy tổng số sản phẩm
IF OBJECT_ID('sp_GetTotalProducts', 'P') IS NOT NULL DROP PROCEDURE sp_GetTotalProducts
GO
CREATE PROCEDURE sp_GetTotalProducts
AS
BEGIN
    SET NOCOUNT ON;
    SELECT COUNT(*) as total FROM Product;
END;
GO

-- 2. Lấy tất cả sản phẩm với phân trang
IF OBJECT_ID('sp_GetAllProducts', 'P') IS NOT NULL DROP PROCEDURE sp_GetAllProducts
GO
CREATE PROCEDURE sp_GetAllProducts
    @offset INT,
    @limit INT
AS
BEGIN
    SET NOCOUNT ON;
    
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
    OFFSET @offset ROWS
    FETCH NEXT @limit ROWS ONLY;
END;
GO

-- 3. Lấy sản phẩm theo ID
IF OBJECT_ID('sp_GetProductById', 'P') IS NOT NULL DROP PROCEDURE sp_GetProductById
GO
CREATE PROCEDURE sp_GetProductById
    @product_id INT
AS
BEGIN
    SET NOCOUNT ON;
    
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
    WHERE p.product_id = @product_id;
END;
GO

-- 4. Lấy sản phẩm theo loại
IF OBJECT_ID('sp_GetProductsByType', 'P') IS NOT NULL DROP PROCEDURE sp_GetProductsByType
GO
CREATE PROCEDURE sp_GetProductsByType
    @product_type NVARCHAR(10)
AS
BEGIN
    SET NOCOUNT ON;
    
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
    WHERE p.product_type = @product_type 
    ORDER BY p.product_id;
END;
GO

-- 5. Tìm kiếm sản phẩm theo tên và loại
IF OBJECT_ID('sp_SearchProductsByType', 'P') IS NOT NULL DROP PROCEDURE sp_SearchProductsByType
GO
CREATE PROCEDURE sp_SearchProductsByType
    @product_type NVARCHAR(10),
    @keyword NVARCHAR(255)
AS
BEGIN
    SET NOCOUNT ON;
    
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
    WHERE p.product_type = @product_type 
    AND p.product_name LIKE @keyword
    ORDER BY p.product_id;
END;
GO

-- 5b. Tìm kiếm tất cả sản phẩm với phân trang (cho client)
IF OBJECT_ID('sp_SearchAllProducts', 'P') IS NOT NULL DROP PROCEDURE sp_SearchAllProducts
GO
CREATE PROCEDURE sp_SearchAllProducts
    @keyword NVARCHAR(255),
    @offset INT,
    @limit INT
AS
BEGIN
    SET NOCOUNT ON;
    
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
    WHERE p.product_name LIKE @keyword
       OR CAST(p.product_id AS NVARCHAR) LIKE @keyword
    ORDER BY p.product_id
    OFFSET @offset ROWS
    FETCH NEXT @limit ROWS ONLY;
END;
GO

-- 5c. Đếm số sản phẩm tìm được
IF OBJECT_ID('sp_CountSearchProducts', 'P') IS NOT NULL DROP PROCEDURE sp_CountSearchProducts
GO
CREATE PROCEDURE sp_CountSearchProducts
    @keyword NVARCHAR(255)
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT COUNT(*) as total 
    FROM Product p
    WHERE p.product_name LIKE @keyword
       OR CAST(p.product_id AS NVARCHAR) LIKE @keyword;
END;
GO

-- 6. Tạo Food
IF OBJECT_ID('sp_InsertFood', 'P') IS NOT NULL DROP PROCEDURE sp_InsertFood
GO
CREATE PROCEDURE sp_InsertFood
    @product_name NVARCHAR(50),
    @product_price DECIMAL(15, 2),
    @min_age INT = NULL,
    @max_age INT = NULL,
    @species NVARCHAR(10) = NULL,
    @breed NVARCHAR(10) = NULL,
    @weight NVARCHAR(10) = NULL,
    @entry_date DATE = NULL,
    @expiry_date DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @product_id INT;
    
    BEGIN TRY
        BEGIN TRANSACTION;
        
        -- Insert vào bảng Product
        INSERT INTO Product (product_name, product_price, product_type)
        VALUES (@product_name, @product_price, 'food');
        
        SET @product_id = SCOPE_IDENTITY();
        
        -- Insert vào bảng Food
        INSERT INTO Food (product_id, min_age, max_age, species, breed, weight, entry_date, expiry_date)
        VALUES (@product_id, @min_age, @max_age, @species, @breed, @weight, @entry_date, @expiry_date);
        
        COMMIT TRANSACTION;
        
        -- Trả về product_id vừa tạo
        SELECT @product_id AS new_product_id;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE();
        RAISERROR (@ErrorMessage, 16, 1);
    END CATCH
END;
GO

-- 7. Tạo Medicine
IF OBJECT_ID('sp_InsertMedicine', 'P') IS NOT NULL DROP PROCEDURE sp_InsertMedicine
GO
CREATE PROCEDURE sp_InsertMedicine
    @product_name NVARCHAR(50),
    @product_price DECIMAL(15, 2),
    @min_age INT = NULL,
    @max_age INT = NULL,
    @species NVARCHAR(10) = NULL,
    @breed NVARCHAR(10) = NULL,
    @origin NVARCHAR(20) = NULL,
    @entry_date DATE = NULL,
    @expiry_date DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @product_id INT;
    
    BEGIN TRY
        BEGIN TRANSACTION;
        
        INSERT INTO Product (product_name, product_price, product_type)
        VALUES (@product_name, @product_price, 'medicine');
        
        SET @product_id = SCOPE_IDENTITY();
        
        INSERT INTO Medicine (product_id, min_age, max_age, species, breed, origin, entry_date, expiry_date)
        VALUES (@product_id, @min_age, @max_age, @species, @breed, @origin, @entry_date, @expiry_date);
        
        COMMIT TRANSACTION;
        
        SELECT @product_id AS new_product_id;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE();
        RAISERROR (@ErrorMessage, 16, 1);
    END CATCH
END;
GO

-- 8. Tạo Accessory
IF OBJECT_ID('sp_InsertAccessory', 'P') IS NOT NULL DROP PROCEDURE sp_InsertAccessory
GO
CREATE PROCEDURE sp_InsertAccessory
    @product_name NVARCHAR(50),
    @product_price DECIMAL(15, 2),
    @material NVARCHAR(20) = NULL,
    @color NVARCHAR(20) = NULL,
    @size VARCHAR(10) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @product_id INT;
    
    BEGIN TRY
        BEGIN TRANSACTION;
        
        INSERT INTO Product (product_name, product_price, product_type)
        VALUES (@product_name, @product_price, 'accessory');
        
        SET @product_id = SCOPE_IDENTITY();
        
        INSERT INTO Accessory (product_id, material, color, size)
        VALUES (@product_id, @material, @color, @size);
        
        COMMIT TRANSACTION;
        
        SELECT @product_id AS new_product_id;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE();
        RAISERROR (@ErrorMessage, 16, 1);
    END CATCH
END;
GO

-- 9. Cập nhật Food
IF OBJECT_ID('sp_UpdateFood', 'P') IS NOT NULL DROP PROCEDURE sp_UpdateFood
GO
CREATE PROCEDURE sp_UpdateFood
    @product_id INT,
    @product_name NVARCHAR(50),
    @product_price DECIMAL(15, 2),
    @min_age INT = NULL,
    @max_age INT = NULL,
    @species NVARCHAR(10) = NULL,
    @breed NVARCHAR(10) = NULL,
    @weight NVARCHAR(10) = NULL,
    @entry_date DATE = NULL,
    @expiry_date DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        BEGIN TRANSACTION;
        
        -- Cập nhật bảng Product
        UPDATE Product
        SET product_name = @product_name,
            product_price = @product_price
        WHERE product_id = @product_id;
        
        -- Cập nhật bảng Food
        UPDATE Food
        SET min_age = @min_age,
            max_age = @max_age,
            species = @species,
            breed = @breed,
            weight = @weight,
            entry_date = @entry_date,
            expiry_date = @expiry_date
        WHERE product_id = @product_id;
        
        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE();
        RAISERROR (@ErrorMessage, 16, 1);
    END CATCH
END;
GO

-- 10. Cập nhật Medicine
IF OBJECT_ID('sp_UpdateMedicine', 'P') IS NOT NULL DROP PROCEDURE sp_UpdateMedicine
GO
CREATE PROCEDURE sp_UpdateMedicine
    @product_id INT,
    @product_name NVARCHAR(50),
    @product_price DECIMAL(15, 2),
    @min_age INT = NULL,
    @max_age INT = NULL,
    @species NVARCHAR(10) = NULL,
    @breed NVARCHAR(10) = NULL,
    @origin NVARCHAR(20) = NULL,
    @entry_date DATE = NULL,
    @expiry_date DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        BEGIN TRANSACTION;
        
        UPDATE Product
        SET product_name = @product_name,
            product_price = @product_price
        WHERE product_id = @product_id;
        
        UPDATE Medicine
        SET min_age = @min_age,
            max_age = @max_age,
            species = @species,
            breed = @breed,
            origin = @origin,
            entry_date = @entry_date,
            expiry_date = @expiry_date
        WHERE product_id = @product_id;
        
        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE();
        RAISERROR (@ErrorMessage, 16, 1);
    END CATCH
END;
GO

-- 11. Cập nhật Accessory
IF OBJECT_ID('sp_UpdateAccessory', 'P') IS NOT NULL DROP PROCEDURE sp_UpdateAccessory
GO
CREATE PROCEDURE sp_UpdateAccessory
    @product_id INT,
    @product_name NVARCHAR(50),
    @product_price DECIMAL(15, 2),
    @material NVARCHAR(20) = NULL,
    @color NVARCHAR(20) = NULL,
    @size VARCHAR(10) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        BEGIN TRANSACTION;
        
        UPDATE Product
        SET product_name = @product_name,
            product_price = @product_price
        WHERE product_id = @product_id;
        
        UPDATE Accessory
        SET material = @material,
            color = @color,
            size = @size
        WHERE product_id = @product_id;
        
        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE();
        RAISERROR (@ErrorMessage, 16, 1);
    END CATCH
END;
GO

-- 12. Xóa Product
IF OBJECT_ID('sp_DeleteProduct', 'P') IS NOT NULL DROP PROCEDURE sp_DeleteProduct
GO
CREATE PROCEDURE sp_DeleteProduct
    @product_id INT
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        BEGIN TRANSACTION;
        
        -- Xóa từ các bảng con trước
        DELETE FROM Food WHERE product_id = @product_id;
        DELETE FROM Medicine WHERE product_id = @product_id;
        DELETE FROM Accessory WHERE product_id = @product_id;
        
        -- Xóa từ bảng Product
        DELETE FROM Product WHERE product_id = @product_id;
        
        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE();
        RAISERROR (@ErrorMessage, 16, 1);
    END CATCH
END;
GO

-- 13. Lấy tồn kho sản phẩm theo chi nhánh
IF OBJECT_ID('sp_GetProductStockByBranch', 'P') IS NOT NULL DROP PROCEDURE sp_GetProductStockByBranch
GO
CREATE PROCEDURE sp_GetProductStockByBranch
    @product_id INT,
    @branch_id VARCHAR(10)
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        pb.product_id,
        pb.branch_id,
        pb.stock,
        b.branch_name,
        b.address
    FROM ProductBranch pb
    INNER JOIN Branch b ON pb.branch_id = b.branch_id
    WHERE pb.product_id = @product_id 
    AND pb.branch_id = @branch_id;
END;
GO

-- 14. Lấy tồn kho của tất cả sản phẩm tại một chi nhánh
IF OBJECT_ID('sp_GetAllProductsStockByBranch', 'P') IS NOT NULL DROP PROCEDURE sp_GetAllProductsStockByBranch
GO
CREATE PROCEDURE sp_GetAllProductsStockByBranch
    @branch_id VARCHAR(10)
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        pb.product_id,
        pb.branch_id,
        pb.stock
    FROM ProductBranch pb
    WHERE pb.branch_id = @branch_id;
END;
GO

-- 15. Tạo hóa đơn mua sản phẩm
IF OBJECT_ID('sp_CreateProductInvoice', 'P') IS NOT NULL DROP PROCEDURE sp_CreateProductInvoice
GO
CREATE PROCEDURE sp_CreateProductInvoice
    @customer_id INT,
    @staff_id INT,
    @branch_id VARCHAR(10),
    @payment_method NVARCHAR(20),
    @invoice_status NVARCHAR(20),
    @total_price DECIMAL(15, 2),
    @products NVARCHAR(MAX) -- JSON array: [{"product_id": 1, "quantity": 2}, ...]
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @invoice_id INT;
    DECLARE @no INT = 1;
    
    BEGIN TRY
        BEGIN TRANSACTION;
        
        -- Tạo invoice
        INSERT INTO Invoice (created_at, payment_method, invoice_status, total_price, invoice_type, customer_id, staff_id, branch_id)
        VALUES (SYSUTCDATETIME(), @payment_method, @invoice_status, @total_price, 'product', @customer_id, @staff_id, @branch_id);
        
        SET @invoice_id = SCOPE_IDENTITY();
        
        -- Parse JSON và insert chi tiết sản phẩm
        INSERT INTO ProductInvoiceDetail (invoice_id, no, product_id, quantity)
        SELECT 
            @invoice_id,
            ROW_NUMBER() OVER (ORDER BY (SELECT NULL)),
            JSON_VALUE(value, '$.product_id'),
            JSON_VALUE(value, '$.quantity')
        FROM OPENJSON(@products);
        
        -- Nếu thanh toán luôn, trừ tồn kho
        IF @invoice_status = 'paid'
        BEGIN
            UPDATE pb
            SET pb.stock = pb.stock - pid.quantity
            FROM ProductBranch pb
            INNER JOIN ProductInvoiceDetail pid ON pb.product_id = pid.product_id
            WHERE pid.invoice_id = @invoice_id
            AND pb.branch_id = @branch_id;
            
            -- Kiểm tra nếu có sản phẩm không đủ hàng
            IF EXISTS (
                SELECT 1
                FROM ProductBranch pb
                INNER JOIN ProductInvoiceDetail pid ON pb.product_id = pid.product_id
                WHERE pid.invoice_id = @invoice_id
                AND pb.branch_id = @branch_id
                AND pb.stock < 0
            )
            BEGIN
                ROLLBACK TRANSACTION;
                RAISERROR (N'Không đủ hàng trong kho', 16, 1);
                RETURN;
            END
        END
        
        COMMIT TRANSACTION;
        
        -- Trả về invoice_id vừa tạo
        SELECT @invoice_id AS invoice_id;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE();
        RAISERROR (@ErrorMessage, 16, 1);
    END CATCH
END;
GO