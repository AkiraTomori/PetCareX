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