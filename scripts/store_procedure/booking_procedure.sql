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