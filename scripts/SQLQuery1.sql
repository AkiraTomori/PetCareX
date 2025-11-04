CREATE TABLE Admin (
    id INT IDENTITY(1,1) PRIMARY KEY,
    fullName NVARCHAR(50),
    email VARCHAR(50),
    password VARCHAR(50), -- store hashed/encrypted value
    status VARCHAR(50) DEFAULT 'initial', -- possible values: active, inactive, initial
    deleted BIT DEFAULT 0,

	Constraint check_status CHECK(status IN('active', 'inactive', 'initial'))
);

SELECT * FROM ADMIN