USE PetCareX
GO


CREATE OR ALTER PROCEDURE sp_CreateBookingExam
    @AccountId INT,
    @BranchId VARCHAR(10),
    @AppointmentDate DATE,
    @AppointmentTime TIME(0),
    @DoctorId INT,
    @PetId INT,
    @Symptoms NVARCHAR(255),
    @ServiceType VARCHAR(10)
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        BEGIN TRANSACTION;

        DECLARE @CustomerId INT;
        SELECT @CustomerId = customer_id
        FROM Customer
        WHERE account_id = @AccountId;

        IF @CustomerId IS NULL
        BEGIN
            ROLLBACK;
            SELECT 0 AS Success, NULL AS BookingId, N'Lỗi: Không tìm thấy hồ sơ khách hàng.' AS Message;
            RETURN;
        END

        IF NOT EXISTS (SELECT 1 FROM Pet WHERE pet_id = @PetId AND customer_id = @CustomerId)
        BEGIN
            ROLLBACK;
            SELECT 0 AS Success, NULL AS BookingId, N'Lỗi: Thú cưng không tồn tại hoặc không thuộc về bạn.' AS Message;
            RETURN;
        END

        -- ✅ check loại khám tồn tại
        IF NOT EXISTS (SELECT 1 FROM ExaminationType WHERE exam_type_id = @ServiceType)
        BEGIN
            ROLLBACK;
            SELECT 0 AS Success, NULL AS BookingId, N'Lỗi: Loại khám không tồn tại.' AS Message;
            RETURN;
        END

        DECLARE @BookingId INT;

        INSERT INTO Booking (booking_date, booking_time, booking_status, booking_type, pet_id, branch_id)
        VALUES (@AppointmentDate, @AppointmentTime, 'pending', 'exam', @PetId, @BranchId);

        SET @BookingId = SCOPE_IDENTITY();

        -- ✅ insert MedicalExamination kèm exam_type_id (KHÔNG dùng MedicalExaminationType nữa)
        INSERT INTO MedicalExamination (booking_id, symptom_description, staff_id, level, exam_type_id)
        VALUES (@BookingId, @Symptoms, @DoctorId, NULL, @ServiceType);

        COMMIT;

        SELECT 1 AS Success, @BookingId AS BookingId, N'Đặt lịch thành công!' AS Message;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK;
        SELECT 0 AS Success, NULL AS BookingId, ERROR_MESSAGE() AS Message;
    END CATCH
END

GO

