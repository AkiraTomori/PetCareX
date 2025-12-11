USE PetCareX
GO


------------------------------------------------------------
-- XÓA CÁC TRIGGER CŨ (NẾU CÓ)
------------------------------------------------------------
-- 1. Xóa Trigger Role
DROP TRIGGER IF EXISTS trg_AutoID_Role;

-- 2. Xóa Trigger Membership
DROP TRIGGER IF EXISTS trg_AutoID_Membership;

-- 3. Xóa Trigger Species
DROP TRIGGER IF EXISTS trg_AutoID_Species;

-- 4. Xóa Trigger Service
DROP TRIGGER IF EXISTS trg_AutoID_Service;

-- 5. Xóa Trigger Branch
DROP TRIGGER IF EXISTS trg_AutoID_Branch;

-- 6. Xóa Trigger Disease
DROP TRIGGER IF EXISTS trg_AutoID_Disease;

-- 7. Xóa Trigger ExaminationType
DROP TRIGGER IF EXISTS trg_AutoID_ExaminationType;

-- 8. Xóa Trigger VaccinePackage
DROP TRIGGER IF EXISTS trg_AutoID_VaccinePackage;

-- 9. Xóa Trigger TransferHistory
DROP TRIGGER IF EXISTS trg_TranferHistory_AutoUpdateManager;

-- 10. Xóa Trigger Invoice
DROP TRIGGER IF EXISTS trg_Invoice_AccumulateLoyalty;

-- 11. Xóa Trigger Invoice Deduct Stock
DROP TRIGGER IF EXISTS trg_Invoice_DeductStock_OnPaid


DROP PROCEDURE IF EXISTS sp_UpdateInvoiceTotal

-- 12. Xóa Trigger Auto Total cho các bảng chi tiết
DROP TRIGGER IF EXISTS trg_AutoTotal_Product

-- 13. Xóa Trigger Auto Total cho các bảng chi tiết
DROP TRIGGER IF EXISTS trg_AutoTotal_Exam

-- 14. Xóa Trigger Auto Total cho các bảng chi tiết
DROP TRIGGER IF EXISTS trg_AutoTotal_SingleShot

-- 15. Xóa Trigger Auto Total cho các bảng chi tiết
DROP TRIGGER IF EXISTS trg_AutoTotal_Package

DROP TRIGGER IF EXISTS trg_Invoice_AutoInsertHistoryRank
GO

------------------------------------------------------------
-- 1. TRIGGER CHO ROLE (Prefix: R) - 1 ký tự
------------------------------------------------------------
CREATE OR ALTER TRIGGER trg_AutoID_Role
ON Role
INSTEAD OF INSERT
AS
BEGIN
    DECLARE @MaxID INT;
    -- Lấy số lớn nhất sau chữ 'R' (Bắt đầu lấy từ ký tự thứ 2)
    SELECT @MaxID = ISNULL(MAX(CAST(SUBSTRING(role_id, 2, LEN(role_id)) AS INT)), 0)
    FROM Role;

    INSERT INTO Role
        (role_id, role_name, role_code, role_description)
    SELECT
        'R' + RIGHT('00' + CAST(@MaxID + ROW_NUMBER() OVER(ORDER BY (SELECT 1)) AS VARCHAR), 2),
        role_name, role_code, role_description
    FROM inserted;
END;
GO

------------------------------------------------------------
-- 2. TRIGGER CHO MEMBERSHIP (Prefix: MS) - 2 ký tự
------------------------------------------------------------
CREATE OR ALTER TRIGGER trg_AutoID_Membership
ON Membership
INSTEAD OF INSERT
AS
BEGIN
    DECLARE @MaxID INT;
    -- Lấy số lớn nhất sau chữ 'MS' (Bắt đầu lấy từ ký tự thứ 3)
    SELECT @MaxID = ISNULL(MAX(CAST(SUBSTRING(membership_id, 3, LEN(membership_id)) AS INT)), 0)
    FROM Membership;

    INSERT INTO Membership
        (membership_id, membership_type, achieve_threshold_year, retain_threshold_year)
    SELECT
        'MS' + RIGHT('00' + CAST(@MaxID + ROW_NUMBER() OVER(ORDER BY (SELECT 1)) AS VARCHAR), 2),
        membership_type, achieve_threshold_year, retain_threshold_year
    FROM inserted;
