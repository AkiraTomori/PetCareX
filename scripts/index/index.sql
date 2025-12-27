USE PetCareX
GO

CHECKPOINT;
DBCC FREEPROCCACHE; 
DBCC DROPCLEANBUFFERS;
-- 1. Truy vấn: Lấy danh sách đặt lịch 
SET STATISTICS TIME ON
EXEC sp_GetBookingList 1, 2000, 'pending', 'B01'
SET STATISTICS TIME OFF
GO

CREATE NONCLUSTERED INDEX IDX_BOOKING_LIST_OPTIMIZE 
ON Booking(booking_status, branch_id, booking_date DESC)
INCLUDE (booking_time, booking_type, pet_id);
GO


-- 2. Truy vấn: Thống kê hiệu suất nhân viên
SET STATISTICS TIME ON
EXEC sp_GetStaffPerformance 'B01', 2024, 'month', 10
SET STATISTICS TIME OFF
GO

-- 3. Truy vấn: Lấy dữ liệu hóa đơn
SET STATISTICS TIME ON
EXEC sp_GetRawInvoiceData
SET STATISTICS TIME OFF
GO

CREATE NONCLUSTERED INDEX IDX_INVOICE_PAID_DATE 
ON Invoice(invoice_status, created_at DESC)
INCLUDE (total_price, invoice_type, branch_id);
GO


-- 4. Truy vấn: Doanh thu bác sĩ tại chi nhánh hiện tại
SET STATISTICS TIME ON
EXEC sp_GetVetRevenueAtCurrentBranch '2024-01-01', '2024-12-31'
SET STATISTICS TIME OFF
GO

CREATE NONCLUSTERED INDEX IDX_BOOKING_STATUS_DATE 
ON Booking(booking_status, booking_date)
INCLUDE (branch_id, pet_id);
GO

-- 5. Truy vấn: Thống kê khách hàng 
SET STATISTICS TIME ON
EXEC sp_GetCustomerStatistics 'B02', 90
SET STATISTICS TIME OFF
GO

CREATE NONCLUSTERED INDEX IDX_INVOICE_BRANCH_STATUS 
ON Invoice(branch_id, invoice_status)
INCLUDE (customer_id, created_at);
GO


-- 6. Truy vấn: Phân trang Hóa đơn tổng hợp
SET STATISTICS TIME ON
EXEC sp_GetInvoicePagination 1,200, 'exam', @BranchId = 'B01', @status='pending', @StartDate = '01/01/2024', @EndDate='01/01/2025'
-- EXEC sp_GetInvoicePagination 1, 200,'exam', @SearchText=N'Huy', @BranchId='B02', @status='confirmed', @startDate = '01/01/2023', @EndDate='01/01/2024'
SET STATISTICS TIME OFF
GO

CREATE NONCLUSTERED INDEX IDX_INVOICE_PAGINATION_MAIN
ON Invoice(invoice_type, created_at DESC)
INCLUDE (invoice_status, total_price, customer_id, staff_id, branch_id);

--CREATE NONCLUSTERED INDEX IDX_CUSTOMER_SEARCH ON Customer(full_name) INCLUDE(customer_id);
--CREATE NONCLUSTERED INDEX IDX_STAFF_SEARCH ON Staff(full_name) INCLUDE(staff_id);
GO


-- 7. Truy vấn: Tìm kiếm khách hàng theo SĐT
SET STATISTICS TIME ON
EXEC sp_FindCustomerByPhone '0795021504'
SET STATISTICS TIME OFF
GO

CREATE UNIQUE NONCLUSTERED INDEX IX_Customer_Phone 
ON Customer(phone_number) 
INCLUDE(full_name, customer_id);
GO