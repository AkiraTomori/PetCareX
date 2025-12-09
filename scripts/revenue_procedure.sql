GO
CREATE OR ALTER PROCEDURE sp_GetRawInvoiceData
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        i.invoice_id,
        i.total_price,
        i.created_at,
        i.invoice_type,
        i.branch_id,
        b.branch_name
    FROM Invoice i
    JOIN Branch b ON i.branch_id = b.branch_id
    WHERE i.invoice_status = 'paid'
    ORDER BY i.created_at DESC;
END;
GO