END;
GO

------------------------------------------------------------
-- 3. TRIGGER CHO SPECIES (Prefix: SP) - 2 ký tự
------------------------------------------------------------
CREATE OR ALTER TRIGGER trg_AutoID_Species
ON Species
INSTEAD OF INSERT
AS
BEGIN
    DECLARE @MaxID INT;
    -- Lấy số lớn nhất sau chữ 'SP'
    SELECT @MaxID = ISNULL(MAX(CAST(SUBSTRING(species_id, 3, LEN(species_id)) AS INT)), 0)
    FROM Species;

    INSERT INTO Species
        (species_id, species_name, species_description)
    SELECT
        'SP' + RIGHT('00' + CAST(@MaxID + ROW_NUMBER() OVER(ORDER BY (SELECT 1)) AS VARCHAR), 2),
        species_name, species_description
    FROM inserted;
END;
GO

------------------------------------------------------------
-- 4. TRIGGER CHO SERVICE (Prefix: SV) - 2 ký tự
------------------------------------------------------------
CREATE OR ALTER TRIGGER trg_AutoID_Service
ON Service
INSTEAD OF INSERT
AS
BEGIN
    DECLARE @MaxID INT;
    -- Lấy số lớn nhất sau chữ 'SV'
    SELECT @MaxID = ISNULL(MAX(CAST(SUBSTRING(service_id, 3, LEN(service_id)) AS INT)), 0)
    FROM Service;

    INSERT INTO Service
        (service_id, service_name, service_status, service_description)
    SELECT
        'SV' + RIGHT('00' + CAST(@MaxID + ROW_NUMBER() OVER(ORDER BY (SELECT 1)) AS VARCHAR), 2),
        service_name, service_status, service_description
    FROM inserted;
END;
GO

------------------------------------------------------------
-- 5. TRIGGER CHO BRANCH (Prefix: BR) - 2 ký tự
------------------------------------------------------------
CREATE OR ALTER TRIGGER trg_AutoID_Branch
ON Branch
INSTEAD OF INSERT
AS
BEGIN
    DECLARE @MaxID INT;
    -- Lấy số lớn nhất sau chữ 'BR'
    SELECT @MaxID = ISNULL(MAX(CAST(SUBSTRING(branch_id, 3, LEN(branch_id)) AS INT)), 0)
    FROM Branch;

    INSERT INTO Branch
        (branch_id, branch_name, address, phone_number, branch_status, open_time, close_time)
    SELECT
        'BR' + RIGHT('00' + CAST(@MaxID + ROW_NUMBER() OVER(ORDER BY (SELECT 1)) AS VARCHAR), 2),
        branch_name, address, phone_number, branch_status, open_time, close_time
    FROM inserted;
END;
GO

------------------------------------------------------------
-- 6. TRIGGER CHO DISEASE (Prefix: DI) - 2 ký tự
------------------------------------------------------------
CREATE OR ALTER TRIGGER trg_AutoID_Disease
ON Disease
INSTEAD OF INSERT
AS
BEGIN
    DECLARE @MaxID INT;
    -- Lấy số lớn nhất sau chữ 'DI'
    SELECT @MaxID = ISNULL(MAX(CAST(SUBSTRING(disease_id, 3, LEN(disease_id)) AS INT)), 0)
    FROM Disease;

    INSERT INTO Disease
        (disease_id, disease_name, disease_description)
    SELECT
        'DI' + RIGHT('00' + CAST(@MaxID + ROW_NUMBER() OVER(ORDER BY (SELECT 1)) AS VARCHAR), 2),
        disease_name, disease_description
    FROM inserted;
