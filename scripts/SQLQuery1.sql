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
    role_name NVARCHAR(250) NOT NULL,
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


CREATE TABLE InfoStaff (
    user_id      INT IDENTITY(1,1) PRIMARY KEY,
    full_name        NVARCHAR(100) NOT NULL,
    citizen_id_card  CHAR(12),
    gender           NVARCHAR(3),
    birthday         DATE,
    phone           CHAR(10),
    salary           DECIMAL(15, 2),
    account_id       INT NOT NULL,

    CONSTRAINT FK_InfoStaff_Account
        FOREIGN KEY (account_id) REFERENCES Account(account_id)
);

CREATE TABLE InfoUser (
    user_id      INT IDENTITY(1,1) PRIMARY KEY,
    full_name        NVARCHAR(100) NOT NULL,
    citizen_id_card  CHAR(12),
    gender           NVARCHAR(3),
    birthday         DATE,
    phone           CHAR(10),
    account_id       INT NOT NULL,

    CONSTRAINT FK_InfoUser_Account
        FOREIGN KEY (account_id) REFERENCES Account(account_id)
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



INSERT INTO Branch (
    branch_name,
    branch_address,
    phone,
    status,
    open_time,
    close_time
)
VALUES
    (N'PetCare - Hà Nội',
     N'123 Hoàng Quốc Việt, Quận Cầu Giấy, Hà Nội',
     '0241234567',
     'active',
     '08:00:00',
     '21:00:00'),

    (N'PetCare - TP Hồ Chí Minh',
     N'45 Nguyễn Thị Minh Khai, Quận 1, TP Hồ Chí Minh',
     '0281234567',
     'active',
     '08:00:00',
     '21:00:00'),

    (N'PetCare Branch - Đà Nẵng',
     N'89 Phan Châu Trinh, Quận Hải Châu, Đà Nẵng',
     '0236123456',
     'active',
     '08:00:00',
     '21:00:00'),

    (N'PetCare - Hải Phòng',
     N'56 Lạch Tray, Quận Ngô Quyền, Hải Phòng',
     '0225123456',
     'active',
     '08:00:00',
     '21:00:00'),

    (N'PetCare - Cần Thơ',
     N'12 Nguyễn Trãi, Quận Ninh Kiều, Cần Thơ',
     '0292123456',
     'active',
     '08:00:00',
     '21:00:00'),

    (N'PetCare Branch - Bình Dương',
     N'101 Đại Lộ Bình Dương, TP Thủ Dầu Một, Bình Dương',
     '0274123456',
     'active',
     '08:00:00',
     '21:00:00'),

    (N'PetCare Branch - Đồng Nai',
     N'78 Phạm Văn Thuận, TP Biên Hòa, Đồng Nai',
     '0251123456',
     'active',
     '08:00:00',
     '21:00:00'),

    (N'PetCare - Khánh Hòa',
     N'234 Trần Phú, TP Nha Trang, Khánh Hòa',
     '0258123456',
     'active',
     '08:00:00',
     '21:00:00'),

    (N'PetCare - Nghệ An',
     N'67 Lê Lợi, TP Vinh, Nghệ An',
     '0238123456',
     'active',
     '08:00:00',
     '21:00:00'),

    (N'PetCare - Thừa Thiên Huế',
     N'90 Hùng Vương, TP Huế, Thừa Thiên Huế',
     '0234123456',
     'active',
     '08:00:00',
     '21:00:00');


CREATE TABLE Service (
    service_id INT IDENTITY(1,1) PRIMARY KEY,
    service_name NVARCHAR(50),
    status VARCHAR(10),
    description NVARCHAR(100)
);

CREATE TABLE ServiceBranch (
    service_id INT NOT NULL,
    branch_id INT NOT NULL,
    CONSTRAINT PK_ServiceBranch PRIMARY KEY (service_id, branch_id),
    
    CONSTRAINT FK_ServiceBranch_Service FOREIGN KEY (service_id)
        REFERENCES Service(service_id),

    CONSTRAINT FK_ServiceBranch_Branch FOREIGN KEY (branch_id)
        REFERENCES Branch(branch_id)
);