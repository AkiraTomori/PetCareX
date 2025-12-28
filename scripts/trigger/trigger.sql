USE PetCareX
GO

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
    WHERE th.end_date IS NULL 
        AND th.branch_id <> i.branch_id
        AND th.start_date < i.start_date;
   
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

CREATE OR ALTER TRIGGER trg_Invoice_AccumulateLoyalty
ON Invoice
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF UPDATE(invoice_status)
    BEGIN
        UPDATE ca
        SET ca.loyalty = ca.loyalty + (i.total_price / 50000)
        FROM CustomerAccount ca
        JOIN Customer c ON ca.account_id = c.account_id
        JOIN inserted i ON c.customer_id = i.customer_id
        JOIN deleted d ON i.invoice_id = d.invoice_id
        WHERE i.invoice_status = 'paid'       
          AND d.invoice_status <> 'paid'    
          AND i.total_price IS NOT NULL      
          AND i.total_price >= 50000;     
    END
END;

GO
CREATE OR ALTER TRIGGER trg_Invoice_DeductStock_OnPaid
ON Invoice
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF UPDATE(invoice_status)
    BEGIN
        UPDATE pb
        SET pb.stock = pb.stock - pid.quantity
        FROM ProductBranch pb
        JOIN ProductInvoiceDetail pid ON pb.product_id = pid.product_id
        JOIN inserted i ON pid.invoice_id = i.invoice_id
        WHERE i.invoice_status = 'paid'
          AND i.branch_id = pb.branch_id 
          AND pid.invoice_id IN (SELECT invoice_id FROM inserted);

        UPDATE vb
        SET vb.stock = vb.stock - 1
        FROM VaccineBranch vb
        JOIN InoculationSingleDetail isd ON vb.vaccine_id = isd.vaccine_id
        JOIN inserted i ON isd.invoice_id = i.invoice_id
        WHERE i.invoice_status = 'paid'
          AND i.branch_id = vb.branch_id
          AND isd.invoice_id IN (SELECT invoice_id FROM inserted);

        UPDATE vb
        SET vb.stock = vb.stock - 1
        FROM VaccineBranch vb
        JOIN VaccinePackageItem vpi ON vb.vaccine_id = vpi.vaccine_id 
        JOIN InoculationPackageDetail ipd ON vpi.vaccine_package_id = ipd.vaccine_package_id 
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

    SELECT @Total = @Total + ISNULL(SUM(p.product_price * pid.quantity), 0)
    FROM ProductInvoiceDetail pid
    JOIN Product p ON pid.product_id = p.product_id
    WHERE pid.invoice_id = @invoice_id;

    SELECT @Total = @Total + ISNULL(SUM(et.exam_price), 0)
    FROM MedicalExaminationInvoiceDetail meid
    JOIN ExaminationType et ON meid.exam_type_id = et.exam_type_id
    WHERE meid.invoice_id = @invoice_id;

    SELECT @Total = @Total + ISNULL(SUM(v.unit_price), 0)
    FROM InoculationSingleDetail isd
    JOIN Vaccine v ON isd.vaccine_id = v.vaccine_id
    WHERE isd.invoice_id = @invoice_id;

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
    DECLARE @AffectedInvoices TABLE (id INT);
    INSERT INTO @AffectedInvoices
    SELECT invoice_id FROM inserted UNION SELECT invoice_id FROM deleted;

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

    IF UPDATE(invoice_status)
    BEGIN
        DECLARE @customer_id INT;
        DECLARE @account_id INT;
        DECLARE @current_year DATE = CAST(GETDATE() AS DATE); 
        DECLARE @current_year_int INT = YEAR(GETDATE());
        DECLARE @total_spent DECIMAL(15, 2);
        
        DECLARE @new_rank_id VARCHAR(10);
        DECLARE @new_rank_threshold INT;
        DECLARE @current_max_threshold INT;

        DECLARE cur_customer CURSOR FOR 
            SELECT i.customer_id, c.account_id
            FROM inserted i
            JOIN Customer c ON i.customer_id = c.customer_id
            WHERE i.invoice_status = 'paid';

        OPEN cur_customer;
        FETCH NEXT FROM cur_customer INTO @customer_id, @account_id;

        WHILE @@FETCH_STATUS = 0
        BEGIN
            SELECT @total_spent = ISNULL(SUM(total_price), 0)
            FROM Invoice
            WHERE customer_id = @customer_id
              AND invoice_status = 'paid'
              AND YEAR(created_at) = @current_year_int;

            SELECT TOP 1 
                @new_rank_id = membership_id, 
                @new_rank_threshold = achieve_threshold_year
            FROM Membership
            WHERE achieve_threshold_year <= @total_spent
            ORDER BY achieve_threshold_year DESC; 

            SET @current_max_threshold = 0;
            
            SELECT TOP 1 @current_max_threshold = m.achieve_threshold_year
            FROM MembershipHistory mh
            JOIN Membership m ON mh.membership_id = m.membership_id
            WHERE mh.account_id = @account_id
              AND YEAR(mh.year) = @current_year_int
            ORDER BY m.achieve_threshold_year DESC;

            IF @new_rank_id IS NOT NULL 
               AND (@new_rank_threshold > @current_max_threshold)
            BEGIN
                IF NOT EXISTS (
                    SELECT 1 FROM MembershipHistory 
                    WHERE membership_id = @new_rank_id 
                      AND account_id = @account_id 
                      AND year = @current_year
                )
                BEGIN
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

