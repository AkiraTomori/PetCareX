USE PetCareX;
GO

------------------------------------------------------------
-- 1. Lấy danh sách vắc xin (Phân trang)
------------------------------------------------------------
CREATE OR ALTER PROCEDURE sp_GetVaccineList
    @Offset INT,
    @Limit INT
AS
BEGIN
    SET NOCOUNT ON;

    -- Bảng 1: Dữ liệu vắc xin
    SELECT 
        vaccine_id,
        vaccine_name,
        origin,
        entry_date,
        expiry_date,
        unit_price,
        vaccine_dosage
    FROM Vaccine
    ORDER BY vaccine_id DESC -- Sắp xếp mới nhất lên đầu
    OFFSET @Offset ROWS 
    FETCH NEXT @Limit ROWS ONLY;

    -- Bảng 2: Tổng số lượng
    SELECT COUNT(*) AS Total FROM Vaccine;
END;
GO

------------------------------------------------------------
-- 2. Xóa vắc xin (Có kiểm tra ràng buộc)
------------------------------------------------------------
CREATE OR ALTER PROCEDURE sp_DeleteVaccine
    @VaccineId INT
AS
BEGIN
    SET NOCOUNT ON;

    -- Kiểm tra xem vắc xin đã được sử dụng chưa
    IF EXISTS (SELECT 1 FROM InoculationSingleDetail WHERE vaccine_id = @VaccineId)
    BEGIN
        -- Trả về lỗi nếu đã dùng
        SELECT 0 AS Success, N'Vắc xin này đã có lịch sử tiêm, không thể xóa!' AS Message;
        RETURN;
    END

    -- Nếu chưa dùng thì xóa
    DELETE FROM Vaccine WHERE vaccine_id = @VaccineId;
    SELECT 1 AS Success, N'Xóa vắc xin thành công!' AS Message;
END;
GO

------------------------------------------------------------
-- 3. Lấy chi tiết vắc xin theo ID
------------------------------------------------------------
CREATE OR ALTER PROCEDURE sp_GetVaccineById
    @VaccineId INT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT * FROM Vaccine WHERE vaccine_id = @VaccineId;
END;
GO

------------------------------------------------------------
-- 4. Cập nhật vắc xin
------------------------------------------------------------
CREATE OR ALTER PROCEDURE sp_UpdateVaccine
    @VaccineId INT,
    @VaccineName NVARCHAR(50),
    @Origin NVARCHAR(15),
    @EntryDate DATE,
    @ExpiryDate DATE,
    @UnitPrice DECIMAL(15, 2),
    @VaccineDosage NVARCHAR(10)
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE Vaccine 
    SET 
        vaccine_name = @VaccineName,
        origin = @Origin,
        entry_date = @EntryDate,
        expiry_date = @ExpiryDate,
        unit_price = @UnitPrice,
        vaccine_dosage = @VaccineDosage
    WHERE vaccine_id = @VaccineId;
END;
GO

------------------------------------------------------------
-- 5. Tạo mới vắc xin
------------------------------------------------------------
CREATE OR ALTER PROCEDURE sp_CreateVaccine
    @VaccineName NVARCHAR(50),
    @Origin NVARCHAR(15),
    @EntryDate DATE,
    @ExpiryDate DATE,
    @UnitPrice DECIMAL(15, 2),
    @VaccineDosage NVARCHAR(10)
AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO Vaccine (vaccine_name, origin, entry_date, expiry_date, unit_price, vaccine_dosage)
    VALUES (@VaccineName, @Origin, @EntryDate, @ExpiryDate, @UnitPrice, @VaccineDosage);
END;
GO