USE PetCareX
GO

GO
CREATE OR ALTER PROCEDURE sp_GetInvoicesByCustomerPagination
    @Page INT,
    @Limit INT,
    @user_id INT,               
    @invoice_type VARCHAR(20) 
AS
BEGIN
    DECLARE @Offset INT;
    SET @Offset = (@Page - 1) * @Limit;

    -- 1. Lấy danh sách hóa đơn
    SELECT *
    FROM (
        SELECT 
            I.invoice_id,
            I.created_at,
            I.invoice_status,
            I.total_price,
            I.invoice_type,
            I.payment_method,
            B.branch_id,
            B.branch_name,
            S.full_name AS staff_name,
            ROW_NUMBER() OVER (ORDER BY I.created_at DESC) AS RowNum
        FROM Invoice AS I
            LEFT JOIN Branch AS B ON I.branch_id = B.branch_id
            LEFT JOIN Staff AS S ON I.staff_id = S.staff_id
        WHERE I.customer_id = @user_id  
          AND (@invoice_type IS NULL OR I.invoice_type = @invoice_type) 
    ) AS SubQuery
    WHERE RowNum > @Offset 
      AND RowNum <= (@Offset + @Limit);

    -- 2. Lấy tổng số lượng
    SELECT COUNT(*) AS Total
    FROM Invoice
    WHERE customer_id = @user_id
      AND (@invoice_type IS NULL OR invoice_type = @invoice_type);
END;
GO

CREATE PROCEDURE sp_GetProductInvoiceDetail
    @InvoiceId INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        -- ProductInvoiceDetail
        PID.invoice_id,
        PID.no,
        PID.quantity,

        -- Invoice
        I.created_at,
        I.payment_method,
        I.invoice_status,
        I.total_price,
        I.invoice_type,

        -- Customer
        C.customer_id,
        C.full_name       AS customer_full_name,
        C.phone_number    AS customer_phone_number,
        CA.email          AS customer_email,

        -- Staff (LEFT JOIN to allow NULL)
        S.staff_id,
        S.full_name       AS staff_full_name,

        -- Branch
        B.branch_id,
        B.branch_name,
        B.address         AS branch_address,
        B.phone_number    AS branch_phone_number,

        -- Product
        P.product_id,
        P.product_name,
        P.product_price,
        P.product_type,

        -- Food
        F.min_age         AS food_min_age,
        F.max_age         AS food_max_age,
        F.species         AS food_species,
        F.breed           AS food_breed,
        F.weight          AS food_weight,
        F.entry_date      AS food_entry_date,
        F.expiry_date     AS food_expiry_date,

        -- Medicine
        M.min_age         AS med_min_age,
        M.max_age         AS med_max_age,
        M.species         AS med_species,
        M.breed           AS med_breed,
        M.origin          AS med_origin,
        M.entry_date      AS med_entry_date,
        M.expiry_date     AS med_expiry_date,

        -- Accessory
        A.material        AS acc_material,
        A.color           AS acc_color,
        A.size            AS acc_size
    FROM ProductInvoiceDetail AS PID
    JOIN Invoice  AS I ON PID.invoice_id = I.invoice_id
    JOIN Customer AS C ON I.customer_id = C.customer_id
    JOIN Account  AS CA ON C.account_id  = CA.account_id
    LEFT JOIN Staff    AS S ON I.staff_id    = S.staff_id  -- FIXED: Allow NULL staff
    JOIN Branch   AS B ON I.branch_id   = B.branch_id
    JOIN Product  AS P ON PID.product_id = P.product_id

    LEFT JOIN Food      AS F
      ON P.product_id = F.product_id
     AND P.product_type = 'food'

    LEFT JOIN Medicine  AS M
      ON P.product_id = M.product_id
     AND P.product_type = 'medicine'

    LEFT JOIN Accessory AS A
      ON P.product_id = A.product_id
     AND P.product_type = 'accessory'

    WHERE PID.invoice_id = @InvoiceId;
END;
GO