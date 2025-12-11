USE PetCareX;
GO

CREATE OR ALTER PROCEDURE sp_GetStaffPerformance
	@StartDate DATE = NULL,
	@EndDate DATE = NULL,
	@StaffId INT = NULL,
	@BranchId VARCHAR(10) = NULL -- THAM SỐ MỚI
AS
BEGIN
    SET NOCOUNT ON;

    -- 1. Xử lý logic ngày tháng
	IF @StartDate IS NULL SET @StartDate = '1900-01-01';
	DECLARE @EndDateFull DATETIME2 = DATEADD(SECOND, -1, DATEADD(DAY, 1, CAST(ISNULL(@EndDate, GETDATE()) AS DATETIME2))); 

	SELECT
		s.staff_id,
		s.full_name,
		r.role_name,

		-- 2. TÍNH SỐ HÓA ĐƠN (Phải khớp Branch)
		(SELECT COUNT(i.invoice_id) 
		 FROM Invoice i 
		 WHERE i.staff_id = s.staff_id 
		   AND i.created_at BETWEEN @StartDate AND @EndDateFull
		   AND i.invoice_status = 'paid'
           -- Nếu có chọn chi nhánh thì phải lọc theo chi nhánh của hóa đơn
           AND (@BranchId IS NULL OR i.branch_id = @BranchId)) AS total_invoices,

		-- 3. TÍNH SỐ CA KHÁM BỆNH (Phải khớp Branch)
		(SELECT COUNT(me.booking_id) 
		 FROM MedicalExamination me 
		 JOIN Booking b ON me.booking_id = b.booking_id
		 WHERE me.staff_id = s.staff_id 
		   AND b.booking_date BETWEEN @StartDate AND @EndDateFull
		   AND b.booking_status = 'finished'
           -- Lọc theo chi nhánh của Booking
           AND (@BranchId IS NULL OR b.branch_id = @BranchId)) AS total_exams,

		-- 4. TÍNH SỐ CA TIÊM CHỦNG (Phải khớp Branch)
		(SELECT COUNT(ino.booking_id)
		 FROM Inoculation ino
		 JOIN Booking b ON ino.booking_id = b.booking_id
		 WHERE ino.staff_id = s.staff_id
		   AND b.booking_date BETWEEN @StartDate AND @EndDateFull
		   AND b.booking_status = 'finished'
           -- Lọc theo chi nhánh của Booking
           AND (@BranchId IS NULL OR b.branch_id = @BranchId)) AS total_inoculations,

		-- 5. TÍNH ĐIỂM ĐÁNH GIÁ (Phức tạp hơn: Feedback -> Invoice -> Branch)
		(SELECT CAST(AVG(CAST(sf.staff_attitude_score AS DECIMAL(4, 2))) AS DECIMAL(4, 2))
		 FROM StaffFeedback sf
		 JOIN Feedback f ON sf.feedback_id = f.feedback_id
         LEFT JOIN Invoice i ON f.invoice_id = i.invoice_id -- Join Invoice để lấy Branch
		 WHERE sf.staff_id = s.staff_id
		   AND f.created_at BETWEEN @StartDate AND @EndDateFull
           -- Chỉ lấy feedback từ các hóa đơn thuộc chi nhánh này
           AND (@BranchId IS NULL OR i.branch_id = @BranchId)) AS avg_score

	FROM Staff s
	LEFT JOIN Account a ON s.account_id = a.account_id
	LEFT JOIN Role r ON a.role_id = r.role_id
	WHERE (@StaffId IS NULL OR s.staff_id = @StaffId)
      -- 6. LỌC DANH SÁCH NHÂN VIÊN THEO CHI NHÁNH
      -- Chỉ hiển thị nhân viên nếu họ từng làm việc (TransferHistory) tại chi nhánh đó
      AND (@BranchId IS NULL OR EXISTS (
          SELECT 1 FROM TransferHistory th 
          WHERE th.staff_id = s.staff_id 
          AND th.branch_id = @BranchId
      ))
	
    ORDER BY total_invoices DESC, total_exams DESC;
END;
GO