END;
GO

------------------------------------------------------------
-- 7. TRIGGER CHO EXAMINATION TYPE (Prefix: ET) - 2 ký tự
------------------------------------------------------------
CREATE OR ALTER TRIGGER trg_AutoID_ExaminationType
ON ExaminationType
INSTEAD OF INSERT
AS
BEGIN
    DECLARE @MaxID INT;
    -- Lấy số lớn nhất sau chữ 'ET'
    SELECT @MaxID = ISNULL(MAX(CAST(SUBSTRING(exam_type_id, 3, LEN(exam_type_id)) AS INT)), 0)
    FROM ExaminationType;

    INSERT INTO ExaminationType
        (exam_type_id, exam_type_name, exam_type_code, exam_price)
    SELECT
        'ET' + RIGHT('00' + CAST(@MaxID + ROW_NUMBER() OVER(ORDER BY (SELECT 1)) AS VARCHAR), 2),
        exam_type_name, exam_type_code, exam_price
    FROM inserted;
END;
GO

------------------------------------------------------------
-- 8. TRIGGER CHO VACCINE PACKAGE (Prefix: VP) - 2 ký tự
------------------------------------------------------------
CREATE OR ALTER TRIGGER trg_AutoID_VaccinePackage
ON VaccinePackage
INSTEAD OF INSERT
AS
BEGIN
    DECLARE @MaxID INT;
    -- Lấy số lớn nhất sau chữ 'VP'
    SELECT @MaxID = ISNULL(MAX(CAST(SUBSTRING(vaccine_package_id, 3, LEN(vaccine_package_id)) AS INT)), 0)
    FROM VaccinePackage;

    INSERT INTO VaccinePackage
        (vaccine_package_id, vaccine_package_name, vaccine_package_discount)
    SELECT
        'VP' + RIGHT('00' + CAST(@MaxID + ROW_NUMBER() OVER(ORDER BY (SELECT 1)) AS VARCHAR), 2),
        vaccine_package_name, vaccine_package_discount
    FROM inserted;
END;
GO

-- 9. TRIGGER CHO TRANSFER HISTORY
CREATE OR ALTER TRIGGER trg_TransferHistory_AutoUpdateManager
ON TransferHistory
AFTER INSERT
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE th
    SET end_date = i.start_date
    FROM TransferHistory th
        JOIN inserted i ON th.staff_id = i.staff_id
    WHERE th.end_date IS NULL -- Chỉ đóng những dòng đang mở (đang làm việc)
        AND th.branch_id <> i.branch_id -- Khác chi nhánh mới (để tránh update chính dòng vừa insert)
        AND th.start_date < i.start_date;
    -- Đảm bảo update dòng quá khứ

    -- BƯỚC 2: Kiểm tra nếu người di chuyển là Quản lý thì "thả" nhân viên cấp dưới ra
    -- Logic: Nếu Staff_ID vừa chuyển đi đang nằm trong cột manage_id của người khác -> Set về NULL
    IF EXISTS (SELECT 1
    FROM Staff
    WHERE manage_id IN (SELECT staff_id
    FROM inserted))
    BEGIN
        UPDATE Staff
        SET manage_id = NULL
        WHERE manage_id IN (SELECT staff_id
        FROM inserted);
    END
END;
GO

