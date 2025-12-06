IF DB_ID('PetCareX') IS NULL
   CREATE DATABASE PetCareX;
GO
USE PetCareX;
GO


CREATE TABLE Role (
    role_id        INT          NOT NULL PRIMARY KEY,
    role_name      NVARCHAR(50) NOT NULL,
    role_code      VARCHAR(20)  NOT NULL UNIQUE,
    description    NVARCHAR(255)
);

CREATE TABLE Account (
    account_id       INT           NOT NULL PRIMARY KEY,
    email            VARCHAR(70) NOT NULL UNIQUE,
    citizen_id_card  CHAR(12)  UNIQUE,
    gender           NVAR   CHAR(3),
    date_of_birth    DATE,
    password         VARCHAR(255) NOT NULL,
    created_at		 DATETIME2(0) NOT NULL DEFAULT SYSUTCDATETIME(),
    role_id          INT          NOT NULL DEFAULT 3,
    CONSTRAINT FK_Account_Role FOREIGN KEY (role_id)
        REFERENCES Role(role_id)
);

CREATE TABLE Staff (
    staff_id            INT           NOT NULL PRIMARY KEY,
    full_name           NVARCHAR(50) NOT NULL,
    start_date          DATE          NOT NULL,
    salary              DECIMAL(15,2) NOT NULL,
    years_of_experience INT,
    phone_number        CHAR(10),
    manage_id           INT NULL,         -- Staff (manager)
    account_id          INT NOT NULL UNIQUE,
    CONSTRAINT FK_Staff_Manager FOREIGN KEY (manage_id)
        REFERENCES Staff(staff_id),
    CONSTRAINT FK_Staff_Account FOREIGN KEY (account_id)
        REFERENCES Account(account_id)
);

CREATE TABLE Branch (
    branch_id      INT           NOT NULL PRIMARY KEY,
    branch_name    NVARCHAR(100) NOT NULL,
    address        NVARCHAR(255) NOT NULL,
    phone_number   VARCHAR(15),
    branch_status  VARCHAR(10)  NOT NULL, -- ACTIVE / INACTIVE
    deleted        BIT           NOT NULL DEFAULT 0,
    open_time      TIME(0)       NOT NULL,
    close_time     TIME(0)       NOT NULL
);


CREATE TABLE Service (
    service_id          INT           NOT NULL PRIMARY KEY,
    service_name        NVARCHAR(50) NOT NULL,
	service_status		VARCHAR(10)  NOT NULL default 'active', -- ACTIVE / INACTIVE
    service_description NVARCHAR(255)
);

CREATE TABLE BranchService (
    branch_id INT NOT NULL,
    service_id INT NOT NULL,
    PRIMARY KEY (branch_id, service_id),
    CONSTRAINT FK_BranchService_Branch FOREIGN KEY (branch_id)
        REFERENCES Branch(branch_id),
    CONSTRAINT FK_BranchService_Service FOREIGN KEY (service_id)
        REFERENCES Service(service_id)
);

INSERT INTO Role (role_id, role_name, role_code, description)
VALUES
(1, N'Quản trị hệ thống', 'ADMIN', N'Quản trị'),
(2, N'Nhân viên',          'STAFF', N'Nhân viên chi nhánh'),
(3, N'Khách hàng',         'CUSTOMER', N'Tài khoản khách hàng');



