USE PetCareX
go
CREATE OR ALTER PROCEDURE sp_FindAccountByEmail
    @Email VARCHAR(70) 
AS
BEGIN
   
    SELECT *
    FROM Account
    WHERE email = @Email;
END;


GO
CREATE OR ALTER PROCEDURE sp_VerifyAdminToken
    @Email VARCHAR(70),
    @AccountId INT
AS
BEGIN
    SELECT 
        A.*, 
        R.role_code
    FROM Account AS A
    JOIN Role AS R 
        ON A.role_id = R.role_id
    WHERE 
        A.email = @Email 
        AND A.account_id = @AccountId;
END;


GO
CREATE OR ALTER FUNCTION dbo.fn_GetManagerIDByBranch (@BranchId VARCHAR(10))
RETURNS INT
AS
BEGIN
    DECLARE @ManagerId INT;

    SELECT TOP 1 @ManagerId = S.staff_id
    FROM Staff S
    JOIN TransferHistory TH ON S.staff_id = TH.staff_id
    JOIN Account A ON S.account_id = A.account_id
    JOIN Role R ON A.role_id = R.role_id
    WHERE 
        TH.branch_id = @BranchId 
        AND TH.end_date IS NULL        
        AND R.role_code = 'MANAGER'
    RETURN @ManagerId; 
END

GO
CREATE OR ALTER PROCEDURE CreateStaffWithAccount
    @FullName         NVARCHAR(50),
    @CitizenIdCard    Char(12),
    @DateOfBirth      DATE,
    @Gender           NVARCHAR(3),
    @Salary           DECIMAL(15,2),
    @RoleId           VARCHAR(10),
    @BranchId         VARCHAR(10),        
    @StartDate        DATE,
    @PhoneNumber      CHAR(10),
    @Email            VARCHAR(70),
    @PasswordHash     VARCHAR(250),

    @Success          BIT OUTPUT 
AS
BEGIN
    SET NOCOUNT ON;
    
    SET @Success = 0;

    BEGIN TRY
        BEGIN TRAN;

        DECLARE @FoundManageId INT;
        SET @FoundManageId = dbo.fn_GetManagerIDByBranch(@BranchId);
        IF @RoleId = 'R02' SET @FoundManageId = NULL;

        DECLARE @OutAccountId INT;
        INSERT INTO Account (email, citizen_id_card, gender, date_of_birth, password, created_at, role_id)
        VALUES (@Email, @CitizenIdCard, @Gender, @DateOfBirth, @PasswordHash, SYSDATETIME(), @RoleId);
        SET @OutAccountId = SCOPE_IDENTITY();

        DECLARE @OutStaffId INT;
        INSERT INTO Staff (full_name, start_date, salary, years_of_experience, phone_number, manage_id, account_id)
        VALUES (@FullName, @StartDate, @Salary, 0, @PhoneNumber, @FoundManageId, @OutAccountId);
        SET @OutStaffId = SCOPE_IDENTITY();

        INSERT INTO TransferHistory(staff_id, branch_id, start_date, end_date)
        VALUES (@OutStaffId, @BranchId, @StartDate, NULL);

        SET @Success = 1;

        COMMIT TRAN;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRAN;
        
        SET @Success = 0;

        PRINT 'Lỗi: ' + ERROR_MESSAGE(); 
    END CATCH;
END;


GO
CREATE OR ALTER PROCEDURE sp_DeleteStaff
    @StaffId INT,
    @Success BIT OUTPUT,
    @ErrorMessage NVARCHAR(4000) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    SET @Success = 0; 

    BEGIN TRY
        BEGIN TRAN;

        IF NOT EXISTS (SELECT 1 FROM Staff WHERE staff_id = @StaffId)
        BEGIN
            SET @ErrorMessage = N'Nhân viên không tồn tại.';
            ROLLBACK TRAN;
            RETURN;
        END

        DECLARE @AccountId INT;
        SELECT @AccountId = account_id FROM Staff WHERE staff_id = @StaffId;

        DELETE FROM TransferHistory WHERE staff_id = @StaffId;

        UPDATE Staff 
        SET manage_id = NULL 
        WHERE manage_id = @StaffId;

        -- 4. Xóa nhân viên trong bảng Staff
        DELETE FROM Staff WHERE staff_id = @StaffId;

        -- 5. Xóa tài khoản trong bảng Account
        IF @AccountId IS NOT NULL
        BEGIN
            DELETE FROM Account WHERE account_id = @AccountId;
        END

        -- Thành công
        SET @Success = 1;
        COMMIT TRAN;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRAN;
        
        SET @Success = 0;
        SET @ErrorMessage = ERROR_MESSAGE();
    END CATCH;
