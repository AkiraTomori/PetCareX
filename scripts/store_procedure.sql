USE PetCareX;
GO

CREATE OR ALTER PROCEDURE sp_GetCurrentBranchManager
    @BranchID VARCHAR(10)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        s.staff_id,
        s.full_name,
        s.phone_number,
        th.start_date,
        b.branch_name
    FROM TranferHistory th
    JOIN Staff s ON th.staff_id = s.staff_id
    JOIN Account a ON s.account_id = a.account_id
    JOIN Branch b ON th.branch_id = b.branch_id
    WHERE 
        th.branch_id = @BranchID
        AND th.end_date IS NULL  -- Đang làm việc
        AND a.role_id = 'R02';   -- Là Quản lý
END
GO

EXEC sp_GetCurrentBranchManager 'B03';