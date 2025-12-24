USE PetCareX;
GO

------------------------------------------------------------
-- 1. Lấy danh sách vắc xin (Phân trang)
------------------------------------------------------------
CREATE OR ALTER PROCEDURE sp_GetVaccinePagination
    @Page INT,
    @Limit INT,
    @SearchText NVARCHAR(100) = NULL,
    @Origin NVARCHAR(50) = NULL,       -- Lọc theo xuất xứ
    @ExpirationStatus VARCHAR(20) = NULL -- 'valid' hoặc 'expired'
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @Offset INT = (@Page - 1) * @Limit;
    DECLARE @CurrentDate DATE = GETDATE(); -- Lấy ngày hiện tại

    ;WITH FilteredVaccines AS (
        SELECT 
            vaccine_id, 
            vaccine_name, 
            origin, 
            vaccine_dosage, 
            entry_date, 
            expiry_date, 
            unit_price
        FROM Vaccine
        WHERE 
            -- 1. Lọc theo từ khóa (Tên vắc xin)
            (@SearchText IS NULL OR vaccine_name LIKE N'%' + @SearchText + '%')
            
            -- 2. Lọc theo xuất xứ
            AND (@Origin IS NULL OR @Origin = '' OR origin = @Origin)
            
            -- 3. Lọc theo hạn sử dụng
            AND (
                @ExpirationStatus IS NULL OR @ExpirationStatus = ''
                OR (@ExpirationStatus = 'valid' AND expiry_date >= @CurrentDate) -- Còn hạn
                OR (@ExpirationStatus = 'expired' AND expiry_date < @CurrentDate) -- Hết hạn
            )
    )

    SELECT * FROM (
        SELECT *, ROW_NUMBER() OVER (ORDER BY entry_date DESC) AS RowNum
        FROM FilteredVaccines
    ) AS SubQuery
    WHERE RowNum > @Offset AND RowNum <= (@Offset + @Limit);

    SELECT COUNT(*) AS Total
    FROM Vaccine
    WHERE 
        (@SearchText IS NULL OR vaccine_name LIKE N'%' + @SearchText + '%')
        AND (@Origin IS NULL OR @Origin = '' OR origin = @Origin)
        AND (
            @ExpirationStatus IS NULL OR @ExpirationStatus = ''
            OR (@ExpirationStatus = 'valid' AND expiry_date >= @CurrentDate)
            OR (@ExpirationStatus = 'expired' AND expiry_date < @CurrentDate)
        );
END;

go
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
    SELECT COUNT(*) AS Total
    FROM Vaccine;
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
    IF EXISTS (SELECT 1
    FROM InoculationSingleDetail
    WHERE vaccine_id = @VaccineId)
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
    SELECT *
    FROM Vaccine
    WHERE vaccine_id = @VaccineId;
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
    INSERT INTO Vaccine
        (vaccine_name, origin, entry_date, expiry_date, unit_price, vaccine_dosage)
    VALUES
        (@VaccineName, @Origin, @EntryDate, @ExpiryDate, @UnitPrice, @VaccineDosage);
END;
GO


GO
CREATE OR ALTER PROCEDURE sp_CreateVaccinePackage
    @PackageName NVARCHAR(50),
    @Discount DECIMAL(4, 2) -- VD: 0.10 cho 10%
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @LastID VARCHAR(50);
    DECLARE @NewID VARCHAR(50);

    SELECT TOP 1 @LastID = vaccine_package_id
    FROM VaccinePackage
    ORDER BY LEN(vaccine_package_id) DESC, vaccine_package_id DESC;

    IF @LastID IS NULL
    BEGIN
        -- Trường hợp bảng chưa có dữ liệu, khởi tạo ID đầu tiên
        SET @NewID = 'PK001'; 
    END
    ELSE
    BEGIN
        SET @NewID = dbo.fn_GetNextAutoID(@LastID);
    END

    -- 3. Insert dữ liệu
    INSERT INTO VaccinePackage
        (vaccine_package_id, vaccine_package_name, vaccine_package_discount)
    VALUES
        (@NewID, @PackageName, @Discount);

    -- 4. Trả về ID vừa tạo
    SELECT @NewID AS new_package_id;
END;
GO

GO
CREATE OR ALTER PROCEDURE sp_AddVaccineToPackage
    @VaccineId INT,
    @PackageId VARCHAR(10)
AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO VaccinePackageItem
        (vaccine_id, vaccine_package_id)
    VALUES
        (@VaccineId, @PackageId);
END;
GO


GO
CREATE OR ALTER PROCEDURE sp_GetVaccinePackageById
    @PackageId VARCHAR(10)
AS
BEGIN
    SELECT * FROM VaccinePackage WHERE vaccine_package_id = @PackageId;
END;
GO

GO
CREATE OR ALTER PROCEDURE sp_GetVaccinesInPackage
    @PackageId VARCHAR(10)
AS
BEGIN
    SELECT vaccine_id FROM VaccinePackageItem WHERE vaccine_package_id = @PackageId;
END;
GO


GO
CREATE OR ALTER PROCEDURE sp_UpdateVaccinePackage
    @PackageId VARCHAR(10),
    @PackageName NVARCHAR(50),
    @Discount DECIMAL(4, 2)
AS
BEGIN
    UPDATE VaccinePackage 
    SET 
        vaccine_package_name = @PackageName,
        vaccine_package_discount = @Discount
    WHERE vaccine_package_id = @PackageId;
END;
GO


GO
CREATE OR ALTER PROCEDURE sp_DeleteVaccinesInPackage
    @PackageId VARCHAR(10)
AS
BEGIN
    DELETE FROM VaccinePackageItem WHERE vaccine_package_id = @PackageId;
END;
GO

CREATE OR ALTER PROCEDURE sp_DeleteVaccinePackage
    @PackageId VARCHAR(10)
AS
BEGIN
    SET NOCOUNT ON;

    -- 1. Kiểm tra xem gói này đã từng được bán trong Hóa đơn nào chưa
    IF EXISTS (SELECT 1 FROM InoculationPackageDetail WHERE vaccine_package_id = @PackageId)
    BEGIN
        SELECT 0 AS Success, N'Gói vắc xin này đã có lịch sử giao dịch, không thể xóa!' AS Message;
        RETURN;
    END

    -- 2. Nếu chưa dùng, tiến hành xóa
    BEGIN TRY
        BEGIN TRANSACTION;
            -- Xóa các vắc xin lẻ trong gói trước (Bảng trung gian)
            DELETE FROM VaccinePackageItem WHERE vaccine_package_id = @PackageId;

            -- Xóa gói vắc xin (Bảng chính)
            DELETE FROM VaccinePackage WHERE vaccine_package_id = @PackageId;
        COMMIT TRANSACTION;
        
        SELECT 1 AS Success, N'Xóa gói vắc xin thành công!' AS Message;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        SELECT 0 AS Success, N'Lỗi hệ thống: ' + ERROR_MESSAGE() AS Message;
    END CATCH
END;
GO

CREATE OR ALTER PROCEDURE sp_GetVaccinePackageList
    @Page INT,
    @Limit INT,
    @SearchText NVARCHAR(100) = NULL,
    @DiscountRange VARCHAR(20) = NULL -- 'low', 'medium', 'high'
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @Offset INT = (@Page - 1) * @Limit;

    ;WITH FilteredPackages AS (
        SELECT 
            vaccine_package_id,
            vaccine_package_name,
            vaccine_package_discount
        FROM VaccinePackage
        WHERE 
            -- 1. Tìm kiếm theo tên gói
            (@SearchText IS NULL OR vaccine_package_name LIKE N'%' + @SearchText + '%')
            
            -- 2. Lọc theo mức giảm giá
            AND (
                @DiscountRange IS NULL OR @DiscountRange = ''
                OR (@DiscountRange = 'low'    AND vaccine_package_discount < 0.05)           -- Dưới 5%
                OR (@DiscountRange = 'medium' AND vaccine_package_discount >= 0.05 AND vaccine_package_discount <= 0.10) -- 5% - 10%
                OR (@DiscountRange = 'high'   AND vaccine_package_discount > 0.10)           -- Trên 10%
            )
    )

    -- Result Set 1: Danh sách gói tiêm (Phân trang)
    SELECT * FROM (
        SELECT *, ROW_NUMBER() OVER (ORDER BY vaccine_package_id ASC) AS RowNum
        FROM FilteredPackages
    ) AS SubQuery
    WHERE RowNum > @Offset AND RowNum <= (@Offset + @Limit);

    -- Result Set 2: Tổng số lượng (Để tính phân trang)
    SELECT COUNT(*) AS Total
    FROM VaccinePackage
    WHERE 
        (@SearchText IS NULL OR vaccine_package_name LIKE N'%' + @SearchText + '%')
        AND (
            @DiscountRange IS NULL OR @DiscountRange = ''
            OR (@DiscountRange = 'low'    AND vaccine_package_discount < 0.05)
            OR (@DiscountRange = 'medium' AND vaccine_package_discount >= 0.05 AND vaccine_package_discount <= 0.10)
            OR (@DiscountRange = 'high'   AND vaccine_package_discount > 0.10)
        );
