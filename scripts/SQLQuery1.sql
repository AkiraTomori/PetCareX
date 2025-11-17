CREATE table Branch (
    branch_id INT IDENTITY(1,1) PRIMARY KEY,
    branch_name NVARCHAR(50),
    branch_address NVARCHAR(100),
    phone CHAR(10),
	status varchar(10),
    open_time VARCHAR(8) DEFAULT '00:00:00',
    close_time VARCHAR(8) DEFAULT '00:00:00'
);



CREATE TABLE Role (
    role_id INT IDENTITY (1, 1) PRIMARY KEY, 
    role_name NVARCHAR(50) NOT NULL,
    description NVARCHAR(50)
);


CREATE TABLE Account (
    account_id INT IDENTITY(1,1) PRIMARY KEY,
    email VARCHAR(50) UNIQUE,
    [password] VARCHAR(100),
    role_id INT DEFAULT 1,
    created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),

    CONSTRAINT FK_Account_Role
        FOREIGN KEY (role_id) REFERENCES Role(role_id)
);


CREATE TABLE Permission (
    permission_id INT IDENTITY(1,1) PRIMARY KEY,
    permission_code NVARCHAR(50) NOT NULL UNIQUE,   
    description NVARCHAR(100)
);


CREATE TABLE RolePermission (
    role_id INT NOT NULL,
    permission_id INT NOT NULL,

    CONSTRAINT PK_RolePermission PRIMARY KEY (role_id, permission_id),

    CONSTRAINT FK_RolePermission_Role
        FOREIGN KEY (role_id) REFERENCES Role(role_id),

    CONSTRAINT FK_RolePermission_Permission
        FOREIGN KEY (permission_id) REFERENCES Permission(permission_id)
);


INSERT INTO Role (role_name, description)
VALUES ('client', 'client (only access pages of client)'),
       ('admin', 'Administrator'),
       ('service_manager', 'Manage services');



insert into Account (email, password, role_id)
values ('20102005tiennguyen@gmail.com', '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 2) --default password after be hashed: Admin123@