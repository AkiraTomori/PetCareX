go
CREATE OR ALTER PROCEDURE sp_FindCustomerByID
    @customer_id INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        SELECT 
            C.customer_id, 
            C.full_name, 
            C.phone_number, 
            CA.loyalty
        FROM Customer C
        JOIN CustomerAccount CA ON C.account_id = CA.account_id
        WHERE C.customer_id = @customer_id;
        
    END TRY
    BEGIN CATCH
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE();
        RAISERROR (@ErrorMessage, 16, 1);
    END CATCH
END;

go
CREATE OR ALTER PROCEDURE sp_GetPetsByCustomerID
    @customer_id INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        SELECT
            P.pet_id,
            P.pet_name,
            S.species_name,
            P.breed,
            P.date_of_birth,  
            P.gender,
            P.health_condition
        FROM Pet P
        JOIN Species S ON P.species_id = S.species_id
        WHERE P.customer_id = @customer_id;
    END TRY
    BEGIN CATCH
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE();
        RAISERROR (@ErrorMessage, 16, 1);
    END CATCH
END;

go
CREATE OR ALTER PROCEDURE sp_GetDetailCustomerAccount
    @customer_id INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        SELECT TOP 1
            C.customer_id,
            C.full_name,
            C.phone_number,
            A.account_id,
            A.email,
            A.citizen_id_card,
            A.gender,
            A.date_of_birth,
            A.created_at,
            CA.loyalty,
            MH.[year],
            M.membership_type,
            M.achieve_threshold_year,
            M.retain_threshold_year
        FROM Customer C
        JOIN Account A          ON C.account_id = A.account_id
        JOIN CustomerAccount CA ON A.account_id = CA.account_id
        JOIN MembershipHistory MH ON A.account_id = MH.account_id
        JOIN Membership M       ON MH.membership_id = M.membership_id
        WHERE C.customer_id = @customer_id
        ORDER BY MH.[year] DESC; -- Lấy lịch sử hội viên năm gần nhất
    END TRY
    BEGIN CATCH
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE();
        RAISERROR (@ErrorMessage, 16, 1);
    END CATCH
END;

go
CREATE OR ALTER PROCEDURE sp_DeleteCustomerFull
    @customer_id INT
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @account_id INT;

    BEGIN TRY
        BEGIN TRANSACTION;

        SELECT @account_id = account_id 
        FROM Customer 
        WHERE customer_id = @customer_id;

        IF @@ROWCOUNT = 0
        BEGIN
            RAISERROR ('Khách hàng không tồn tại.', 16, 1);
        END

        IF @account_id IS NOT NULL
        BEGIN
            DELETE FROM MembershipHistory WHERE account_id = @account_id;
        END

        DELETE FROM Customer WHERE customer_id = @customer_id;

        IF @account_id IS NOT NULL
        BEGIN
            DELETE FROM CustomerAccount WHERE account_id = @account_id;
        END

        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE();
        RAISERROR (@ErrorMessage, 16, 1);
    END CATCH
END;

go
CREATE OR ALTER PROCEDURE sp_GetCustomersPagination
    @Page INT,
    @Limit INT
AS
BEGIN
    DECLARE @Offset INT;
    SET @Offset = (@Page - 1) * @Limit;

    SELECT * FROM (
        SELECT *, ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) AS RowNum
        FROM Customer
    ) AS SubQuery
    WHERE RowNum > @Offset 
    AND RowNum <= (@Offset + @Limit);

    SELECT COUNT(*) as Total FROM Customer;
END