END;
GO

CREATE OR ALTER PROCEDURE sp_GetUnusedVaccinesByCustomer
    @customer_id INT
AS
BEGIN
    SET NOCOUNT ON;

    ;WITH Pack AS (
        SELECT DISTINCT
            i.invoice_id,
            ipd.no,
            ipd.vaccine_package_id,
            ips.pet_id
        FROM Invoice i
        JOIN InoculationPackageDetail ipd
          ON ipd.invoice_id = i.invoice_id
        JOIN InoculationPackageShot ips
          ON ips.invoice_id = ipd.invoice_id
         AND ips.no = ipd.no
         AND ips.vaccine_package_id = ipd.vaccine_package_id
        JOIN Pet p
          ON p.pet_id = ips.pet_id
        WHERE i.invoice_type = 'inoculation'
          AND i.invoice_status IN ('pending','paid')
          AND i.customer_id = @customer_id
    )
    SELECT
        pk.invoice_id,
        pk.no,
        i.created_at,
        i.invoice_status,
        pk.vaccine_package_id,
        vp.vaccine_package_name,
        vp.vaccine_package_discount,
        pk.pet_id,
        p.pet_name,

        total_shots =
            (SELECT COUNT(*)
             FROM InoculationPackageShot x
             WHERE x.invoice_id = pk.invoice_id
               AND x.no = pk.no
               AND x.pet_id = pk.pet_id
               AND x.vaccine_package_id = pk.vaccine_package_id),

        done_shots =
            (SELECT COUNT(*)
             FROM InoculationPackageShot x
             LEFT JOIN Booking b ON b.booking_id = x.booking_id
             WHERE x.invoice_id = pk.invoice_id
               AND x.no = pk.no
               AND x.pet_id = pk.pet_id
               AND x.vaccine_package_id = pk.vaccine_package_id
               AND (
                    b.booking_status = 'finished'  -- đã tiêm xong :contentReference[oaicite:3]{index=3}
                    OR x.shot_status = 'done'      -- nếu bạn có cập nhật shot_status
               )),

        unused_shots =
            (SELECT COUNT(*)
             FROM InoculationPackageShot x
             WHERE x.invoice_id = pk.invoice_id
               AND x.no = pk.no
               AND x.pet_id = pk.pet_id
               AND x.vaccine_package_id = pk.vaccine_package_id
               AND x.booking_id IS NULL),

        list_vaccines_json =
        (
            SELECT
                x.vaccine_id,
                v.vaccine_name,
                v.unit_price,
                v.vaccine_dosage,

                x.shot_status,
                x.booking_id,

                b.booking_status,
                b.booking_date,
                b.booking_time,
                b.branch_id,
                br.branch_name,

                shot_state =
                    CASE
                        WHEN x.booking_id IS NULL THEN 'unused'
                        WHEN b.booking_status = 'finished' OR x.shot_status = 'done' THEN 'done'
                        WHEN b.booking_status = 'cancelled' THEN 'cancelled'
                        ELSE 'scheduled' -- pending/confirmed
                    END
            FROM InoculationPackageShot x
            JOIN Vaccine v ON v.vaccine_id = x.vaccine_id
            LEFT JOIN Booking b ON b.booking_id = x.booking_id
            LEFT JOIN Branch br ON br.branch_id = b.branch_id
            WHERE x.invoice_id = pk.invoice_id
              AND x.no = pk.no
              AND x.pet_id = pk.pet_id
              AND x.vaccine_package_id = pk.vaccine_package_id
            ORDER BY x.vaccine_id
            FOR JSON PATH
        )
    FROM Pack pk
    JOIN Invoice i ON i.invoice_id = pk.invoice_id
    JOIN VaccinePackage vp ON vp.vaccine_package_id = pk.vaccine_package_id
    JOIN Pet p ON p.pet_id = pk.pet_id
    ORDER BY i.created_at DESC, pk.invoice_id DESC;
END
GO