-- 10. TRIGGER CHO INVOICE - CỘNG ĐIỂM THƯỜNG XUYÊN KHI THANH TOÁN
CREATE OR ALTER TRIGGER trg_Invoice_AccumulateLoyalty
ON Invoice
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    -- Kiểm tra xem trạng thái hóa đơn có thay đổi hay không
    IF UPDATE(invoice_status)
    BEGIN
        -- Thực hiện cộng điểm
        UPDATE ca
        SET ca.loyalty = ca.loyalty + (i.total_price / 50000)
        FROM CustomerAccount ca
        JOIN Customer c ON ca.account_id = c.account_id
        JOIN inserted i ON c.customer_id = i.customer_id
        JOIN deleted d ON i.invoice_id = d.invoice_id
        WHERE i.invoice_status = 'paid'       -- Trạng thái mới là PAID
          AND d.invoice_status <> 'paid'      -- Trạng thái cũ KHÔNG PHẢI là PAID (tránh cộng trùng)
          AND i.total_price IS NOT NULL       -- Đảm bảo có tiền để tính
          AND i.total_price >= 50000;         -- Tối thiểu 50k mới có điểm
    END
END;
GO
CREATE OR ALTER TRIGGER trg_Invoice_DeductStock_OnPaid
ON Invoice
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    -- Chỉ chạy khi trạng thái chuyển sang 'paid'
    IF UPDATE(invoice_status)
    BEGIN
        -- =======================================================
        -- 1. TRỪ KHO SẢN PHẨM (Product)
        -- =======================================================
        UPDATE pb
        SET pb.stock = pb.stock - pid.quantity
        FROM ProductBranch pb
        JOIN ProductInvoiceDetail pid ON pb.product_id = pid.product_id
        JOIN inserted i ON pid.invoice_id = i.invoice_id
        WHERE i.invoice_status = 'paid'
          AND i.branch_id = pb.branch_id -- Đúng chi nhánh
          AND pid.invoice_id IN (SELECT invoice_id FROM inserted);

        -- =======================================================
        -- 2. TRỪ KHO VẮC-XIN (Tiêm lẻ - Single Shot)
        -- Lưu ý: Bảng InoculationSingleDetail không có cột quantity, mặc định là 1 mũi/dòng
        -- =======================================================
        UPDATE vb
        SET vb.stock = vb.stock - 1
        FROM VaccineBranch vb
        JOIN InoculationSingleDetail isd ON vb.vaccine_id = isd.vaccine_id
        JOIN inserted i ON isd.invoice_id = i.invoice_id
        WHERE i.invoice_status = 'paid'
          AND i.branch_id = vb.branch_id
          AND isd.invoice_id IN (SELECT invoice_id FROM inserted);

        -- =======================================================
        -- 3. TRỪ KHO VẮC-XIN (Tiêm Gói - Package)
        -- Logic: Tìm xem gói đó gồm những vắc-xin gì (bảng VaccinePackageItem) rồi trừ kho
        -- =======================================================
        UPDATE vb
        SET vb.stock = vb.stock - 1
        FROM VaccineBranch vb
        JOIN VaccinePackageItem vpi ON vb.vaccine_id = vpi.vaccine_id -- Lấy các vắc-xin trong gói
        JOIN InoculationPackageDetail ipd ON vpi.vaccine_package_id = ipd.vaccine_package_id -- Link tới chi tiết hóa đơn
        JOIN inserted i ON ipd.invoice_id = i.invoice_id
        WHERE i.invoice_status = 'paid'
          AND i.branch_id = vb.branch_id
          AND ipd.invoice_id IN (SELECT invoice_id FROM inserted);
          
    END
END;
GO

CREATE OR ALTER PROCEDURE sp_UpdateInvoiceTotal
    @invoice_id INT
