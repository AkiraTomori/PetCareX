USE PetCareX
GO

GO
CREATE OR ALTER PROCEDURE sp_CreateBookingExam
    @AccountId INT,
    
    -- 2. Thông tin Đặt lịch (Không cần Tên/SĐT khách nữa)
    @BranchId VARCHAR(10),
    @AppointmentDate DATE,
    @AppointmentTime TIME(0),
    @DoctorId INT,           
    @PetName NVARCHAR(50),
    @PetSpecies VARCHAR(10),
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
            ROLLBACK TRANSACTION;
            SELECT 0 AS Success, NULL AS BookingId, N'Lỗi: Không tìm thấy hồ sơ khách hàng hợp lệ.' AS Message;
            RETURN;
        END

        DECLARE @PetId INT;
        SELECT TOP 1 @PetId = pet_id
        FROM Pet
        WHERE customer_id = @CustomerId AND pet_name = @PetName AND species_id = @PetSpecies;

        IF @PetId IS NULL
        BEGIN
            INSERT INTO Pet (pet_name, species_id, customer_id, health_condition)
            VALUES (@PetName, @PetSpecies, @CustomerId, N'Chưa khám');
            
            SET @PetId = SCOPE_IDENTITY();
        END

        DECLARE @BookingId INT;
        
        INSERT INTO Booking (booking_date, booking_time, booking_status, booking_type, pet_id, branch_id)
        VALUES (@AppointmentDate, @AppointmentTime, 'pending', 'exam', @PetId, @BranchId);

        SET @BookingId = SCOPE_IDENTITY();

        -- 
        INSERT INTO MedicalExamination (booking_id, symptom_description, staff_id, level)
        VALUES (@BookingId, @Symptoms, @DoctorId, N'Chờ khám');

        INSERT INTO MedicalExaminationType (booking_id, exam_type_id)
        VALUES (@BookingId, @ServiceType);

        COMMIT TRANSACTION;
        
        SELECT 1 AS Success, @BookingId AS BookingId, N'Đặt lịch thành công!' AS Message;

    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        SELECT 0 AS Success, NULL AS BookingId, ERROR_MESSAGE() AS Message;
    END CATCH
END
GO