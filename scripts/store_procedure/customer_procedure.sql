USE PetCareX
go
CREATE OR ALTER PROCEDURE sp_FindCustomerByID
    @customer_id INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        SELECT 
            C.customer_id, 
            C.full_name, 
            C.phone_number, 
            CA.loyalty
        FROM Customer C
        JOIN CustomerAccount CA ON C.account_id = CA.account_id
        WHERE C.customer_id = @customer_id;
        
    END TRY
    BEGIN CATCH
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE();
        RAISERROR (@ErrorMessage, 16, 1);
    END CATCH
END;

GO
CREATE OR ALTER PROCEDURE sp_FindCustomerByPhone
    @phone_number char(10)
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        SELECT 
            C.customer_id, 
            C.full_name, 
            C.phone_number, 
            CA.loyalty
        FROM Customer C
        JOIN CustomerAccount CA ON C.account_id = CA.account_id
        WHERE C.phone_number = @phone_number;
        
    END TRY
    BEGIN CATCH
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE();
        RAISERROR (@ErrorMessage, 16, 1);
    END CATCH
END;



go
CREATE OR ALTER PROCEDURE sp_GetPetsByCustomerID
    @customer_id INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        SELECT
            P.pet_id,
            P.pet_name,
            S.species_name,
            P.breed,
            P.date_of_birth,  
            P.gender,
            P.health_condition
        FROM Pet P
        JOIN Species S ON P.species_id = S.species_id
        WHERE P.customer_id = @customer_id;
    END TRY
    BEGIN CATCH
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE();
        RAISERROR (@ErrorMessage, 16, 1);
    END CATCH
END;

go
Create OR ALTER PROCEDURE sp_GetDetailCustomerAccount
    @customer_id INT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        SELECT TOP 1
            C.customer_id,
            C.full_name,
            C.phone_number,
            A.account_id, -- Nếu không có account, cái này sẽ tự là NULL
            A.email,
            A.citizen_id_card,
            A.gender,
            A.date_of_birth,
            A.created_at,
            CA.loyalty,
            MH.[year],
            M.membership_type,
            M.achieve_threshold_year,
            M.retain_threshold_year
        FROM Customer C
        -- SỬA HẾT THÀNH LEFT JOIN
        LEFT JOIN Account A          ON C.account_id = A.account_id
        LEFT JOIN CustomerAccount CA ON A.account_id = CA.account_id
        LEFT JOIN MembershipHistory MH ON A.account_id = MH.account_id
        LEFT JOIN Membership M       ON MH.membership_id = M.membership_id
        WHERE C.customer_id = @customer_id
        ORDER BY MH.[year] DESC;
    END TRY
    BEGIN CATCH
        -- ... (giữ nguyên)
    END CATCH
END;

go
CREATE OR ALTER PROCEDURE sp_DeleteCustomerFull
    @customer_id INT
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @account_id INT;

    BEGIN TRY
        BEGIN TRANSACTION;

        SELECT @account_id = account_id 
        FROM Customer 
        WHERE customer_id = @customer_id;

        IF @@ROWCOUNT = 0
        BEGIN
            RAISERROR ('Khách hàng không tồn tại.', 16, 1);
        END

        IF @account_id IS NOT NULL
        BEGIN
            DELETE FROM MembershipHistory WHERE account_id = @account_id;
        END

        DELETE FROM Customer WHERE customer_id = @customer_id;

        IF @account_id IS NOT NULL
        BEGIN
            DELETE FROM CustomerAccount WHERE account_id = @account_id;
        END

        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE();
        RAISERROR (@ErrorMessage, 16, 1);
    END CATCH
END;