AS
BEGIN
    DECLARE @Total DECIMAL(15, 2) = 0;

    -- 1. Cộng tiền Sản phẩm (Giá * Số lượng)
    SELECT @Total = @Total + ISNULL(SUM(p.product_price * pid.quantity), 0)
    FROM ProductInvoiceDetail pid
    JOIN Product p ON pid.product_id = p.product_id
    WHERE pid.invoice_id = @invoice_id;

    -- 2. Cộng tiền Khám bệnh (Exam Price)
    SELECT @Total = @Total + ISNULL(SUM(et.exam_price), 0)
    FROM MedicalExaminationInvoiceDetail meid
    JOIN ExaminationType et ON meid.exam_type_id = et.exam_type_id
    WHERE meid.invoice_id = @invoice_id;

    -- 3. Cộng tiền Tiêm lẻ (Unit Price)
    SELECT @Total = @Total + ISNULL(SUM(v.unit_price), 0)
    FROM InoculationSingleDetail isd
    JOIN Vaccine v ON isd.vaccine_id = v.vaccine_id
    WHERE isd.invoice_id = @invoice_id;

    -- 4. Cộng tiền Tiêm Gói (Logic: Tổng giá các mũi trong gói * (1 - % Giảm giá))
    -- Sử dụng OUTER APPLY để tính tổng giá gốc của từng gói
    SELECT @Total = @Total + ISNULL(SUM(pkg_calc.BasePrice * (1.0 - vp.vaccine_package_discount)), 0)
    FROM InoculationPackageDetail ipd
    JOIN VaccinePackage vp ON ipd.vaccine_package_id = vp.vaccine_package_id
    OUTER APPLY (
        SELECT SUM(v.unit_price) as BasePrice
        FROM VaccinePackageItem vpi
        JOIN Vaccine v ON vpi.vaccine_id = v.vaccine_id
        WHERE vpi.vaccine_package_id = ipd.vaccine_package_id
    ) pkg_calc
    WHERE ipd.invoice_id = @invoice_id;

    -- Cập nhật vào bảng Invoice
    UPDATE Invoice
    SET total_price = @Total
    WHERE invoice_id = @invoice_id;
END;
GO

CREATE OR ALTER TRIGGER trg_AutoTotal_Product
ON ProductInvoiceDetail
AFTER INSERT, UPDATE, DELETE
AS
BEGIN
    SET NOCOUNT ON;
    -- Lấy danh sách các Invoice ID bị ảnh hưởng (từ cả bảng inserted và deleted)
    DECLARE @AffectedInvoices TABLE (id INT);
    INSERT INTO @AffectedInvoices
    SELECT invoice_id FROM inserted UNION SELECT invoice_id FROM deleted;

    -- Duyệt qua từng hóa đơn để tính lại tiền
    DECLARE @id INT;
    DECLARE cur CURSOR FOR SELECT id FROM @AffectedInvoices;
    OPEN cur;
    FETCH NEXT FROM cur INTO @id;
    WHILE @@FETCH_STATUS = 0
    BEGIN
        EXEC sp_UpdateInvoiceTotal @id;
        FETCH NEXT FROM cur INTO @id;
    END
    CLOSE cur; DEALLOCATE cur;
END;
GO

CREATE OR ALTER TRIGGER trg_AutoTotal_Exam
ON MedicalExaminationInvoiceDetail
AFTER INSERT, UPDATE, DELETE
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @AffectedInvoices TABLE (id INT);
    INSERT INTO @AffectedInvoices SELECT invoice_id FROM inserted UNION SELECT invoice_id FROM deleted;

    DECLARE @id INT;
    DECLARE cur CURSOR FOR SELECT id FROM @AffectedInvoices;
    OPEN cur; FETCH NEXT FROM cur INTO @id;
    WHILE @@FETCH_STATUS = 0 BEGIN EXEC sp_UpdateInvoiceTotal @id; FETCH NEXT FROM cur INTO @id; END
    CLOSE cur; DEALLOCATE cur;
END;
GO

CREATE OR ALTER TRIGGER trg_AutoTotal_SingleShot
ON InoculationSingleDetail
AFTER INSERT, UPDATE, DELETE
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @AffectedInvoices TABLE (id INT);
    INSERT INTO @AffectedInvoices SELECT invoice_id FROM inserted UNION SELECT invoice_id FROM deleted;

    DECLARE @id INT;
    DECLARE cur CURSOR FOR SELECT id FROM @AffectedInvoices;
    OPEN cur; FETCH NEXT FROM cur INTO @id;
    WHILE @@FETCH_STATUS = 0 BEGIN EXEC sp_UpdateInvoiceTotal @id; FETCH NEXT FROM cur INTO @id; END
    CLOSE cur; DEALLOCATE cur;
