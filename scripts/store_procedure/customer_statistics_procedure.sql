use PetCareX
go
create or alter procedure sp_getCustomerStatistics
	@branch_id int = null,
	@days_inactive int = 90
as
begin 
	set nocount on;
	
	declare @TotalCustomers int;
	declare @NumberOfInactiveCustomers int;
	DECLARE @ThresholdDate DATETIME2 = DATEADD(DAY, -@days_inactive, SYSUTCDATETIME());
	select @TotalCustomers = count(distinct customer_id)
	from invoice
	where (@branch_id is null or branch_id = @branch_id)
		and invoice_status = 'paid'

	;With CustomerLastVisit as (
		select 
			customer_id,
			max(created_at) as lastTransactionDay
		from Invoice
		where (@branch_id is null or branch_id = @branch_id)
			and invoice_status = 'paid'
		group by customer_id
	)
	select @NumberOfInactiveCustomers = count(customer_id)
		from CustomerLastVisit
		where lastTransactionDay < @ThresholdDate
	SELECT 
        ISNULL(@TotalCustomers, 0) AS TotalCustomers,
        ISNULL(@NumberOfInactiveCustomers, 0) AS InactiveCustomers,
        @days_inactive AS InactiveThresholdDays,
        CASE 
            WHEN @TotalCustomers > 0 THEN 
                CAST(ROUND((CAST(@NumberOfInactiveCustomers AS FLOAT) / @TotalCustomers) * 100, 2) AS DECIMAL(5,2))
            ELSE 0 
        END AS ChurnRatePercent;
end;
go