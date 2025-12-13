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

GO
CREATE OR ALTER PROCEDURE sp_GetInvoiceDetail_Exam
    @InvoiceId INT
AS
BEGIN
    SET NOCOUNT ON;

    -- 1. Lấy thông tin chung (Header)
    SELECT 
        i.invoice_id, 
        i.created_at, 
        i.invoice_status, 
        i.total_price, 
        i.payment_method,
        i.staff_id, -- ID nhân viên hiện tại (nếu có)
        i.branch_id, -- Cần lấy cái này để lọc nhân viên ở bước sau
        
        -- Thông tin khách
        ISNULL(c.full_name, N'Khách vãng lai') AS customer_name, 
        ISNULL(c.phone_number, '---') AS phone_number,
        
        -- Thông tin nhân viên (Nếu đã gán)
        s.full_name AS staff_name,
        
        -- Thông tin chi nhánh
        b.branch_name

    FROM Invoice i
    LEFT JOIN Customer c ON i.customer_id = c.customer_id
    LEFT JOIN Staff s ON i.staff_id = s.staff_id
    LEFT JOIN Branch b ON i.branch_id = b.branch_id
    WHERE i.invoice_id = @InvoiceId AND i.invoice_type = 'exam';

    -- 2. Lấy chi tiết dịch vụ khám (Detail)
    SELECT 
        et.exam_type_name, 
        et.exam_price
    FROM MedicalExaminationInvoiceDetail meid
    JOIN ExaminationType et ON meid.exam_type_id = et.exam_type_id
    WHERE meid.invoice_id = @InvoiceId;
END;
GO

GO
CREATE OR ALTER PROCEDURE sp_GetStaffForInvoiceSelection
    @BranchId VARCHAR(10)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        s.staff_id,
        s.full_name,
        r.role_name
    FROM Staff s
    JOIN Account a ON s.account_id = a.account_id
    JOIN Role r ON a.role_id = r.role_id
    
    JOIN TransferHistory th ON s.staff_id = th.staff_id
    
    WHERE 
        -- 1. Lọc theo chi nhánh được truyền vào
        th.branch_id = @BranchId 
        
        -- 2. Chỉ lấy nhân viên ĐANG làm việc (end_date là NULL)
        AND th.end_date IS NULL
        
        -- 3. Lọc theo Role (Admin, Quản lý, Thu ngân...)
        AND r.role_code IN ('ADMIN', 'MANAGER', 'CASHIER', 'RECEPTIONIST') 
    
    ORDER BY s.full_name ASC;
END;
GO