END;
GO

CREATE OR ALTER TRIGGER trg_AutoTotal_Package
ON InoculationPackageDetail
AFTER INSERT, UPDATE, DELETE
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @AffectedInvoices TABLE (id INT);
    INSERT INTO @AffectedInvoices SELECT invoice_id FROM inserted UNION SELECT invoice_id FROM deleted;

    DECLARE @id INT;
    DECLARE cur CURSOR FOR SELECT id FROM @AffectedInvoices;
    OPEN cur; FETCH NEXT FROM cur INTO @id;
    WHILE @@FETCH_STATUS = 0 BEGIN EXEC sp_UpdateInvoiceTotal @id; FETCH NEXT FROM cur INTO @id; END
    CLOSE cur; DEALLOCATE cur;
END;
GO

CREATE OR ALTER TRIGGER trg_Invoice_AutoInsertHistoryRank
ON Invoice
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    -- Chỉ chạy khi hóa đơn chuyển sang trạng thái 'paid'
    IF UPDATE(invoice_status)
    BEGIN
        DECLARE @customer_id INT;
        DECLARE @account_id INT;
        DECLARE @current_year DATE = CAST(GETDATE() AS DATE); 
        DECLARE @current_year_int INT = YEAR(GETDATE());
        DECLARE @total_spent DECIMAL(15, 2);
        
        -- Biến dùng để so sánh hạng
        DECLARE @new_rank_id VARCHAR(10);
        DECLARE @new_rank_threshold INT;
        DECLARE @current_max_threshold INT;

        -- Duyệt qua danh sách khách hàng vừa thanh toán
        DECLARE cur_customer CURSOR FOR 
            SELECT i.customer_id, c.account_id
            FROM inserted i
            JOIN Customer c ON i.customer_id = c.customer_id
            WHERE i.invoice_status = 'paid';

        OPEN cur_customer;
        FETCH NEXT FROM cur_customer INTO @customer_id, @account_id;

        WHILE @@FETCH_STATUS = 0
        BEGIN
            -- 1. Tính tổng chi tiêu trong năm nay
            SELECT @total_spent = ISNULL(SUM(total_price), 0)
            FROM Invoice
            WHERE customer_id = @customer_id
              AND invoice_status = 'paid'
              AND YEAR(created_at) = @current_year_int;

            -- 2. Tìm hạng mức MỤC TIÊU mà khách xứng đáng nhận
            SELECT TOP 1 
                @new_rank_id = membership_id, 
                @new_rank_threshold = achieve_threshold_year
            FROM Membership
            WHERE achieve_threshold_year <= @total_spent
            ORDER BY achieve_threshold_year DESC; 

            -- 3. Tìm hạng mức CAO NHẤT hiện tại khách ĐANG CÓ trong lịch sử năm nay
            SET @current_max_threshold = 0;
            
            SELECT TOP 1 @current_max_threshold = m.achieve_threshold_year
            FROM MembershipHistory mh
            JOIN Membership m ON mh.membership_id = m.membership_id
            WHERE mh.account_id = @account_id
              AND YEAR(mh.year) = @current_year_int
            ORDER BY m.achieve_threshold_year DESC;

            -- 4. SO SÁNH: Nếu hạng mục tiêu cao hơn hạng đang có -> INSERT dòng mới vào History
            IF @new_rank_id IS NOT NULL 
               AND (@new_rank_threshold > @current_max_threshold)
            BEGIN
                -- Kiểm tra trùng lặp lần cuối (Primary Key: membership_id, account_id, year)
                IF NOT EXISTS (
                    SELECT 1 FROM MembershipHistory 
                    WHERE membership_id = @new_rank_id 
                      AND account_id = @account_id 
                      AND year = @current_year
                )
                BEGIN
                    -- Đây chính là hành động "Thăng hạng" và "Ghi lịch sử" cùng lúc
                    INSERT INTO MembershipHistory (membership_id, account_id, year)
                    VALUES (@new_rank_id, @account_id, @current_year);
                END
            END

            FETCH NEXT FROM cur_customer INTO @customer_id, @account_id;
        END

        CLOSE cur_customer;
        DEALLOCATE cur_customer;
    END
