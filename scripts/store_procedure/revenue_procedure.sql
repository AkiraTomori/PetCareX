USE PetCareX
GO
CREATE OR ALTER PROCEDURE sp_GetRawInvoiceData
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        I.invoice_id,
        I.created_at,
        I.total_price,
        I.invoice_type,
        I.branch_id,
        B.branch_name 
    FROM Invoice I
    JOIN Branch B ON I.branch_id = B.branch_id
    WHERE I.invoice_status = 'paid'
    ORDER BY I.created_at DESC;
END;
GO

CREATE OR ALTER PROCEDURE sp_GetExaminationPagination
    @Page INT,
    @Limit INT,
    @invoice_type VARCHAR(20)
AS
BEGIN
    DECLARE @Offset INT;
    SET @Offset = (@Page - 1) * @Limit;

    SELECT *
    FROM (
        SELECT
            I.invoice_id,
            I.created_at,
            I.invoice_status,
            I.total_price,

            C.full_name AS customer_name,
            S.full_name AS staff_name,
            B.branch_name,

            -- Đánh số thứ tự để phân trang
            ROW_NUMBER() OVER (ORDER BY I.created_at DESC) AS RowNum
        FROM Invoice AS I
            LEFT JOIN Customer AS C ON I.customer_id = C.customer_id
            LEFT JOIN Staff AS S ON I.staff_id = S.staff_id
            LEFT JOIN Branch AS B ON I.branch_id = B.branch_id
        WHERE I.invoice_type = @invoice_type
    ) AS SubQuery
    WHERE RowNum > @Offset
        AND RowNum <= (@Offset + @Limit);

    -- 2. Lấy tổng số lượng để tính số trang
    SELECT COUNT(*) AS Total
    FROM Invoice
    WHERE invoice_type = @invoice_type;
END;