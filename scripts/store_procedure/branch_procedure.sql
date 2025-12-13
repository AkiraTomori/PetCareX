USE PetCareX
GO
CREATE OR ALTER FUNCTION dbo.fn_GetNextAutoID (@LastID VARCHAR(50))
RETURNS VARCHAR(50)
AS
BEGIN
    IF @LastID IS NULL OR @LastID = '' RETURN NULL

    DECLARE @i INT
    DECLARE @Prefix VARCHAR(50)
    DECLARE @NumberPart VARCHAR(50)
    DECLARE @NextNumber INT
    DECLARE @NewNumberString VARCHAR(50)
    DECLARE @OriginalLength INT

    -- 1. Tìm vị trí bắt đầu của số (dùng PATINDEX tìm ký tự 0-9 đầu tiên)
    SET @i = PATINDEX('%[0-9]%', @LastID)

    -- Nếu không tìm thấy số nào (ví dụ mã là 'ABC'), trả về nguyên gốc + '1'
    IF @i = 0 RETURN @LastID + '1'

    -- 2. Tách chuỗi
    SET @Prefix = LEFT(@LastID, @i - 1)           -- Lấy phần chữ (VD: 'SP')
    SET @NumberPart = SUBSTRING(@LastID, @i, LEN(@LastID)) -- Lấy phần số (VD: '005')
    SET @OriginalLength = LEN(@NumberPart)        -- Nhớ độ dài gốc (VD: 3)

    -- 3. Tăng giá trị
    SET @NextNumber = CAST(@NumberPart AS INT) + 1

    -- 4. Tạo chuỗi số mới và giữ padding (số lượng số 0)
    SET @NewNumberString = CAST(@NextNumber AS VARCHAR(50))

    -- Nếu số mới ngắn hơn độ dài cũ (VD: tăng lên thành '6' nhưng cũ là '005'), thì chèn thêm '0'
    WHILE LEN(@NewNumberString) < @OriginalLength
    BEGIN
        SET @NewNumberString = '0' + @NewNumberString
    END

    -- 5. Trả về kết quả ghép
    RETURN @Prefix + @NewNumberString
END
GO

GO
CREATE OR ALTER PROCEDURE sp_InsertBranch
    @branch_name NVARCHAR(255),
    @address NVARCHAR(255),
    @phone_number VARCHAR(20),
    @branch_status VARCHAR(50),
    @open_time Time(0),
    @close_time Time(0)
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        BEGIN TRANSACTION;

        -- Logic cũ giữ nguyên
        DECLARE @NewID VARCHAR(20);
        DECLARE @MaxID VARCHAR(20);
        DECLARE @DefaultPrefix VARCHAR(5) = 'B';

        SELECT TOP 1 @MaxID = branch_id 
        FROM Branch WITH (UPDLOCK, SERIALIZABLE)
        WHERE branch_id LIKE @DefaultPrefix + '%'
        ORDER BY LEN(branch_id) DESC, branch_id DESC;

        SET @NewID = dbo.fn_GetNextAutoID(@MaxID);
        IF @NewID IS NULL SET @NewID = @DefaultPrefix + '01';

        INSERT INTO Branch (branch_id, branch_name, address, phone_number, branch_status, open_time, close_time)
        VALUES (@NewID, @branch_name, @address, @phone_number, @branch_status, @open_time, @close_time);

        COMMIT TRANSACTION;
        
        -- ĐÃ XÓA dòng: SELECT * FROM Branch ... 
        -- Không trả về gì cả, chỉ cần không lỗi là được.
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE();
        RAISERROR (@ErrorMessage, 16, 1);
    END CATCH
END;

GO
CREATE OR ALTER PROCEDURE sp_UpdateBranch
    @branch_id VARCHAR(20),
    @branch_name NVARCHAR(255),
    @address NVARCHAR(255),
    @phone_number VARCHAR(20),
    @branch_status VARCHAR(50),
    @open_time Time(0),
    @close_time Time(0)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        -- 1. Kiểm tra xem chi nhánh có tồn tại không
        IF NOT EXISTS (SELECT 1 FROM Branch WHERE branch_id = @branch_id)
        BEGIN
            RAISERROR(N'Chi nhánh không tồn tại.', 16, 1);
            RETURN;
        END

        -- 2. Thực hiện Update
        UPDATE Branch
        SET 
            branch_name   = @branch_name,
            address       = @address,
            phone_number  = @phone_number,
            branch_status = @branch_status,
            open_time     = @open_time,
            close_time    = @close_time
        WHERE branch_id = @branch_id;
        
    END TRY
    BEGIN CATCH
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE();
        RAISERROR (@ErrorMessage, 16, 1);
    END CATCH
END;


GO
CREATE OR ALTER PROCEDURE sp_FindAllBranch
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT * FROM Branch 
END;

GO
CREATE OR ALTER FUNCTION fn_FindBranchByID (@branch_id VARCHAR(10))
RETURNS TABLE
AS
RETURN
(
    SELECT * FROM Branch
    WHERE branch_id = @branch_id
)

GO
CREATE OR ALTER PROCEDURE sp_DeleteBranchServices
    @BranchId VARCHAR(10) -- Kiểm tra lại kiểu dữ liệu ID của bạn (VARCHAR hay INT)
AS
BEGIN
    SET NOCOUNT ON;

    -- Xóa tất cả dịch vụ thuộc về chi nhánh này
    DELETE FROM BranchService
    WHERE branch_id = @BranchId;
END;
GO


CREATE OR ALTER PROCEDURE sp_CloseBranchTransfers
    @BranchId VARCHAR(10) 
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE TransferHistory
    SET end_date = GETDATE()
    WHERE branch_id = @BranchId AND end_date IS NULL;
END;
GO


CREATE OR ALTER PROCEDURE sp_GetActiveBranchesByService
    @ServiceId VARCHAR(10)
AS
BEGIN
    SET NOCOUNT ON;
    SELECT 
        B.branch_id,
        B.branch_name
    FROM BranchService BS
    JOIN Branch B ON BS.branch_id = B.branch_id
    WHERE 
        BS.service_id = @ServiceId  
        AND B.branch_status = 'active';        
END;
GO


CREATE OR ALTER PROCEDURE sp_GetAllServicesStatus
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        service_id, 
        service_name, 
        service_description, 
        service_status -- Cột quan trọng để phân loại
    FROM Service
    -- Không cần WHERE vì ta muốn lấy cả active và inactive
    ORDER BY service_name ASC;
END;
GO