END;

GO
CREATE OR ALTER PROCEDURE CheckStaffDataChanged
    @StaffId         INT,

    @FullName        NVARCHAR(50),
    @CitizenIdCard   CHAR(12),
    @DateOfBirth     DATE,
    @Gender          NVARCHAR(3),
    @Salary          DECIMAL(15,2),
    @RoleId          VARCHAR(10),
    @BranchId        VARCHAR(10),
    @StartDate       DATE,          
    @PhoneNumber     CHAR(10),
    @Email           VARCHAR(70),
    @ManageId        INT = NULL,

    @IsSame          BIT OUTPUT      
AS
BEGIN
    SET NOCOUNT ON;


    IF EXISTS (
        SELECT 1
        FROM Staff S
        JOIN Account A
          ON S.account_id = A.account_id
        LEFT JOIN TransferHistory TH
          ON TH.staff_id = S.staff_id
         AND TH.end_date IS NULL    -- chi nhánh hiện tại

        WHERE S.staff_id = @StaffId
          AND S.full_name					   = @FullName
          AND A.citizen_id_card                = @CitizenIdCard
          AND A.date_of_birth                  = @DateOfBirth
          AND A.gender                         = @Gender
          AND S.salary                         = @Salary
          AND A.role_id                        = @RoleId
          AND TH.branch_id                     = @BranchId
          AND S.start_date                     = @StartDate
          AND S.phone_number                   = @PhoneNumber
          AND A.email                          = @Email
         AND ISNULL(S.manage_id, 0) = ISNULL(@ManageId, 0)

    )
    BEGIN
        SET @IsSame = 1; -- hoàn toàn giống, không có gì thay đổi
    END
    ELSE
    BEGIN
        SET @IsSame = 0; -- có ít nhất 1 field khác
    END
END;
GO

GO
CREATE OR ALTER PROCEDURE sp_GetStaffCurrentBranch
    @StaffId INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT TOP 1 
        TH.branch_id,
        B.branch_name,
        TH.start_date
    FROM TransferHistory TH
    JOIN Branch B ON TH.branch_id = B.branch_id
    WHERE TH.staff_id = @StaffId 
      AND TH.end_date IS NULL; 
END;
GO


GO
CREATE OR ALTER PROCEDURE sp_UpdateStaffInfo
    @StaffId         INT,
    @FullName        NVARCHAR(50),
    @CitizenIdCard   CHAR(12),
    @DateOfBirth     DATE,
    @Gender          NVARCHAR(3),
    @Salary          DECIMAL(15,2),
    @RoleId          VARCHAR(10),
    @BranchId        VARCHAR(10), -- Chi nhánh mới (có thể giống hoặc khác cũ)
    @StartDate       DATE,
    @PhoneNumber     CHAR(10),
    @Email           VARCHAR(70),

    @Success         BIT OUTPUT,
    @ErrorMessage    NVARCHAR(4000) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    SET @Success = 0;

    BEGIN TRY
        BEGIN TRAN;

        -- 1. Tìm AccountId của nhân viên này
        DECLARE @AccountId INT;
        SELECT @AccountId = account_id FROM Staff WHERE staff_id = @StaffId;

        IF @AccountId IS NULL
        BEGIN
            SET @ErrorMessage = N'Không tìm thấy nhân viên.';
            ROLLBACK TRAN;
            RETURN;
        END

        -- 2. Tính toán người quản lý (ManageId) dựa trên Chi nhánh và Chức vụ
        DECLARE @NewManageId INT;
        SET @NewManageId = dbo.fn_GetManagerIDByBranch(@BranchId); -- Hàm tìm quản lý (đã viết ở bài trước)

        -- Nếu chức vụ là Quản lý (R02), hoặc tự mình là quản lý -> Set NULL
        IF @RoleId = 'R02' OR @NewManageId = @StaffId
        BEGIN
            SET @NewManageId = NULL;
        END

        -- 3. Update bảng Account
        UPDATE Account
        SET 
            citizen_id_card = @CitizenIdCard,
            date_of_birth   = @DateOfBirth,
            gender          = @Gender,
            role_id         = @RoleId,
            email           = @Email
        WHERE account_id = @AccountId;

        -- 4. Update bảng Staff
        UPDATE Staff
        SET 
            full_name       = @FullName,
            salary          = @Salary,
            start_date      = @StartDate,
            phone_number    = @PhoneNumber,
            manage_id       = @NewManageId -- Cập nhật người quản lý mới
        WHERE staff_id = @StaffId;

        DECLARE @CurrentBranch VARCHAR(10);
        SELECT TOP 1 @CurrentBranch = branch_id 
        FROM TransferHistory 
        WHERE staff_id = @StaffId AND end_date IS NULL;

        IF @CurrentBranch IS NOT NULL AND @CurrentBranch <> @BranchId
        BEGIN
            UPDATE TransferHistory
            SET end_date = GETDATE()
            WHERE staff_id = @StaffId AND end_date IS NULL;

            INSERT INTO TransferHistory (staff_id, branch_id, start_date, end_date)
            VALUES (@StaffId, @BranchId, GETDATE(), NULL);
        END
        ELSE IF @CurrentBranch IS NULL 
        BEGIN
            INSERT INTO TransferHistory (staff_id, branch_id, start_date, end_date)
            VALUES (@StaffId, @BranchId, @StartDate, NULL);
        END

        -- Thành công
        SET @Success = 1;
        COMMIT TRAN;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRAN;
        SET @Success = 0;
        SET @ErrorMessage = ERROR_MESSAGE();
    END CATCH;
