-- ========================================
-- DIRECT DATABASE CHECK FOR INVOICE #70004
-- ========================================
USE PetCareX;
GO

PRINT '========================================';
PRINT '1. Checking if Invoice #70004 exists:';
PRINT '========================================';
SELECT 
    invoice_id,
    invoice_type,
    invoice_status,
    total_price,
    customer_id,
    staff_id,
    branch_id,
    created_at
FROM Invoice 
WHERE invoice_id = 70004;

PRINT '';
PRINT '========================================';
PRINT '2. Checking ProductInvoiceDetail:';
PRINT '========================================';
SELECT *
FROM ProductInvoiceDetail
WHERE invoice_id = 70004;

PRINT '';
PRINT '========================================';
PRINT '3. Testing SP directly:';
PRINT '========================================';
EXEC sp_GetProductInvoiceDetail @InvoiceId = 70004;

PRINT '';
PRINT '========================================';
PRINT '4. Check all product invoices:';
PRINT   '========================================';
SELECT TOP 10
    I.invoice_id,
    I.invoice_type,
    I.created_at,
    C.full_name AS customer_name
FROM Invoice I
LEFT JOIN Customer C ON I.customer_id = C.customer_id
WHERE I.invoice_type = 'product'
ORDER BY I.created_at DESC;