CREATE OR ALTER PROCEDURE sp_CreateBookingInoculate
    @AccountId INT,
    @BranchId VARCHAR(10),
    @AppointmentDate DATE,
    @AppointmentTime TIME(0),
    @PetId INT,
    @VaccineId INT,
    @VaccinePackageId VARCHAR(10) = NULL,   -- << thêm
    @BookingType NVARCHAR(20) = 'inoculation'
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        BEGIN TRANSACTION;

        DECLARE @CustomerId INT;
        SELECT @CustomerId = customer_id
        FROM Customer
        WHERE account_id = @AccountId;

        IF @CustomerId IS NULL
        BEGIN
            ROLLBACK;
            SELECT 0 AS Success, NULL AS BookingId, N'Không tìm thấy hồ sơ khách hàng.' AS Message;
            RETURN;
        END

        IF NOT EXISTS (SELECT 1 FROM Pet WHERE pet_id = @PetId AND customer_id = @CustomerId)
        BEGIN
            ROLLBACK;
            SELECT 0 AS Success, NULL AS BookingId, N'Thú cưng không tồn tại hoặc không thuộc về bạn.' AS Message;
            RETURN;
        END

        IF NOT EXISTS (SELECT 1 FROM Vaccine WHERE vaccine_id = @VaccineId)
        BEGIN
            ROLLBACK;
            SELECT 0 AS Success, NULL AS BookingId, N'Vaccine không tồn tại.' AS Message;
            RETURN;
        END

        -- nếu đặt gói: check gói tồn tại & vaccine nằm trong gói
        IF @VaccinePackageId IS NOT NULL
        BEGIN
            IF NOT EXISTS (SELECT 1 FROM VaccinePackage WHERE vaccine_package_id = @VaccinePackageId)
            BEGIN
                ROLLBACK;
                SELECT 0 AS Success, NULL AS BookingId, N'Gói vaccine không tồn tại.' AS Message;
                RETURN;
            END

            IF NOT EXISTS (
                SELECT 1
                FROM VaccinePackageItem
                WHERE vaccine_package_id = @VaccinePackageId
                  AND vaccine_id = @VaccineId
            )
            BEGIN
                ROLLBACK;
                SELECT 0 AS Success, NULL AS BookingId, N'Mũi chọn không thuộc gói này.' AS Message;
                RETURN;
            END
        END

        DECLARE @BookingId INT;

        INSERT INTO Booking (booking_date, booking_time, booking_status, booking_type, pet_id, branch_id)
        VALUES (@AppointmentDate, @AppointmentTime, 'pending', @BookingType, @PetId, @BranchId);

        SET @BookingId = SCOPE_IDENTITY();

        -- ✅ BẮT BUỘC: tạo Inoculation trước để thỏa FK
        IF NOT EXISTS (SELECT 1 FROM Inoculation WHERE booking_id = @BookingId)
        BEGIN
            INSERT INTO Inoculation (booking_id, staff_id)
            VALUES (@BookingId, NULL);
        END

        -- ✅ rồi mới được lưu vaccine của booking
        INSERT INTO VaccineInoculation (booking_id, vaccine_id)
        VALUES (@BookingId, @VaccineId);


        -- nếu là gói lần đầu => ghi dấu vào BookingPackage
        IF @VaccinePackageId IS NOT NULL
        BEGIN
            INSERT INTO BookingPackage (booking_id, vaccine_package_id)
            VALUES (@BookingId, @VaccinePackageId);
        END

        COMMIT;

        SELECT 1 AS Success, @BookingId AS BookingId, N'Đặt lịch tiêm thành công!' AS Message;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK;
        SELECT 0 AS Success, NULL AS BookingId, ERROR_MESSAGE() AS Message;
    END CATCH
END
GO



GO
CREATE OR ALTER PROCEDURE sp_GetBookingList
    @Page INT = 1,
    @Limit INT = 10,
    @Status VARCHAR(20) = NULL,
    @BranchId VARCHAR(10) = NULL,
    @Date DATE = NULL,
    @Keyword NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @Offset INT = (@Page - 1) * @Limit;

    SELECT 
        B.booking_id,
        B.booking_date,
        
        -- [SỬA DÒNG NÀY]: Ép kiểu sang chuỗi HH:mm (VARCHAR(5))
        CONVERT(VARCHAR(5), B.booking_time, 108) AS booking_time,
        
        B.booking_status,
        B.booking_type,
        P.pet_name,
        S.species_name,
        C.full_name AS customer_name,
        C.phone_number AS customer_phone,
        BR.branch_name,
        ST.full_name AS doctor_name,
        ME.symptom_description,
        (SELECT STRING_AGG(V.vaccine_name, ', ') 
         FROM VaccineInoculation VI
         JOIN Vaccine V ON VI.vaccine_id = V.vaccine_id
         WHERE VI.booking_id = B.booking_id) AS vaccine_name

    FROM Booking B
    LEFT JOIN Pet P ON B.pet_id = P.pet_id
    LEFT JOIN Species S ON P.species_id = S.species_id
    LEFT JOIN Customer C ON P.customer_id = C.customer_id
    LEFT JOIN Branch BR ON B.branch_id = BR.branch_id
    LEFT JOIN MedicalExamination ME ON B.booking_id = ME.booking_id
    LEFT JOIN Inoculation I ON B.booking_id = I.booking_id
    LEFT JOIN Staff ST ON ST.staff_id = COALESCE(ME.staff_id, I.staff_id)

    WHERE 
        (@Status IS NULL OR B.booking_status = @Status)
        AND (@BranchId IS NULL OR B.branch_id = @BranchId)
        AND (@Date IS NULL OR B.booking_date = @Date)
        AND (@Keyword IS NULL OR 
             C.full_name LIKE N'%' + @Keyword + '%' OR 
             C.phone_number LIKE '%' + @Keyword + '%' OR
             P.pet_name LIKE N'%' + @Keyword + '%')

    ORDER BY B.booking_date DESC, B.booking_time DESC 
    OFFSET @Offset ROWS FETCH NEXT @Limit ROWS ONLY;

    SELECT COUNT(*) AS Total
    FROM Booking B
    LEFT JOIN Pet P ON B.pet_id = P.pet_id
    LEFT JOIN Customer C ON P.customer_id = C.customer_id
    WHERE 
        (@Status IS NULL OR B.booking_status = @Status)
        AND (@BranchId IS NULL OR B.branch_id = @BranchId)
        AND (@Date IS NULL OR B.booking_date = @Date)
        AND (@Keyword IS NULL OR 
             C.full_name LIKE N'%' + @Keyword + '%' OR 
             C.phone_number LIKE '%' + @Keyword + '%' OR
             P.pet_name LIKE N'%' + @Keyword + '%');
