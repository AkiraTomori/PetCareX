USE PetCareX
GO

CREATE OR ALTER PROCEDURE sp_getCustomerStatistics
    @branch_id VARCHAR(10) = NULL,
    @days_inactive INT = 90
AS
BEGIN 
    SET NOCOUNT ON;
    
    -- Khai báo biến
    DECLARE @TotalCustomers INT;
    DECLARE @NumberOfInactiveCustomers INT;
    DECLARE @ThresholdDate DATETIME2 = DATEADD(DAY, -@days_inactive, SYSUTCDATETIME());

    -- 1. Tính Tổng khách hàng (Đã lọc theo nhánh)
    SELECT @TotalCustomers = COUNT(DISTINCT customer_id)
    FROM Invoice
    WHERE (@branch_id IS NULL OR branch_id = @branch_id)
      AND invoice_status = 'paid';

    -- 2. Tính số khách hàng "Ngủ đông" (Inactive)
    -- Logic: Tìm ngày giao dịch cuối cùng của khách TẠI CHI NHÁNH ĐÓ
    ;WITH CustomerLastVisit AS (
        SELECT 
            customer_id,
            MAX(created_at) as LastTransactionDay
        FROM Invoice
        WHERE (@branch_id IS NULL OR branch_id = @branch_id)
          AND invoice_status = 'paid'
        GROUP BY customer_id
    )
    SELECT @NumberOfInactiveCustomers = COUNT(customer_id)
    FROM CustomerLastVisit
    WHERE LastTransactionDay < @ThresholdDate;

    -- 3. Trả về kết quả
    SELECT 
        ISNULL(@TotalCustomers, 0) AS TotalCustomers,
        ISNULL(@NumberOfInactiveCustomers, 0) AS InactiveCustomers,
        @days_inactive AS InactiveThresholdDays,
        CASE 
            WHEN @TotalCustomers > 0 THEN 
                CAST(ROUND((CAST(@NumberOfInactiveCustomers AS FLOAT) / @TotalCustomers) * 100, 2) AS DECIMAL(5,2))
            ELSE 0 
        END AS ChurnRatePercent;
END;
GO