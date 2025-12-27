USE PetCareX
GO

-- 1. Truy vấn: Lấy danh sách đặt lịch (Phân trang, Lọc trạng thái & Chi nhánh)
SET STATISTICS TIME ON
EXEC sp_GetBookingList 1, 20, 'pending', 'B03'
SET STATISTICS TIME OFF
GO

CREATE NONCLUSTERED INDEX IDX_BOOKING_LIST_OPTIMIZE ON Booking(booking_status, branch_id, booking_date DESC) 
INCLUDE (booking_time, booking_type, pet_id);


-- 2. Truy vấn: Xem chi tiết lịch hẹn
SET STATISTICS TIME ON
EXEC sp_GetBookingDetail 70001
SET STATISTICS TIME OFF
GO

CREATE NONCLUSTERED INDEX IDX_BOOKING_PETID ON Booking(pet_id);
GO


-- 3. Truy vấn: Thống kê hiệu suất nhân viên
SET STATISTICS TIME ON
EXEC sp_GetStaffPerformance 'B01', 2024, 'month', 10
SET STATISTICS TIME OFF
GO


CREATE NONCLUSTERED INDEX IDX_INVOICE_STAFF_PERFORMANCE 
ON Invoice(staff_id, invoice_status, created_at)
INCLUDE (total_price, branch_id);
GO


-- 4. Truy vấn: Lấy dữ liệu hóa đơn
SET STATISTICS TIME ON
EXEC sp_GetRawInvoiceData
SET STATISTICS TIME OFF
GO

CREATE NONCLUSTERED INDEX IDX_INVOICE_PAID_DATE 
ON Invoice(invoice_status, created_at DESC)
INCLUDE (total_price, invoice_type, branch_id);
GO


-- 5. Truy vấn: Doanh thu bác sĩ tại chi nhánh hiện tại (Năm 2024)
SET STATISTICS TIME ON
EXEC sp_GetVetRevenueAtCurrentBranch '2024-01-01', '2024-12-31'
SET STATISTICS TIME OFF
GO

CREATE NONCLUSTERED INDEX IDX_BOOKING_STATUS_DATE 
ON Booking(booking_status, booking_date)
INCLUDE (branch_id, pet_id);
GO


-- 6. Truy vấn: Thống kê khách hàng Active/Inactive 
SET STATISTICS TIME ON
EXEC sp_getCustomerStatistics @branch_id = 'B02', @days_inactive = 90
SET STATISTICS TIME OFF
GO

CREATE NONCLUSTERED INDEX IDX_INVOICE_BRANCH_STATUS 
ON Invoice(branch_id, invoice_status)
INCLUDE (customer_id, created_at);
GO


-- 7. Truy vấn: Phân trang danh sách phiếu khám
SET STATISTICS TIME ON
EXEC sp_GetExaminationPagination 1, 10, 'exam'
SET STATISTICS TIME OFF
GO

CREATE NONCLUSTERED INDEX IDX_INVOICE_TYPE_DATE 
ON Invoice(invoice_type, created_at DESC)
INCLUDE (invoice_status, total_price, customer_id, staff_id, branch_id);
GO


-- 8. Truy vấn: Tìm kiếm khách hàng theo SĐT
SET STATISTICS TIME ON
EXEC sp_FindCustomerByPhone '0795021504'
SET STATISTICS TIME OFF
GO

CREATE UNIQUE NONCLUSTERED INDEX IX_Customer_Phone 
ON Customer(phone_number) 
INCLUDE(full_name, customer_id);
GO


-- 9. Truy vấn: Chi tiết hóa đơn Tiêm chủng (Inoculation)
SET STATISTICS TIME ON
EXEC sp_GetInvoiceDetail_Inoculation 37884
SET STATISTICS TIME OFF
GO

CREATE NONCLUSTERED INDEX IDX_INOCULATION_PACKAGE_DETAIL_INVOICE ON InoculationPackageDetail(invoice_id);
CREATE NONCLUSTERED INDEX IDX_INOCULATION_SINGLE_DETAIL_INVOICE ON InoculationSingleDetail(invoice_id);
CREATE NONCLUSTERED INDEX IDX_INOCULATION_PACKAGE_SHOT_INVOICE ON InoculationPackageShot(invoice_id);
GO


-- 10. Truy vấn: Chi tiết hóa đơn Khám bệnh (Exam)
SET STATISTICS TIME ON
EXEC sp_GetInvoiceDetail_Exam 40397
SET STATISTICS TIME OFF
GO

-- Chỉ mục cho khóa ngoại invoice_id tại bảng chi tiết khám
CREATE NONCLUSTERED INDEX IDX_MEDICAL_DETAIL_INVOICE 
ON MedicalExaminationInvoiceDetail(invoice_id)
INCLUDE (exam_type_id);
GO


-- 11. Truy vấn: Chi tiết hóa đơn Mua hàng 
SET STATISTICS TIME ON
EXEC sp_GetProductInvoiceDetail 37308
SET STATISTICS TIME OFF
GO

CREATE NONCLUSTERED INDEX IDX_PRODUCT_DETAIL_INVOICE 
ON ProductInvoiceDetail(invoice_id)
INCLUDE (product_id, quantity);
GO