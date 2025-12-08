USE PetCareX;
GO

ALTER TABLE Account
ADD CONSTRAINT CK_Account_EmployeeAge
CHECK (
    role_id = 'R06'
    OR
    date_of_birth <= DATEADD(YEAR, -22, GETDATE())
)