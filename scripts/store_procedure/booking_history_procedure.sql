USE PetCareX
GO
CREATE OR ALTER PROCEDURE sp_GetBookingsByCustomerPagination
    @Page INT = 1,
    @Limit INT = 10,
    @user_id INT
AS
BEGIN
    SET NOCOUNT ON;

    -- Validate parameters
    IF @Page < 1 SET @Page = 1;
    IF @Limit < 1 SET @Limit = 10;

    -- Calculate offset
    DECLARE @Offset INT = (@Page - 1) * @Limit;

    -- Get total count for pagination
    DECLARE @TotalCount INT;
    
    SELECT @TotalCount = COUNT(*)
    FROM Booking B
    INNER JOIN Pet P ON B.pet_id = P.pet_id
    WHERE P.customer_id = @user_id;

    -- Get paginated booking list with details
    SELECT 
        B.booking_id,
        B.booking_date,
        B.booking_time,
        B.booking_status,
        B.booking_type,
        BR.branch_id,
        BR.branch_name,
        BR.address AS branch_address,
        BR.phone_number AS branch_phone,
        P.pet_id,
        P.pet_name,
        P.breed AS pet_breed,
        P.gender AS pet_gender,
        SP.species_name
    FROM Booking B
    INNER JOIN Pet P ON B.pet_id = P.pet_id
    INNER JOIN Species SP ON P.species_id = SP.species_id
    INNER JOIN Branch BR ON B.branch_id = BR.branch_id
    WHERE P.customer_id = @user_id
    ORDER BY B.booking_date DESC, B.booking_time DESC
    OFFSET @Offset ROWS
    FETCH NEXT @Limit ROWS ONLY;

    -- Return total count
    SELECT @TotalCount AS Total;

END;
GO