END;
GO

CREATE OR ALTER PROCEDURE sp_GetBookingDetail
    @BookingId INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        B.booking_id,
        B.booking_date,
        CONVERT(VARCHAR(5), B.booking_time, 108) AS booking_time,
        B.booking_status,
        B.booking_type,

        P.pet_name,
        S.species_name,
        P.breed,
        P.gender AS pet_gender,

        C.full_name AS customer_name,
        C.phone_number AS customer_phone,

        BR.branch_name,
        BR.branch_id,

        ST.full_name AS doctor_name,

        ME.symptom_description,

        (SELECT STRING_AGG(V.vaccine_name, ', ')
         FROM VaccineInoculation VI
         JOIN Vaccine V ON VI.vaccine_id = V.vaccine_id
         WHERE VI.booking_id = B.booking_id) AS vaccine_names,

        -- ✅ dịch vụ khám (1 cái thôi)
        ET.exam_type_name AS exam_services

    FROM Booking B
    LEFT JOIN Pet P ON B.pet_id = P.pet_id
    LEFT JOIN Species S ON P.species_id = S.species_id
    LEFT JOIN Customer C ON P.customer_id = C.customer_id
    LEFT JOIN Branch BR ON B.branch_id = BR.branch_id
    LEFT JOIN MedicalExamination ME ON B.booking_id = ME.booking_id
    LEFT JOIN ExaminationType ET ON ME.exam_type_id = ET.exam_type_id
    LEFT JOIN Staff ST ON ME.staff_id = ST.staff_id
    WHERE B.booking_id = @BookingId;
END
GO


