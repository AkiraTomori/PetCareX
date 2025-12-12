USE PetCareX;
GO

CREATE OR ALTER PROCEDURE sp_GetStaffPerformance
    @BranchId VARCHAR(10) = NULL,   -- NULL hoặc '' là Toàn công ty
    @Year INT,                      -- Năm (Ví dụ: 2025)
    @PeriodType VARCHAR(20),        -- 'year' (Toàn năm), 'quarter' (Quý), 'month' (Tháng)
    @PeriodValue INT = NULL,        -- Giá trị: 1-4 (nếu là quý), 1-12 (nếu là tháng), NULL (nếu toàn năm)
    @StaffId INT = NULL             -- Lọc riêng 1 nhân viên (nếu cần)
AS
BEGIN
    SET NOCOUNT ON;

    -- 1. Xử lý logic thời gian (Từ Năm/Kỳ -> StartDate/EndDate)
    DECLARE @StartDate DATE;
    DECLARE @EndDate DATE;

    -- Xử lý input BranchId rỗng thành NULL
    IF @BranchId = '' SET @BranchId = NULL;

    IF @PeriodType = 'year'
    BEGIN
        SET @StartDate = DATEFROMPARTS(@Year, 1, 1);
        SET @EndDate = DATEFROMPARTS(@Year, 12, 31);
    END
    ELSE IF @PeriodType = 'quarter'
    BEGIN
        -- Tính tháng bắt đầu của quý: Q1=1, Q2=4, Q3=7, Q4=10
        DECLARE @StartMonth INT = (@PeriodValue - 1) * 3 + 1;
        SET @StartDate = DATEFROMPARTS(@Year, @StartMonth, 1);
        -- Ngày cuối cùng = Ngày cuối của (Tháng bắt đầu + 2 tháng)
        SET @EndDate = EOMONTH(DATEADD(MONTH, 2, @StartDate));
    END
    ELSE IF @PeriodType = 'month'
    BEGIN
        SET @StartDate = DATEFROMPARTS(@Year, @PeriodValue, 1);
        SET @EndDate = EOMONTH(@StartDate);
    END

    -- Tạo mốc thời gian cuối ngày (23:59:59) để đảm bảo quét hết dữ liệu ngày cuối
    DECLARE @EndDateFull DATETIME2 = DATEADD(SECOND, -1, DATEADD(DAY, 1, CAST(@EndDate AS DATETIME2)));

    -- 2. Truy vấn chính
    SELECT
        s.staff_id,
        s.full_name,
        r.role_name,

        -- TÍNH SỐ HÓA ĐƠN BÁN HÀNG
        (SELECT COUNT(i.invoice_id) 
         FROM Invoice i 
         WHERE i.staff_id = s.staff_id 
           AND i.created_at BETWEEN @StartDate AND @EndDateFull
           AND i.invoice_status = 'paid'
           AND (@BranchId IS NULL OR i.branch_id = @BranchId)) AS total_invoices,

        -- TÍNH SỐ CA KHÁM BỆNH
        (SELECT COUNT(me.booking_id) 
         FROM MedicalExamination me 
         JOIN Booking b ON me.booking_id = b.booking_id
         WHERE me.staff_id = s.staff_id 
           AND b.booking_date BETWEEN @StartDate AND @EndDateFull
           AND b.booking_status = 'finished' or b.booking_status = 'confirmed'
           AND (@BranchId IS NULL OR b.branch_id = @BranchId)) AS total_exams,

        -- TÍNH SỐ CA TIÊM CHỦNG
        (SELECT COUNT(ino.booking_id)
         FROM Inoculation ino
         JOIN Booking b ON ino.booking_id = b.booking_id
         WHERE ino.staff_id = s.staff_id
           AND b.booking_date BETWEEN @StartDate AND @EndDateFull
           AND b.booking_status = 'finished' or b.booking_status = 'confirmed'
           AND (@BranchId IS NULL OR b.branch_id = @BranchId)) AS total_inoculations,

        -- TÍNH ĐIỂM ĐÁNH GIÁ TRUNG BÌNH
        (SELECT CAST(AVG(CAST(sf.staff_attitude_score AS DECIMAL(4, 2))) AS DECIMAL(4, 2))
         FROM StaffFeedback sf
         JOIN Feedback f ON sf.feedback_id = f.feedback_id
         LEFT JOIN Invoice i ON f.invoice_id = i.invoice_id 
         WHERE sf.staff_id = s.staff_id
           AND f.created_at BETWEEN @StartDate AND @EndDateFull
           AND (@BranchId IS NULL OR i.branch_id = @BranchId)) AS avg_score

    FROM Staff s
    LEFT JOIN Account a ON s.account_id = a.account_id
    LEFT JOIN Role r ON a.role_id = r.role_id
    WHERE (@StaffId IS NULL OR s.staff_id = @StaffId)
      -- Chỉ hiển thị nhân viên thuộc chi nhánh đang chọn (hoặc từng làm việc tại đó)
      -- Nếu chọn Toàn công ty (@BranchId NULL) thì hiện tất cả nhân viên
      AND (@BranchId IS NULL OR EXISTS (
          SELECT 1 FROM TransferHistory th 
          WHERE th.staff_id = s.staff_id 
          AND th.branch_id = @BranchId
      ))
    
    ORDER BY total_invoices DESC, total_exams DESC;
END;
GO