GO
CREATE OR ALTER TRIGGER trg_Booking_Confirm_Exam_Only
ON Booking
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @booking_id INT, @customer_id INT, @branch_id VARCHAR(10);
    DECLARE @new_invoice_id INT;
    DECLARE @new_status VARCHAR(20), @old_status VARCHAR(20);

    DECLARE cur_exam CURSOR FOR 
        SELECT i.booking_id, p.customer_id, i.branch_id, i.booking_status, d.booking_status
        FROM inserted i
        JOIN deleted d ON i.booking_id = d.booking_id
        JOIN Pet p ON i.pet_id = p.pet_id
        WHERE i.booking_type = 'exam' 
          AND i.booking_status <> d.booking_status;

    OPEN cur_exam;
    FETCH NEXT FROM cur_exam INTO @booking_id, @customer_id, @branch_id, @new_status, @old_status;

    WHILE @@FETCH_STATUS = 0
    BEGIN
        IF @new_status = 'confirmed' AND @old_status <> 'confirmed'
        BEGIN
            INSERT INTO Invoice (created_at, invoice_status, total_price, invoice_type, customer_id, branch_id)
            VALUES (GETDATE(), 'pending', 0, 'exam', @customer_id, @branch_id);

            SET @new_invoice_id = SCOPE_IDENTITY();


            INSERT INTO MedicalExaminationInvoiceDetail (invoice_id, no, exam_type_id)
            SELECT @new_invoice_id, 1, me.exam_type_id
            FROM MedicalExamination me
            WHERE me.booking_id = @booking_id;

            EXEC sp_UpdateInvoiceTotal @new_invoice_id;
        END

        ELSE IF @new_status = 'cancelled' AND @old_status = 'confirmed'
        BEGIN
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