END;
GO

GO
CREATE OR ALTER PROCEDURE sp_RegisterUser
    @email VARCHAR(70),
    @password VARCHAR(250),
    @citizen_id_card CHAR(12), 
    @phone_number CHAR(10),    
    @full_name NVARCHAR(50),
    @gender NVARCHAR(3),       
    @date_of_birth DATE       
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @new_account_id INT;
    
    DECLARE @DEFAULT_ROLE VARCHAR(10) = 'R06';      
    DECLARE @DEFAULT_MEMBERSHIP VARCHAR(10) = 'MS01'; 

    BEGIN TRY
        BEGIN TRANSACTION;

        -- Check CCCD/CMND
        IF EXISTS (SELECT 1 FROM Account WHERE citizen_id_card = @citizen_id_card)
            RAISERROR(N'Số CCCD/CMND này đã được đăng ký.', 16, 1);

        IF EXISTS (SELECT 1 FROM Customer WHERE phone_number = @phone_number AND account_id IS NOT NULL)
            RAISERROR(N'Số điện thoại này đã gắn với một tài khoản khác.', 16, 1);

        INSERT INTO Account (email, password, citizen_id_card, gender, date_of_birth, role_id, created_at)
        VALUES (@email, @password, @citizen_id_card, @gender, @date_of_birth, @DEFAULT_ROLE, SYSUTCDATETIME());

        SET @new_account_id = SCOPE_IDENTITY();

        IF EXISTS (SELECT 1 FROM Customer WHERE phone_number = @phone_number)
        BEGIN
            UPDATE Customer
            SET 
                account_id = @new_account_id,
                full_name = @full_name -- Cập nhật tên mới nhất khách nhập
            WHERE phone_number = @phone_number;
        END
        ELSE
        BEGIN
            INSERT INTO Customer (full_name, phone_number, account_id)
            VALUES (@full_name, @phone_number, @new_account_id);
        END

        INSERT INTO CustomerAccount (account_id, loyalty)
        VALUES (@new_account_id, 0); -- Mặc định 0 điểm

        INSERT INTO MembershipHistory (membership_id, account_id, [year])
        VALUES (@DEFAULT_MEMBERSHIP, @new_account_id, GETDATE());

        COMMIT TRANSACTION;

        -- Trả về ID để FE biết
        SELECT @new_account_id AS new_account_id;

    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE();
        RAISERROR (@ErrorMessage, 16, 1);
    END CATCH
END;


GO
CREATE OR ALTER PROCEDURE CheckStaffDataChanged_Self
    @StaffId         INT,
    @FullName        NVARCHAR(50),
    @CitizenIdCard   CHAR(12),
    @DateOfBirth     DATE,
    @Gender          NVARCHAR(3),
    @PhoneNumber     CHAR(10),
    @Email           VARCHAR(70),
    @IsSame          BIT OUTPUT      
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (
        SELECT 1
        FROM Staff S
        JOIN Account A ON S.account_id = A.account_id
        WHERE S.staff_id = @StaffId
          AND S.full_name             = @FullName
          AND A.citizen_id_card       = @CitizenIdCard
          AND A.date_of_birth         = @DateOfBirth
          AND A.gender                = @Gender
          AND S.phone_number          = @PhoneNumber
          AND A.email                 = @Email
    )
    BEGIN
        SET @IsSame = 1; -- Dữ liệu y hệt, không cần update
    END
    ELSE
    BEGIN
        SET @IsSame = 0; -- Có thay đổi thông tin cá nhân
    END
END;
GO

