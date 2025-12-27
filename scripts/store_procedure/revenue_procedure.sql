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

CREATE OR ALTER PROCEDURE sp_GetInvoicePagination
    @Page INT,
    @Limit INT,
    @invoice_type VARCHAR(20),
    @SearchText NVARCHAR(100) = NULL,
    @BranchId VARCHAR(10) = NULL,
    @Status NVARCHAR(50) = NULL,
    @StartDate DATETIME = NULL,
    @EndDate DATETIME = NULL
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @Offset INT = (@Page - 1) * @Limit;

    -- CTE lọc dữ liệu trước
    ;WITH FilteredInvoices AS (
        SELECT 
            I.invoice_id,
            I.created_at,
            I.invoice_status,
            I.total_price,
            C.full_name AS customer_name,
            C.phone_number AS customer_phone,
            S.full_name AS staff_name,
            B.branch_name
        FROM Invoice AS I
        LEFT JOIN Customer AS C ON I.customer_id = C.customer_id
        LEFT JOIN Staff AS S ON I.staff_id = S.staff_id
        LEFT JOIN Branch AS B ON I.branch_id = B.branch_id
        WHERE 
            I.invoice_type = @invoice_type
            -- START: Cập nhật phần tìm kiếm tại đây
            AND (@SearchText IS NULL 
                OR CAST(I.invoice_id AS NVARCHAR(50)) LIKE '%' + @SearchText + '%' -- Tìm theo Mã đơn hàng
                OR C.full_name LIKE N'%' + @SearchText + '%' -- Tìm theo Tên khách
                OR C.phone_number LIKE '%' + @SearchText + '%' -- Tìm theo SĐT khách
                OR S.full_name LIKE N'%' + @SearchText + '%' -- Tìm theo Tên bác sĩ
            )
            -- END
            AND (@BranchId IS NULL OR I.branch_id = @BranchId)
            AND (@Status IS NULL OR I.invoice_status = @Status)
            AND (@StartDate IS NULL OR I.created_at >= @StartDate)
            AND (@EndDate IS NULL OR I.created_at <= @EndDate)
    )

    -- 1. Lấy dữ liệu phân trang
    SELECT * FROM (
        SELECT *, ROW_NUMBER() OVER (ORDER BY created_at DESC) AS RowNum
        FROM FilteredInvoices
    ) AS SubQuery
    WHERE RowNum > @Offset AND RowNum <= (@Offset + @Limit);

    -- 2. Đếm tổng số lượng (Cập nhật điều kiện WHERE tương tự như trên)
    SELECT COUNT(*) AS Total
    FROM Invoice AS I
    LEFT JOIN Customer AS C ON I.customer_id = C.customer_id
    LEFT JOIN Staff AS S ON I.staff_id = S.staff_id
    WHERE 
        I.invoice_type = @invoice_type
        AND (@SearchText IS NULL 
            OR CAST(I.invoice_id AS NVARCHAR(50)) LIKE '%' + @SearchText + '%' 
            OR C.full_name LIKE N'%' + @SearchText + '%' 
            OR C.phone_number LIKE '%' + @SearchText + '%' 
            OR S.full_name LIKE N'%' + @SearchText + '%'
        )
        AND (@BranchId IS NULL OR I.branch_id = @BranchId)
        AND (@Status IS NULL OR I.invoice_status = @Status)
        AND (@StartDate IS NULL OR I.created_at >= @StartDate)
        AND (@EndDate IS NULL OR I.created_at <= @EndDate);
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

CREATE OR ALTER PROCEDURE sp_GetInvoiceDetail_Inoculation
    @InvoiceId INT