CREATE OR ALTER PROCEDURE sp_CreateBookingInoculate_Single
    @AccountId INT,
    @BranchId VARCHAR(10),
    @AppointmentDate DATE,
    @AppointmentTime TIME(0),
    @PetId INT,
    @VaccineId INT,
    @BookingType NVARCHAR(20) = 'inoculation'
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        BEGIN TRANSACTION;

        DECLARE @CustomerId INT;
        SELECT @CustomerId = customer_id
        FROM Customer
        WHERE account_id = @AccountId;

        IF @CustomerId IS NULL
        BEGIN
            ROLLBACK;
            SELECT 0 AS Success, NULL AS BookingId, N'Không tìm thấy hồ sơ khách hàng.' AS Message;
            RETURN;
        END

        IF NOT EXISTS (SELECT 1 FROM Pet WHERE pet_id = @PetId AND customer_id = @CustomerId)
        BEGIN
            ROLLBACK;
            SELECT 0 AS Success, NULL AS BookingId, N'Thú cưng không tồn tại hoặc không thuộc về bạn.' AS Message;
            RETURN;
        END

        IF NOT EXISTS (SELECT 1 FROM Vaccine WHERE vaccine_id = @VaccineId)
        BEGIN
            ROLLBACK;
            SELECT 0 AS Success, NULL AS BookingId, N'Vaccine không tồn tại.' AS Message;
            RETURN;
        END

        DECLARE @BookingId INT;

        INSERT INTO Booking (booking_date, booking_time, booking_status, booking_type, pet_id, branch_id)
        VALUES (@AppointmentDate, @AppointmentTime, 'pending', @BookingType, @PetId, @BranchId);

        SET @BookingId = SCOPE_IDENTITY();

        -- ✅ Ở đây tạm thời KHÔNG insert VaccineInoculation để tránh vướng FK Inoculation.staff_id NOT NULL
        -- Nếu bạn muốn lưu vaccine của booking mũi lẻ ngay, mình sẽ giúp bạn chốt 1 hướng xử lý FK.

        COMMIT;

        SELECT 1 AS Success, @BookingId AS BookingId, N'Đặt lịch tiêm (mũi lẻ) thành công!' AS Message;

    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK;
        SELECT 0 AS Success, NULL AS BookingId, ERROR_MESSAGE() AS Message;
    END CATCH
END
GO

CREATE OR ALTER PROCEDURE sp_CreateBookingPackage_FirstShot
    @AccountId INT,
    @BranchId VARCHAR(10),
    @AppointmentDate DATE,
    @AppointmentTime TIME(0),
    @PetId INT,
    @VaccinePackageId VARCHAR(10),
    @BookingType NVARCHAR(20) = 'inoculation'
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        BEGIN TRANSACTION;

        DECLARE @CustomerId INT;
        SELECT @CustomerId = customer_id
        FROM Customer
        WHERE account_id = @AccountId;

        IF @CustomerId IS NULL
        BEGIN
            ROLLBACK;
            SELECT 0 AS Success, NULL AS BookingId, N'Không tìm thấy hồ sơ khách hàng.' AS Message;
            RETURN;
        END

        IF NOT EXISTS (SELECT 1 FROM Pet WHERE pet_id = @PetId AND customer_id = @CustomerId)
        BEGIN
            ROLLBACK;
            SELECT 0 AS Success, NULL AS BookingId, N'Thú cưng không tồn tại hoặc không thuộc về bạn.' AS Message;
            RETURN;
        END

        IF NOT EXISTS (SELECT 1 FROM VaccinePackage WHERE vaccine_package_id = @VaccinePackageId)
        BEGIN
            ROLLBACK;
            SELECT 0 AS Success, NULL AS BookingId, N'Gói vaccine không tồn tại.' AS Message;
            RETURN;
        END

        DECLARE @BookingId INT;

        INSERT INTO Booking (booking_date, booking_time, booking_status, booking_type, pet_id, branch_id)
        VALUES (@AppointmentDate, @AppointmentTime, 'pending', @BookingType, @PetId, @BranchId);

        SET @BookingId = SCOPE_IDENTITY();

        -- Ghi nhận booking này là “mua gói + mũi đầu”
        INSERT INTO BookingPackage (booking_id, vaccine_package_id)
        VALUES (@BookingId, @VaccinePackageId);

        COMMIT;

        SELECT 1 AS Success, @BookingId AS BookingId, N'Đặt lịch mũi đầu của gói thành công. Vui lòng chờ xác nhận.' AS Message;

    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK;
        SELECT 0 AS Success, NULL AS BookingId, ERROR_MESSAGE() AS Message;
    END CATCH
END
GO