go
Create OR ALTER PROCEDURE sp_GetCustomersPagination
    @Page INT,
    @Limit INT,
    @SearchText NVARCHAR(100) = NULL,
    @MembershipId Varchar(10) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @Offset INT = (@Page - 1) * @Limit;

    ;WITH FilteredCustomers AS (
        SELECT 
            C.customer_id, 
            C.full_name, 
            C.phone_number,
            A.account_id, 
            A.email,
            M.membership_type, 
            LatestMH.membership_id 
        FROM Customer C
        LEFT JOIN Account A ON C.account_id = A.account_id
        
        -- KỸ THUẬT LẤY HẠNG THÀNH VIÊN MỚI NHẤT
        OUTER APPLY (
            SELECT TOP 1 membership_id, [year]
            FROM MembershipHistory MH
            WHERE MH.account_id = A.account_id
            ORDER BY MH.[year] DESC -- Sắp xếp năm giảm dần để lấy năm mới nhất
        ) LatestMH
        
        -- Join để lấy tên hạng (Vàng, Bạc...) dựa trên ID mới nhất tìm được
        LEFT JOIN Membership M ON LatestMH.membership_id = M.membership_id
        
        WHERE 
            (@SearchText IS NULL OR C.full_name LIKE N'%' + @SearchText + '%' OR C.phone_number LIKE '%' + @SearchText + '%')
            AND (@MembershipId IS NULL OR LatestMH.membership_id = @MembershipId)
    )

    SELECT * FROM (
        SELECT *, ROW_NUMBER() OVER (ORDER BY customer_id DESC) AS RowNum
        FROM FilteredCustomers
    ) AS SubQuery
    WHERE RowNum > @Offset AND RowNum <= (@Offset + @Limit);

    SELECT COUNT(*) AS Total
    FROM Customer C
    LEFT JOIN Account A ON C.account_id = A.account_id
    OUTER APPLY (
        SELECT TOP 1 membership_id
        FROM MembershipHistory MH
        WHERE MH.account_id = A.account_id
        ORDER BY MH.[year] DESC
    ) LatestMH
    WHERE 
        (@SearchText IS NULL OR C.full_name LIKE N'%' + @SearchText + '%' OR C.phone_number LIKE '%' + @SearchText + '%')
        AND (@MembershipId IS NULL OR LatestMH.membership_id = @MembershipId);
END;
GO




go
CREATE OR ALTER PROCEDURE sp_UpdateCustomerProfile
    @AccountId       INT,
    @FullName        NVARCHAR(50),
    @CitizenIdCard   CHAR(12),
    @DateOfBirth     DATE,
    @Gender          NVARCHAR(10),
    
    @Success         BIT OUTPUT,
    @Message         NVARCHAR(255) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    SET @Success = 0;

    BEGIN TRY
        BEGIN TRANSACTION;
        IF NOT EXISTS (SELECT 1 FROM Account WHERE account_id = @AccountId)
        BEGIN
            SET @Message = N'Tài khoản không tồn tại.';
            ROLLBACK TRANSACTION;
            RETURN;
        END

        IF EXISTS (
            SELECT 1 
            FROM Account 
            WHERE citizen_id_card = @CitizenIdCard 
              AND account_id <> @AccountId 
        )
        BEGIN
            SET @Message = N'Lỗi: Số CCCD/CMND này đã được sử dụng bởi một tài khoản khác.';
            ROLLBACK TRANSACTION;
            RETURN;
        END

        UPDATE Account
        SET 
            citizen_id_card = @CitizenIdCard,
            date_of_birth   = @DateOfBirth,
            gender          = @Gender
        WHERE account_id = @AccountId;

        UPDATE Customer
        SET 
            full_name = @FullName
        WHERE account_id = @AccountId;

        COMMIT TRANSACTION;
        SET @Success = 1;
        SET @Message = N'Cập nhật hồ sơ thành công.';
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        
        SET @Success = 0;
        
        IF ERROR_NUMBER() = 2601 OR ERROR_NUMBER() = 2627
        BEGIN
             SET @Message = N'Lỗi: Dữ liệu (Email hoặc CCCD) bị trùng lặp trong hệ thống.';
        END
        ELSE
        BEGIN
             SET @Message = N'Lỗi hệ thống: ' + ERROR_MESSAGE();
        END
    END CATCH;
END;
GO

GO
CREATE OR ALTER PROCEDURE sp_GetDetailCustomerAccountByAccountId
    @account_id INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        SELECT TOP 1
            C.customer_id,
            C.full_name,
            C.phone_number,
            CA.loyalty,
            MH.[year],
            M.membership_type,
            M.achieve_threshold_year,
            M.retain_threshold_year
        FROM Account A
        JOIN Customer C             ON A.account_id = C.account_id
        JOIN CustomerAccount CA     ON A.account_id = CA.account_id
        LEFT JOIN MembershipHistory MH ON A.account_id = MH.account_id -- Dùng LEFT JOIN phòng trường hợp chưa có lịch sử hội viên
        LEFT JOIN Membership M      ON MH.membership_id = M.membership_id
        WHERE A.account_id = @account_id
        ORDER BY MH.[year] DESC; -- Lấy lịch sử hội viên năm gần nhất (nếu có)
    END TRY
    BEGIN CATCH
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE();
        RAISERROR (@ErrorMessage, 16, 1);
    END CATCH
