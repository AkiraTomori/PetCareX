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