CREATE OR ALTER PROCEDURE sp_CreateBookingPackage_NextShot
    @AccountId INT,
    @BranchId VARCHAR(10),
    @AppointmentDate DATE,
    @AppointmentTime TIME(0),
    @PetId INT,
    @InvoiceId INT,
    @No INT,
    @VaccineId INT,
    @BookingType NVARCHAR(20) = 'inoculation'
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        BEGIN TRANSACTION;

        DECLARE @CustomerId INT;
        SELECT @CustomerId = customer_id
        FROM Customer
        WHERE account_id = @AccountId;

        IF @CustomerId IS NULL
        BEGIN
            ROLLBACK;
            SELECT 0 AS Success, NULL AS BookingId, N'Không tìm thấy hồ sơ khách hàng.' AS Message;
            RETURN;
        END

        IF NOT EXISTS (SELECT 1 FROM Pet WHERE pet_id = @PetId AND customer_id = @CustomerId)
        BEGIN
            ROLLBACK;
            SELECT 0 AS Success, NULL AS BookingId, N'Thú cưng không tồn tại hoặc không thuộc về bạn.' AS Message;
            RETURN;
        END

        -- Invoice phải thuộc customer và là inoculation
        IF NOT EXISTS (
            SELECT 1 FROM Invoice
            WHERE invoice_id = @InvoiceId
              AND customer_id = @CustomerId
              AND invoice_type = 'inoculation'
              AND invoice_status = 'paid'  -- ✅ chỉ cho đặt mũi sau khi gói đã thanh toán
        )
        BEGIN
            ROLLBACK;
            SELECT 0 AS Success, NULL AS BookingId, N'Gói chưa thanh toán hoặc hóa đơn không hợp lệ.' AS Message;
            RETURN;
        END

        -- Shot phải tồn tại và chưa có booking
        IF NOT EXISTS (
            SELECT 1 FROM InoculationPackageShot
            WHERE invoice_id = @InvoiceId
              AND no = @No
              AND pet_id = @PetId
              AND vaccine_id = @VaccineId
              AND booking_id IS NULL
        )
        BEGIN
            ROLLBACK;
            SELECT 0 AS Success, NULL AS BookingId, N'Mũi này đã được đặt hoặc không tồn tại.' AS Message;
            RETURN;
        END

        DECLARE @BookingId INT;

        INSERT INTO Booking (booking_date, booking_time, booking_status, booking_type, pet_id, branch_id)
        VALUES (@AppointmentDate, @AppointmentTime, 'pending', @BookingType, @PetId, @BranchId);

        SET @BookingId = SCOPE_IDENTITY();

        UPDATE InoculationPackageShot
        SET booking_id = @BookingId
        WHERE invoice_id = @InvoiceId
          AND no = @No
          AND pet_id = @PetId
          AND vaccine_id = @VaccineId
          AND booking_id IS NULL;

        COMMIT;

        SELECT 1 AS Success, @BookingId AS BookingId, N'Đặt lịch mũi tiếp theo thành công!' AS Message;

    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK;
        SELECT 0 AS Success, NULL AS BookingId, ERROR_MESSAGE() AS Message;
    END CATCH
END
GO




CREATE OR ALTER PROCEDURE sp_GetBookingsByCustomerPagination
    @Page INT,
    @Limit INT,
    @user_id INT             
AS
BEGIN
    DECLARE @Offset INT;
    SET @Offset = (@Page - 1) * @Limit;
    SELECT *
    FROM (
        SELECT 
            B.booking_id,
            B.booking_date,
            B.booking_time,
            B.booking_status,
            B.booking_type,
            P.pet_id,
            BR.branch_name,
            ROW_NUMBER() OVER (ORDER BY B.booking_date DESC, B.booking_time DESC) AS RowNum
        FROM Booking AS B
            LEFT JOIN Branch AS BR ON B.branch_id = BR.branch_id
            INNER JOIN Pet AS P ON B.pet_id = P.pet_id -- Join bảng Pet để lấy customer_id
        WHERE P.customer_id = @user_id 
    ) AS SubQuery
    WHERE RowNum > @Offset 
      AND RowNum <= (@Offset + @Limit);

    -- 2. Lấy tổng số lượng booking (để tính TotalPages)
    SELECT COUNT(*) AS Total
    FROM Booking AS B
    INNER JOIN Pet AS P ON B.pet_id = P.pet_id
    WHERE P.customer_id = @user_id