END;
GO

GO
CREATE OR ALTER PROCEDURE sp_GetAllMembershipLevels
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        membership_id, 
        membership_type
    FROM Membership
END;
GO

GO
CREATE OR ALTER PROCEDURE sp_CreateCustomerInfo
    @FullName NVARCHAR(50),
    @PhoneNumber CHAR(10)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        -- 1. Kiểm tra trùng số điện thoại
        IF EXISTS (SELECT 1 FROM Customer WHERE phone_number = @PhoneNumber)
        BEGIN
            THROW 51000, N'Số điện thoại đã tồn tại.', 1;
        END

        -- 2. Thêm mới
        INSERT INTO Customer (full_name, phone_number)
        VALUES (@FullName, @PhoneNumber);

        -- 3. Trả về ID vừa tạo và thông báo
        SELECT 
            CAST(SCOPE_IDENTITY() AS INT) AS customer_id, -- Lấy ID vừa sinh ra
            N'Thêm thành công' AS message;
            
    END TRY
    BEGIN CATCH
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE();
        RAISERROR(@ErrorMessage, 16, 1);
    END CATCH
END;
GO

GO
Create OR ALTER PROCEDURE sp_GetCustomerStatistics
    @Year           INT,
    @PeriodType     VARCHAR(20) = 'all',
    @PeriodValue    INT = NULL