AS
BEGIN
    SET NOCOUNT ON;

    --------------------------------------------------------------------
    -- 0) XÁC ĐỊNH MODE: 'package' nếu có InoculationPackageDetail
    --------------------------------------------------------------------
    DECLARE @Mode VARCHAR(10) = 'single';

    IF EXISTS (SELECT 1 FROM InoculationPackageDetail WHERE invoice_id = @InvoiceId)
        SET @Mode = 'package';

    --------------------------------------------------------------------
    -- 1) HEADER
    --------------------------------------------------------------------
    SELECT 
        i.invoice_id,
        i.created_at,
        i.invoice_status,
        i.total_price,
        i.payment_method,
        i.staff_id,
        i.branch_id,

        -- Thông tin khách
        ISNULL(c.full_name, N'Khách vãng lai') AS customer_name,
        ISNULL(c.phone_number, '---') AS phone_number,

        -- Thông tin nhân viên (nếu đã gán)
        s.full_name AS staff_name,

        -- Thông tin chi nhánh
        b.branch_name,

        -- Mode invoice
        @Mode AS inoculation_mode,

        -- Nếu là gói thì trả thêm thông tin gói (NULL nếu mũi lẻ)
        ipd.vaccine_package_id,
        vp.vaccine_package_name,
        vp.vaccine_package_discount

    FROM Invoice i
    LEFT JOIN Customer c ON i.customer_id = c.customer_id
    LEFT JOIN Staff s ON i.staff_id = s.staff_id
    LEFT JOIN Branch b ON i.branch_id = b.branch_id

    -- nếu package: ipd.no thường là 1 (1 invoice 1 gói) => TOP 1
    OUTER APPLY (
        SELECT TOP 1 vaccine_package_id
        FROM InoculationPackageDetail
        WHERE invoice_id = i.invoice_id
        ORDER BY no
    ) ipd
    LEFT JOIN VaccinePackage vp ON vp.vaccine_package_id = ipd.vaccine_package_id

    WHERE i.invoice_id = @InvoiceId
      AND i.invoice_type = 'inoculation';

    --------------------------------------------------------------------
    -- 2) DETAIL
    --    - package: trả danh sách mũi trong gói + booking info (nếu đã gắn)
    --    - single : trả danh sách vaccine mũi lẻ + đơn giá
    --------------------------------------------------------------------
    IF (@Mode = 'package')
    BEGIN
        SELECT
            ips.invoice_id,
            ips.no,
            ips.vaccine_id,
            v.vaccine_name,
            v.unit_price,

            ips.pet_id,
            ips.booking_id,

            -- shot_status (nếu bạn có cột; nếu không có thì tự suy ra theo booking_id)
            -- Nếu bảng có shot_status thì dùng ips.shot_status, còn không có thì comment dòng dưới và dùng computed
            ips.shot_status,

            -- booking info nếu đã gắn
            bk.booking_status,
            bk.booking_date,
            CONVERT(VARCHAR(5), bk.booking_time, 108) AS booking_time

        FROM InoculationPackageShot ips
        JOIN Vaccine v ON v.vaccine_id = ips.vaccine_id
        LEFT JOIN Booking bk ON bk.booking_id = ips.booking_id

        WHERE ips.invoice_id = @InvoiceId

        ORDER BY 
            CASE 
              WHEN ips.booking_id IS NULL THEN 1 ELSE 0 
            END,
            v.vaccine_name;
    END
    ELSE
    BEGIN
        SELECT
            isd.no,
            isd.vaccine_id,
            v.vaccine_name,
            v.unit_price
        FROM InoculationSingleDetail isd
        JOIN Vaccine v ON v.vaccine_id = isd.vaccine_id
        WHERE isd.invoice_id = @InvoiceId
        ORDER BY isd.no;
    END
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

CREATE OR ALTER PROCEDURE sp_GetVetRevenueAtCurrentBranch
    @ReportDateFrom DATE = NULL,
    @ReportDateTo DATE = NULL  
AS
BEGIN
    SET NOCOUNT ON;

    WITH CurrentVetBranch AS (
        SELECT 
            s.staff_id,
            s.full_name,
            b.branch_id,
            b.branch_name
        FROM Staff s
        JOIN Account a ON s.account_id = a.account_id
        JOIN Role r ON a.role_id = r.role_id
        JOIN TransferHistory th ON s.staff_id = th.staff_id
        JOIN Branch b ON th.branch_id = b.branch_id
        WHERE r.role_code = 'VET' 
          AND th.end_date IS NULL 
    ),
    
    ExamRevenue AS (
        SELECT 
            me.staff_id,
            bk.branch_id,
            SUM(et.exam_price) AS total_revenue
        FROM MedicalExamination me
        JOIN Booking bk ON me.booking_id = bk.booking_id
        JOIN ExaminationType et ON me.exam_type_id = et.exam_type_id
        WHERE bk.booking_status = 'finished'
          AND (@ReportDateFrom IS NULL OR bk.booking_date >= @ReportDateFrom)
          AND (@ReportDateTo IS NULL OR bk.booking_date <= @ReportDateTo)
        GROUP BY me.staff_id, bk.branch_id
    )

    SELECT 
        cvb.staff_id,
        cvb.full_name AS DoctorName,
        cvb.branch_name AS CurrentBranch,
        ISNULL(er.total_revenue, 0) AS TotalRevenue
    FROM CurrentVetBranch cvb
    LEFT JOIN ExamRevenue er 
        ON cvb.staff_id = er.staff_id 
        AND cvb.branch_id = er.branch_id 
    ORDER BY cvb.branch_name, TotalRevenue DESC;

END;
GO

CREATE OR ALTER PROCEDURE sp_UpdateShotStatus
    @InvoiceId INT,
    @No INT,
    @VaccineId INT,
    @PetId INT,
    @NewStatus NVARCHAR(20)
AS
BEGIN
    SET NOCOUNT ON;
    
    -- Validate that the shot exists
    IF NOT EXISTS (
        SELECT 1 
        FROM InoculationPackageShot 
        WHERE invoice_id = @InvoiceId 
          AND no = @No 
          AND vaccine_id = @VaccineId 
          AND pet_id = @PetId
    )
    BEGIN
        SELECT 0 AS Success, N'Không tìm thấy mũi tiêm này!' AS Message;
        RETURN;
    END
    
    -- Update the shot status
    UPDATE InoculationPackageShot
    SET shot_status = @NewStatus
    WHERE invoice_id = @InvoiceId 
      AND no = @No 
      AND vaccine_id = @VaccineId 
      AND pet_id = @PetId;
    
    SELECT 1 AS Success, N'Cập nhật trạng thái mũi tiêm thành công!' AS Message;
END;
GO

SET STATISTICS TIME ON
exec sp_GetVetRevenueAtCurrentBranch
SET STATISTICS TIME OFF