END;
GO

CREATE OR ALTER TRIGGER trg_Booking_Confirm_Exam_Only
ON Booking
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    -- Khai báo biến
    DECLARE @booking_id INT, @customer_id INT, @branch_id VARCHAR(10);
    DECLARE @new_invoice_id INT;
    DECLARE @new_status VARCHAR(20), @old_status VARCHAR(20);

    -- CURSOR: Chỉ lọc những Booking loại 'exam' vừa được xác nhận
    DECLARE cur_exam CURSOR FOR 
        SELECT i.booking_id, p.customer_id, i.branch_id, i.booking_status, d.booking_status
        FROM inserted i
        JOIN deleted d ON i.booking_id = d.booking_id
        JOIN Pet p ON i.pet_id = p.pet_id
        WHERE i.booking_type = 'exam' -- <--- CHỈ XỬ LÝ KHÁM BỆNH
          AND i.booking_status <> d.booking_status;

    OPEN cur_exam;
    FETCH NEXT FROM cur_exam INTO @booking_id, @customer_id, @branch_id, @new_status, @old_status;

    WHILE @@FETCH_STATUS = 0
    BEGIN
        -- TRƯỜNG HỢP 1: Xác nhận lịch (Pending -> Confirmed)
        IF @new_status = 'confirmed' AND @old_status <> 'confirmed'
        BEGIN
            -- Bước A: Tạo Hóa đơn (Header)
            INSERT INTO Invoice (created_at, invoice_status, total_price, invoice_type, customer_id, branch_id)
            VALUES (GETDATE(), 'pending', 0, 'exam', @customer_id, @branch_id);

            -- Lấy ID hóa đơn vừa tạo
            SET @new_invoice_id = SCOPE_IDENTITY();

            -- Bước B: Tự động chép dịch vụ từ Booking sang Hóa đơn
            -- Logic: Lấy từ bảng MedicalExaminationType (Nơi lưu dịch vụ lúc đặt lịch)
            INSERT INTO MedicalExaminationInvoiceDetail (invoice_id, no, exam_type_id)
            SELECT 
                @new_invoice_id, 
                ROW_NUMBER() OVER (ORDER BY exam_type_id), -- Tự đánh số thứ tự 1, 2, 3...
                exam_type_id
            FROM MedicalExaminationType
            WHERE booking_id = @booking_id;

            -- Bước C: Tính lại tổng tiền ngay lập tức
            -- Procedure này sẽ cộng giá của các dịch vụ vừa insert ở trên
            EXEC sp_UpdateInvoiceTotal @new_invoice_id;
        END

        -- TRƯỜNG HỢP 2: Hủy lịch (Confirmed -> Cancelled)
        ELSE IF @new_status = 'cancelled' AND @old_status = 'confirmed'
        BEGIN
            -- Tìm hóa đơn PENDING loại 'exam' của khách trong ngày để hủy
            UPDATE Invoice
            SET invoice_status = 'cancelled'
            WHERE customer_id = @customer_id 
              AND invoice_status = 'pending'
              AND invoice_type = 'exam'
              AND CAST(created_at AS DATE) = CAST(GETDATE() AS DATE);
        END

        FETCH NEXT FROM cur_exam INTO @booking_id, @customer_id, @branch_id, @new_status, @old_status;
    END

    CLOSE cur_exam;
    DEALLOCATE cur_exam;
END;
GO
