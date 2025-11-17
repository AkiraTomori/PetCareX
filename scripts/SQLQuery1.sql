CREATE TABLE Admin (
    id INT IDENTITY(1,1) PRIMARY KEY,
    fullName NVARCHAR(50),
    email VARCHAR(50),
    password VARCHAR(50), -- store hashed/encrypted value
    status VARCHAR(50) DEFAULT 'initial', -- possible values: active, inactive, initial
    deleted BIT DEFAULT 0,

	Constraint check_status CHECK(status IN('active', 'inactive', 'initial'))
);

CREATE table Branch (
    branch_id INT IDENTITY(1,1) PRIMARY KEY,
    branch_name NVARCHAR(50),
    branch_address NVARCHAR(100),
    phone CHAR(10),
	status varchar(10),
    open_time VARCHAR(8) DEFAULT '00:00:00',
    close_time VARCHAR(8) DEFAULT '00:00:00'
);