END;


go

CREATE OR ALTER PROCEDURE sp_GetBookingDetail
    @BookingId INT
AS
BEGIN
    DECLARE @BookingType VARCHAR(20);
    SELECT @BookingType = booking_type
    FROM Booking
    WHERE booking_id = @BookingId;

    -- === TRƯỜNG HỢP 1: KHÁM BỆNH (EXAM) ===
    IF @BookingType = 'exam' OR @BookingType = 'examination' 
    BEGIN
        SELECT 
            -- Thông tin chung
            B.booking_id, B.booking_date, B.booking_time, B.booking_status, B.booking_type,
            P.pet_name AS pet_name,
            BR.branch_name,
            
            -- Thông tin chi tiết khám
            ME.symptom_description,
            ME.level,
            ME.next_appointment,
            D.disease_name,             -- Tên bệnh
            D.disease_description,
            S.full_name AS staff_name,  -- Bác sĩ khám
            
            -- Danh sách dịch vụ (chuẩn hóa tên cột để dễ map ở backend)
            ET.exam_type_name AS service_name,
            ET.exam_price AS service_price,
            ET.exam_type_code AS service_code,
            NULL AS origin -- Cột này của vaccine, exam không có nên để NULL hoặc bỏ qua
            
        FROM Booking B
            JOIN Pet P ON B.pet_id = P.pet_id
            JOIN Branch BR ON B.branch_id = BR.branch_id
            -- Join nhóm Khám
            LEFT JOIN MedicalExamination ME ON B.booking_id = ME.booking_id
            LEFT JOIN Staff S ON ME.staff_id = S.staff_id
            LEFT JOIN Disease D ON ME.disease_id = D.disease_id
            -- Join lấy loại khám
            LEFT JOIN MedicalExaminationType MET ON B.booking_id = MET.booking_id
            LEFT JOIN ExaminationType ET ON MET.exam_type_id = ET.exam_type_id
        WHERE B.booking_id = @BookingId;
    END

    -- === TRƯỜNG HỢP 2: TIÊM CHỦNG (INOCULATION) ===
    ELSE IF @BookingType = 'inoculation'
    BEGIN
        SELECT 
            -- Thông tin chung
            B.booking_id, B.booking_date, B.booking_time, B.booking_status, B.booking_type,
            P.pet_name AS pet_name,
            BR.branch_name,
            
            -- Các cột của khám để NULL (vì không dùng đến)
            NULL AS symptom_description,
            NULL AS level,
            NULL AS next_appointment,
            NULL AS disease_name,
            NULL AS disease_description,
            
            S.full_name AS staff_name, -- Người tiêm
            
            -- Danh sách Vaccine (Map về cùng tên cột service_name để code backend dùng chung)
            V.vaccine_name AS service_name,
            V.unit_price AS service_price,
            NULL AS service_code,
            V.origin AS origin,
            V.vaccine_dosage AS dosage
            
        FROM Booking B
            JOIN Pet P ON B.pet_id = P.pet_id
            JOIN Branch BR ON B.branch_id = BR.branch_id
            -- Join nhóm Tiêm
            LEFT JOIN Inoculation I ON B.booking_id = I.booking_id
            LEFT JOIN Staff S ON I.staff_id = S.staff_id
            -- Join lấy Vaccine
            LEFT JOIN VaccineInoculation VI ON B.booking_id = VI.booking_id
            LEFT JOIN Vaccine V ON VI.vaccine_id = V.vaccine_id
        WHERE B.booking_id = @BookingId;
    END
END;