CREATE OR ALTER PROCEDURE sp_UpdateStaffInfo_Self
    @StaffId         INT,
    @FullName        NVARCHAR(50),
    @CitizenIdCard   CHAR(12),
    @DateOfBirth     DATE,
    @Gender          NVARCHAR(3),
    @PhoneNumber     CHAR(10),
    @Email           VARCHAR(70),

    @Success         BIT OUTPUT,
    @ErrorMessage    NVARCHAR(4000) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    SET @Success = 0;

    BEGIN TRY
        BEGIN TRAN;

        DECLARE @AccountId INT;
        SELECT @AccountId = account_id FROM Staff WHERE staff_id = @StaffId;

        IF @AccountId IS NULL
        BEGIN
            SET @ErrorMessage = N'Không tìm thấy nhân viên.';
            ROLLBACK TRAN;
            RETURN;
        END

        UPDATE Account
        SET 
            citizen_id_card = @CitizenIdCard,
            date_of_birth   = @DateOfBirth,
            gender          = @Gender,
            email           = @Email
        WHERE account_id = @AccountId;

        UPDATE Staff
        SET 
            full_name       = @FullName,
            phone_number    = @PhoneNumber
        WHERE staff_id = @StaffId;

        SET @Success = 1;
        COMMIT TRAN;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRAN;
        SET @Success = 0;
        SET @ErrorMessage = ERROR_MESSAGE();
    END CATCH;
END;
GO

GO
Create OR ALTER PROCEDURE sp_GetStaffPagination
    @Page INT,
    @Limit INT,
    @SearchText NVARCHAR(100) = NULL, 
    @RoleId VARCHAR(10) = NULL,       
    @BranchId VARCHAR(10) = NULL    
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @Offset INT = (@Page - 1) * @Limit;

    ;WITH FilteredStaff AS (
        SELECT 
            S.staff_id, S.full_name, S.phone_number, S.salary, S.start_date, S.manage_id,
            A.email, A.role_id, 
            R.role_name, -- Lấy luôn tên chức vụ
            TH.branch_id -- Lấy chi nhánh hiện tại
        FROM Staff S
        JOIN Account A ON S.account_id = A.account_id
        LEFT JOIN Role R ON A.role_id = R.role_id
        -- Join để lấy chi nhánh hiện tại (đang làm việc)
        LEFT JOIN TransferHistory TH ON S.staff_id = TH.staff_id AND TH.end_date IS NULL
        WHERE 
            (@SearchText IS NULL OR S.full_name LIKE N'%' + @SearchText + '%' OR S.phone_number LIKE '%' + @SearchText + '%' OR A.email LIKE '%' + @SearchText + '%')
            AND (@RoleId IS NULL OR A.role_id = @RoleId)
            AND (@BranchId IS NULL OR TH.branch_id = @BranchId)
    )

    SELECT * FROM (
        SELECT *, ROW_NUMBER() OVER (ORDER BY staff_id DESC) AS RowNum
        FROM FilteredStaff
    ) AS SubQuery
    WHERE RowNum > @Offset AND RowNum <= (@Offset + @Limit);

    SELECT COUNT(*) AS Total
    FROM Staff S
    JOIN Account A ON S.account_id = A.account_id
    LEFT JOIN TransferHistory TH ON S.staff_id = TH.staff_id AND TH.end_date IS NULL
    WHERE 
        (@SearchText IS NULL OR S.full_name LIKE N'%' + @SearchText + '%' OR S.phone_number LIKE '%' + @SearchText + '%')
        AND (@RoleId IS NULL OR A.role_id = @RoleId)
        AND (@BranchId IS NULL OR TH.branch_id = @BranchId);
END;

GO
CREATE OR ALTER PROCEDURE CheckStaffDataChanged_Self
    @StaffId         INT,
    @FullName        NVARCHAR(50),
    @CitizenIdCard   CHAR(12),
    @DateOfBirth     DATE,
    @Gender          NVARCHAR(3),
    @PhoneNumber     CHAR(10),
    @Email           VARCHAR(70),
    @IsSame          BIT OUTPUT      
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (
        SELECT 1
        FROM Staff S
        JOIN Account A ON S.account_id = A.account_id
        WHERE S.staff_id = @StaffId
          AND S.full_name             = @FullName
          AND A.citizen_id_card       = @CitizenIdCard
          AND A.date_of_birth         = @DateOfBirth
          AND A.gender                = @Gender
          AND S.phone_number          = @PhoneNumber
          AND A.email                 = @Email
    )
    BEGIN
        SET @IsSame = 1; -- Dữ liệu y hệt, không cần update
    END
    ELSE
    BEGIN
        SET @IsSame = 0; -- Có thay đổi thông tin cá nhân
    END
END;
GO