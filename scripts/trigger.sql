USE PetCareX
GO

CREATE OR ALTER TRIGGER TR_Prevent_Duplicate_Manager
ON TranferHistory
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (
        SELECT 1
    FROM Inserted i
        JOIN Staff s ON i.staff_id = s.staff_id
        JOIN Account a ON s.account_id = a.account_id
    WHERE a.role_id = 'R02' 
        AND i.end_date IS NULL
        AND EXISTS (                
              SELECT 1
        FROM TranferHistory th
            JOIN Staff s2 ON th.staff_id = s2.staff_id
            JOIN Account a2 ON s2.account_id = a2.account_id
        WHERE th.branch_id = i.branch_id 
            AND th.end_date IS NULL
            AND a2.role_id = 'R02' 
            AND th.staff_id <> i.staff_id 
          )
    )
    BEGIN
        RAISERROR (N'LỖI: Chi nhánh này đã có Quản lý (R02) đang hoạt động. Vui lòng kết thúc nhiệm kỳ người cũ trước.', 16, 1);
        ROLLBACK TRANSACTION;
        RETURN;
    END
END;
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

    INSERT INTO Role (role_id, role_name, role_code, role_description)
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

    INSERT INTO Membership (membership_id, membership_type, achieve_threshold_year, retain_threshold_year)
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

    INSERT INTO Species (species_id, species_name, species_description)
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

    INSERT INTO Service (service_id, service_name, service_status, service_description)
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

    INSERT INTO Branch (branch_id, branch_name, address, phone_number, branch_status, deleted, open_time, close_time)
    SELECT 
        'BR' + RIGHT('00' + CAST(@MaxID + ROW_NUMBER() OVER(ORDER BY (SELECT 1)) AS VARCHAR), 2),
        branch_name, address, phone_number, branch_status, deleted, open_time, close_time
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

    INSERT INTO Disease (disease_id, disease_name, disease_description)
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

    INSERT INTO ExaminationType (exam_type_id, exam_type_name, exam_type_code, exam_price)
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

    INSERT INTO VaccinePackage (vaccine_package_id, vaccine_package_name, vaccine_package_discount)
    SELECT 
        'VP' + RIGHT('00' + CAST(@MaxID + ROW_NUMBER() OVER(ORDER BY (SELECT 1)) AS VARCHAR), 2),
        vaccine_package_name, vaccine_package_discount
    FROM inserted;
END;
GO