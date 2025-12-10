USE PetCareX
go
CREATE OR ALTER PROCEDURE sp_GetAllServices
AS
BEGIN
    SELECT * FROM Service;
END;

go
CREATE OR ALTER PROCEDURE sp_InsertService
    @service_name NVARCHAR(50),
    @service_status VARCHAR(8),
    @service_description NVARCHAR(255)
AS
BEGIN
    SET NOCOUNT ON;
    
    -- Khai báo biến để hứng ID mới và ID cũ
    DECLARE @NewID VARCHAR(10);
    DECLARE @LastID VARCHAR(10);

    BEGIN TRY
        BEGIN TRANSACTION; 

        SELECT TOP 1 @LastID = service_id 
        FROM Service WITH (UPDLOCK, HOLDLOCK) 
        ORDER BY service_id DESC;

        -- BƯỚC 2: Tính toán ID mới
        IF @LastID IS NULL
        BEGIN
            -- Nếu bảng chưa có dữ liệu, khởi tạo mã đầu tiên
            SET @NewID = 'SV001'; -- Bạn có thể sửa 'SV' thành prefix bạn muốn
        END
        ELSE
        BEGIN
            SET @NewID = dbo.fn_GetNextAutoID(@LastID);
        END

        INSERT INTO Service (service_id, service_name, service_status, service_description)
        VALUES (@NewID, @service_name, @service_status, @service_description);

        COMMIT TRANSACTION;
        
        -- (Tùy chọn) Trả về ID vừa tạo để Node.js biết
        SELECT @NewID AS new_service_id;

    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE();
        DECLARE @ErrorSeverity INT = ERROR_SEVERITY();
        DECLARE @ErrorState INT = ERROR_STATE();
        RAISERROR (@ErrorMessage, @ErrorSeverity, @ErrorState);
    END CATCH
END;

go
CREATE OR ALTER PROCEDURE sp_DeleteBranchService
    @service_id VARCHAR(10)
AS
BEGIN
    SET NOCOUNT ON;
    
    -- Chỉ thực hiện xóa ở bảng BranchService
    DELETE FROM BranchService 
    WHERE service_id = @service_id;
END;

go
CREATE OR ALTER PROCEDURE sp_DeleteService
    @service_id VARCHAR(10)
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        DELETE FROM Service 
        WHERE service_id = @service_id;
    END TRY
    BEGIN CATCH
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE();
        RAISERROR (@ErrorMessage, 16, 1);
    END CATCH
END;

go
CREATE OR ALTER PROCEDURE sp_UpdateService
    @service_id VARCHAR(50),
    @service_name NVARCHAR(50),
    @service_status VARCHAR(8),
    @service_description NVARCHAR(255)
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        UPDATE Service
        SET 
            service_name = @service_name,
            service_status = @service_status,
            service_description = @service_description
        WHERE service_id = @service_id;

        IF @@ROWCOUNT = 0
        BEGIN
            RAISERROR ('Không tìm thấy Service ID để cập nhật.', 16, 1);
        END
    END TRY
    BEGIN CATCH
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE();
        RAISERROR (@ErrorMessage, 16, 1);
    END CATCH
END;

GO
CREATE OR ALTER PROCEDURE sp_InsertBranchService
    @service_id VARCHAR(10),
    @branch_id VARCHAR(10)
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        INSERT INTO BranchService (service_id, branch_id)
        VALUES (@service_id, @branch_id);
    END TRY
    BEGIN CATCH
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE();
        RAISERROR (@ErrorMessage, 16, 1);
    END CATCH
END;