AS
BEGIN
    SET NOCOUNT ON;

    -- 1. XÁC ĐỊNH MỐC THỜI GIAN CỦA KỲ BÁO CÁO
    DECLARE @StartDate DATE, @EndDate DATE;
    SET @StartDate = DATEFROMPARTS(@Year, 1, 1);
    SET @EndDate = DATEFROMPARTS(@Year, 12, 31);

    IF @PeriodType = 'quarter' AND @PeriodValue IS NOT NULL
    BEGIN
        SET @StartDate = DATEFROMPARTS(@Year, (@PeriodValue - 1) * 3 + 1, 1);
        SET @EndDate = EOMONTH(DATEFROMPARTS(@Year, @PeriodValue * 3, 1));
    END
    ELSE IF @PeriodType = 'month' AND @PeriodValue IS NOT NULL
    BEGIN
        SET @StartDate = DATEFROMPARTS(@Year, @PeriodValue, 1);
        SET @EndDate = EOMONTH(@StartDate);
    END

    -- 2. LỌC DỮ LIỆU (QUAN TRỌNG NHẤT)
    SELECT 
        C.customer_id,
        A.account_id,
        A.created_at,
        
        -- Logic hiển thị tên hạng
        CASE 
            WHEN A.account_id IS NULL THEN N'Chưa có tài khoản'
            WHEN M.membership_type IS NULL THEN N'Chưa có hạng'
            ELSE M.membership_type 
        END AS membership_type

    INTO #FilteredData
    FROM Customer C
    LEFT JOIN Account A ON C.account_id = A.account_id
    
    -- [LOGIC JOIN]: Chỉ so sánh và lấy hạng của ĐÚNG NĂM BÁO CÁO
    -- (Giúp năm 2030 sẽ ra NULL chứ không lấy nhầm của 2025)
    LEFT JOIN MembershipHistory MH ON A.account_id = MH.account_id 
                                   AND YEAR(MH.[year]) = @Year 
    LEFT JOIN Membership M ON MH.membership_id = M.membership_id

    WHERE 
        -- [LOGIC SO SÁNH THỜI GIAN]
        
        -- Trường hợp 1: Tài khoản được tạo TRƯỚC khi kết thúc kỳ báo cáo
        (A.created_at <= @EndDate) 
        
        -- Trường hợp 2 (Fix lỗi data tương lai): 
        -- Nếu tài khoản tạo sau (vd: 2025) nhưng lại có hạng trong kỳ báo cáo (vd: 2024) thì VẪN LẤY.
        OR (MH.membership_id IS NOT NULL) 
        
        -- Trường hợp 3: Khách chưa có tài khoản
        OR (A.account_id IS NULL);

    -- ======================================================
    -- RESULT 1: KPI TỔNG QUAN
    -- (Đếm tất cả mọi người có liên quan đến năm này)
    -- ======================================================
    SELECT 
        COUNT(*) AS TotalCustomers,
        SUM(CASE WHEN account_id IS NULL THEN 1 ELSE 0 END) AS UnregisteredCount,
        (SELECT TOP 1 membership_type FROM #FilteredData WHERE account_id IS NOT NULL GROUP BY membership_type ORDER BY COUNT(*) DESC) AS TopMembership
    FROM #FilteredData;

    -- ======================================================
    -- RESULT 2: PHÂN BỐ (Biểu đồ tròn)
    -- ======================================================
    SELECT membership_type AS MembershipType, COUNT(*) AS Quantity
    FROM #FilteredData
    GROUP BY membership_type;

    -- ======================================================
    -- RESULT 3: XU HƯỚNG ĐĂNG KÝ MỚI (Biểu đồ đường)
    -- (Ở đây phải so sánh chặt chẽ: Chỉ vẽ những ai ĐÚNG LÀ ĐĂNG KÝ trong kỳ này)
    -- ======================================================
    SELECT 
        FORMAT(created_at, 'MM/yyyy') AS TimeLabel,
        COUNT(*) AS NewRegisters
    FROM #FilteredData
    WHERE created_at IS NOT NULL 
      -- [SO SÁNH CHẶT]: Ngày tạo phải nằm TRONG kỳ báo cáo
      -- Ví dụ: Xem 2024 thì ông tạo 2025 sẽ KHÔNG hiện lên biểu đồ này (dù ông ấy có trong Tổng số KPI)
      AND created_at BETWEEN @StartDate AND @EndDate
    GROUP BY FORMAT(created_at, 'MM/yyyy')
    ORDER BY TimeLabel;

    DROP TABLE #FilteredData;
END;

GO
CREATE OR ALTER PROCEDURE sp_AddPet
    @PetName NVARCHAR(50),      
    @SpeciesId VARCHAR(10),       
    @Gender NVARCHAR(10),         
    @Breed NVARCHAR(50) = NULL,  
    @DateOfBirth DATE = NULL,     
    @HealthCondition NVARCHAR(50) = NULL,
    @CustomerId INT 
AS
BEGIN
    -- Thực hiện Insert
    INSERT INTO Pet (pet_name, species_id, breed, date_of_birth, gender, health_condition, customer_id)
    VALUES (@PetName, @SpeciesId, @Breed, @DateOfBirth, @Gender, @HealthCondition, @CustomerId);

    -- Trả về ID vừa tạo (ép kiểu về INT cho chắc chắn)
    SELECT CAST(SCOPE_IDENTITY() AS INT) AS new_pet_id;
END;
GO


CREATE OR ALTER PROCEDURE sp_UpdatePet
    @PetId INT,                   
    @PetName NVARCHAR(50),      
    @SpeciesId VARCHAR(10),       
    @Gender NVARCHAR(10),       
    @Breed NVARCHAR(50) = NULL,  
    @DateOfBirth DATE = NULL,     
    @HealthCondition NVARCHAR(50) = NULL 
AS
BEGIN
    UPDATE Pet
    SET 
        pet_name = @PetName,
        species_id = @SpeciesId,
        breed = @Breed,
        date_of_birth = @DateOfBirth,
        gender = @Gender,
        health_condition = @HealthCondition
    WHERE pet_id = @PetId;
END;
GO

CREATE OR ALTER PROCEDURE sp_DeletePet
    @PetId INT
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (SELECT 1 FROM Booking WHERE pet_id = @PetId)
    BEGIN
        -- Trả về -1 báo hiệu bị dính khóa ngoại
        SELECT -1 AS ResultCode; 
        RETURN;
    END

    DELETE FROM Pet WHERE pet_id = @PetId;

    IF @@ROWCOUNT > 0
        SELECT 1 AS ResultCode; -- Xóa thành công
    ELSE
        SELECT 0 AS ResultCode; -- Không tìm thấy ID để xóa
END;
GO