INSERT INTO Account (account_id, email, citizen_id_card, gender, date_of_birth, password, role_id)
VALUES
(1, 'nttien232@clc.fitus.edu.vn',  '080205012120', N'Nam', '2005-10-20', '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 1),
(2, 'ntqdat23@clc.fitus.edu.vn',  '080205012121', N'Nam',   NULL, '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 1),
(3, 'tmhuy23@clc.fitus.edu.vn',  '080205012122', N'Nam',   NULL, '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 1),
(4, 'lpcuong23@clc.fitus.edu.vn',  '080205012123', N'Nam',   NULL, '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 1),
(5, 'lannt@petcarex.vn',    '080205012124', N'Nữ',  '2000-03-12', '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 2),
(6, 'minhlv@petcarex.vn',   '080205012125', N'Nam', '1999-08-20', '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 2),
(7, 'anhph@petcarex.vn',    '080205012126', N'Nam', NULL,         '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 2),
(8, 'trangtt@petcarex.vn',  '080205012127', N'Nữ',  '2001-11-01', '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 2),
(9, 'huydq@petcarex.vn',    '080205012128', N'Nam', NULL,         '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 2);   



INSERT INTO Staff (staff_id, full_name, start_date, salary, years_of_experience, phone_number, manage_id, account_id)
VALUES
(1, N'Nguyễn Thanh Tiến',  '2020-01-01', 20000000, 3, '0933125577', NULL, 1),
(2, N'Nguyễn Thị Lan',   '2021-03-15', 18000000, 2, '0903123456', 1, 5),
(3, N'Lê Văn Minh',      '2019-08-20', 22000000, 4, '0912345678', 1, 6),
(4, N'Phạm Hoàng Anh',   '2022-05-10', 15000000, 1, '0938123456', 1, 7),
(5, N'Trần Thu Trang',   '2018-11-01', 25000000, 5, '0978123456', NULL, 8),
(6, N'Đỗ Quang Huy',     '2023-02-01', 16000000, 1, '0967123456', 1, 9);



INSERT INTO Branch (
    branch_id,
    branch_name,
    address,
    phone_number,
    branch_status,
    open_time,
    close_time
)
VALUES
    ( 1,
      N'PetCare - Hà Nội',
     N'123 Hoàng Quốc Việt, Quận Cầu Giấy, Hà Nội',
     '0241234567',
     'active',
     '08:00:00',
     '21:00:00'),

    (2,
     N'PetCare - TP Hồ Chí Minh',
     N'45 Nguyễn Thị Minh Khai, Quận 1, TP Hồ Chí Minh',
     '0281234567',
     'active',
     '08:00:00',
     '21:00:00'),

    (3,
     N'PetCare Branch - Đà Nẵng',
     N'89 Phan Châu Trinh, Quận Hải Châu, Đà Nẵng',
     '0236123456',
     'active',
     '08:00:00',
     '21:00:00'),

    ( 4,
      N'PetCare - Hải Phòng',
     N'56 Lạch Tray, Quận Ngô Quyền, Hải Phòng',
     '0225123456',
     'active',
     '08:00:00',
     '21:00:00'),

    (5,
     N'PetCare - Cần Thơ',
     N'12 Nguyễn Trãi, Quận Ninh Kiều, Cần Thơ',
     '0292123456',
     'active',
     '08:00:00',
     '21:00:00'),

    ( 6,
      N'PetCare Branch - Bình Dương',
     N'101 Đại Lộ Bình Dương, TP Thủ Dầu Một, Bình Dương',
     '0274123456',
     'active',
     '08:00:00',
     '21:00:00'),

    ( 7,
      N'PetCare Branch - Đồng Nai',
     N'78 Phạm Văn Thuận, TP Biên Hòa, Đồng Nai',
     '0251123456',
     'active',
     '08:00:00',
     '21:00:00'),

    ( 8,
      N'PetCare - Khánh Hòa',
     N'234 Trần Phú, TP Nha Trang, Khánh Hòa',
     '0258123456',
     'active',
     '08:00:00',
     '21:00:00'),

    ( 9,
      N'PetCare - Nghệ An',
     N'67 Lê Lợi, TP Vinh, Nghệ An',
     '0238123456',
     'active',
     '08:00:00',
     '21:00:00'),

    ( 10,
      N'PetCare Branch - Thừa Thiên Huế',
     N'90 Hùng Vương, TP Huế, Thừa Thiên Huế',
     '0234123456',
     'active',
     '08:00:00',
     '21:00:00');


INSERT INTO Service (service_id, service_name, service_description)
VALUES
(1, N'Khám bệnh', N'Dịch vụ khám sức khỏe thú cưng'),
(2, N'Tiêm phòng', N'Dịch vụ tiêm vaccine');