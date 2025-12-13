USE PetCareX
GO

GO
CREATE OR ALTER PROCEDURE sp_CreateBookingExam
    @AccountId INT,
    
    -- Thông tin Đặt lịch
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

        -- 1. Lấy CustomerId từ AccountId
        DECLARE @CustomerId INT;
        SELECT @CustomerId = customer_id 
        FROM Customer 
        WHERE account_id = @AccountId;

        IF @CustomerId IS NULL
        BEGIN
            ROLLBACK TRANSACTION;
            SELECT 0 AS Success, NULL AS BookingId, N'Lỗi: Không tìm thấy hồ sơ khách hàng.' AS Message;
            RETURN;
        END

        -- 2. KIỂM TRA QUYỀN SỞ HỮU: PetId này có thuộc về CustomerId này không?
        IF NOT EXISTS (SELECT 1 FROM Pet WHERE pet_id = @PetId AND customer_id = @CustomerId)
        BEGIN
            ROLLBACK TRANSACTION;
            SELECT 0 AS Success, NULL AS BookingId, N'Lỗi: Thú cưng không tồn tại hoặc không thuộc về bạn.' AS Message;
            RETURN;
        END

        -- 3. Tạo Booking
        DECLARE @BookingId INT;
        
        INSERT INTO Booking (booking_date, booking_time, booking_status, booking_type, pet_id, branch_id)
        VALUES (@AppointmentDate, @AppointmentTime, 'pending', 'exam', @PetId, @BranchId);

        SET @BookingId = SCOPE_IDENTITY();

        -- 4. Tạo Phiếu khám (MedicalExamination)
        INSERT INTO MedicalExamination (booking_id, symptom_description, staff_id, level)
        VALUES (@BookingId, @Symptoms, @DoctorId, N'Chờ khám');

        -- 5. Tạo Loại khám (MedicalExaminationType)
        INSERT INTO MedicalExaminationType (booking_id, exam_type_id)
        VALUES (@BookingId, @ServiceType);

        COMMIT TRANSACTION;
        
        SELECT 1 AS Success, @BookingId AS BookingId, N'Đặt lịch thành công!' AS Message;

    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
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
        CONVERT(VARCHAR(5), B.booking_time, 108) AS booking_time, -- Ép kiểu giờ
        B.booking_status,
        B.booking_type,
        
        -- Pet
        P.pet_name,
        S.species_name,
        P.breed,
        P.gender AS pet_gender,
        
        -- Customer
        C.full_name AS customer_name,
        C.phone_number AS customer_phone,
        
        -- Branch
        BR.branch_name,
        BR.branch_id,
        
        -- Doctor / Staff
        ST.full_name AS doctor_name,
        
        -- Exam Details
        ME.symptom_description,
        
        -- Vaccine Details (Gộp chuỗi nếu có nhiều vắc xin)
        (SELECT STRING_AGG(V.vaccine_name, ', ') 
         FROM VaccineInoculation VI
         JOIN Vaccine V ON VI.vaccine_id = V.vaccine_id
         WHERE VI.booking_id = B.booking_id) AS vaccine_names,
         
         -- Medical Exam Type (Dịch vụ khám)
         (SELECT STRING_AGG(ET.exam_type_name, ', ')
          FROM MedicalExaminationType MET
          JOIN ExaminationType ET ON MET.exam_type_id = ET.exam_type_id
          WHERE MET.booking_id = B.booking_id) AS exam_services

    FROM Booking B
    LEFT JOIN Pet P ON B.pet_id = P.pet_id
    LEFT JOIN Species S ON P.species_id = S.species_id
    LEFT JOIN Customer C ON P.customer_id = C.customer_id
    LEFT JOIN Branch BR ON B.branch_id = BR.branch_id
    LEFT JOIN MedicalExamination ME ON B.booking_id = ME.booking_id
    LEFT JOIN Staff ST ON ME.staff_id = ST.staff_id -- Lấy bác sĩ khám
    WHERE B.booking_id = @BookingId;
END;
GO