CREATE OR ALTER TRIGGER trg_Booking_Confirm_Inoculation
ON Booking
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF NOT UPDATE(booking_status) RETURN;

    DECLARE
        @booking_id INT,
        @pet_id INT,
        @customer_id INT,
        @branch_id VARCHAR(10),
        @new_status NVARCHAR(20),
        @old_status NVARCHAR(20),
        @pkg_id VARCHAR(10),
        @invoice_id INT,
        @vaccine_id INT,
        @booking_action VARCHAR(20);

    DECLARE cur CURSOR LOCAL FAST_FORWARD FOR
        SELECT  i.booking_id,
                i.pet_id,
                p.customer_id,
                i.branch_id,
                i.booking_status,
                d.booking_status,
                i.booking_action    
        FROM inserted i
        JOIN deleted  d ON d.booking_id = i.booking_id
        JOIN Pet      p ON p.pet_id     = i.pet_id
        WHERE i.booking_type = 'inoculation'
          AND ISNULL(i.booking_status,'') <> ISNULL(d.booking_status,'');

    OPEN cur;
    FETCH NEXT FROM cur INTO @booking_id, @pet_id, @customer_id, @branch_id, @new_status, @old_status, @booking_action;

    WHILE @@FETCH_STATUS = 0
    BEGIN
        IF (@new_status = 'confirmed' AND @old_status <> 'confirmed')
        BEGIN
            SELECT @pkg_id = bp.vaccine_package_id
            FROM BookingPackage bp
            WHERE bp.booking_id = @booking_id;

            IF (@pkg_id IS NOT NULL)
            BEGIN
                SELECT TOP 1 @vaccine_id = vi.vaccine_id
                FROM VaccineInoculation vi
                WHERE vi.booking_id = @booking_id;

                IF (@vaccine_id IS NULL)
                    THROW 50000, N'Booking gói thiếu VaccineInoculation (vaccine_id).', 1;

                IF NOT EXISTS (
                    SELECT 1 FROM VaccinePackageItem
                    WHERE vaccine_package_id = @pkg_id AND vaccine_id = @vaccine_id
                )
                    THROW 50001, N'Vaccine được chọn không thuộc gói đã chọn.', 1;

                IF (@booking_action = 'buy')
                BEGIN
                    INSERT INTO Invoice(created_at, invoice_status, total_price, invoice_type, customer_id, branch_id)
                    VALUES (SYSUTCDATETIME(), 'pending', 0, 'inoculation', @customer_id, @branch_id);

                    SET @invoice_id = SCOPE_IDENTITY();

                    INSERT INTO InoculationPackageDetail(invoice_id, no, vaccine_package_id)
                    VALUES (@invoice_id, 1, @pkg_id);

                    INSERT INTO InoculationPackageShot(invoice_id, no, vaccine_package_id, vaccine_id, pet_id, booking_id)
                    SELECT @invoice_id, 1, @pkg_id, vpi.vaccine_id, @pet_id, NULL
                    FROM VaccinePackageItem vpi
                    WHERE vpi.vaccine_package_id = @pkg_id;

                    EXEC sp_UpdateInvoiceTotal @invoice_id;

                    UPDATE InoculationPackageShot
                    SET booking_id = @booking_id
                    WHERE invoice_id = @invoice_id
                      AND no = 1
                      AND pet_id = @pet_id
                      AND vaccine_package_id = @pkg_id
                      AND vaccine_id = @vaccine_id
                      AND booking_id IS NULL;

                    IF (@@ROWCOUNT = 0)
                        THROW 50002, N'Không gắn được booking vào mũi trong gói (mũi không tồn tại).', 1;
                END
                ELSE
                BEGIN
                    SET @invoice_id = NULL;

                    SELECT TOP 1 @invoice_id = ips.invoice_id
                    FROM InoculationPackageShot ips
                    JOIN Invoice i ON i.invoice_id = ips.invoice_id
                    WHERE i.invoice_type = 'inoculation'
                      AND i.invoice_status IN ('pending','paid')
                      AND ips.pet_id = @pet_id
                      AND ips.vaccine_package_id = @pkg_id
                      AND ips.vaccine_id = @vaccine_id
                      AND ips.booking_id IS NULL
                    ORDER BY i.created_at ASC, i.invoice_id ASC;  

                    IF (@invoice_id IS NULL)
                        THROW 50003, N'Không còn mũi tương ứng trong các gói đã mua (hoặc chưa mua gói).', 1;

                    UPDATE InoculationPackageShot
                    SET booking_id = @booking_id
                    WHERE invoice_id = @invoice_id
                      AND no = 1
                      AND pet_id = @pet_id
                      AND vaccine_package_id = @pkg_id
                      AND vaccine_id = @vaccine_id
                      AND booking_id IS NULL;

                    IF (@@ROWCOUNT = 0)
                        THROW 50004, N'Không gắn được booking vào mũi trong gói (slot đã bị dùng).', 1;
                END
            END
            ELSE
            BEGIN
                DECLARE @invoice_single INT;

                INSERT INTO Invoice(created_at, invoice_status, total_price, invoice_type, customer_id, branch_id)
                VALUES (SYSUTCDATETIME(), 'pending', 0, 'inoculation', @customer_id, @branch_id);

                SET @invoice_single = SCOPE_IDENTITY();

                INSERT INTO InoculationSingleDetail(invoice_id, no, vaccine_id)
                SELECT @invoice_single,
                       ROW_NUMBER() OVER (ORDER BY vaccine_id),
                       vaccine_id
                FROM VaccineInoculation
                WHERE booking_id = @booking_id;

                EXEC sp_UpdateInvoiceTotal @invoice_single;
            END
        END
        ELSE IF (@new_status = 'cancelled' AND @old_status = 'confirmed')
        BEGIN
            UPDATE InoculationPackageShot
            SET booking_id = NULL
            WHERE booking_id = @booking_id;
        END

        FETCH NEXT FROM cur INTO @booking_id, @pet_id, @customer_id, @branch_id, @new_status, @old_status, @booking_action;
    END

    CLOSE cur;
    DEALLOCATE cur;
END
GO



