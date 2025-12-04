------------------------------------------------------------
-- (Tuỳ chọn) Tạo database riêng
------------------------------------------------------------
IF DB_ID('PetCareX') IS NULL
   CREATE DATABASE PetCareX;
GO
USE PetCareX;
GO

------------------------------------------------------------
-- 1. BẢNG ROLE & ACCOUNT
------------------------------------------------------------
CREATE TABLE Role (
    role_id        INT          NOT NULL PRIMARY KEY,
    role_name      NVARCHAR(100) NOT NULL,
    role_code      NVARCHAR(50)  NOT NULL UNIQUE,
    description    NVARCHAR(255)
);

CREATE TABLE Account (
    account_id       INT           NOT NULL PRIMARY KEY,
    email            NVARCHAR(255) NOT NULL UNIQUE,
    citizen_id_card  NVARCHAR(20)  UNIQUE,
    gender           NVARCHAR(10),
    date_of_birth    DATE,
    password         NVARCHAR(255) NOT NULL,
    created_at       DATETIME2     NOT NULL DEFAULT SYSUTCDATETIME(),
    role_id          INT           NOT NULL,
    CONSTRAINT FK_Account_Role FOREIGN KEY (role_id)
        REFERENCES Role(role_id)
);

------------------------------------------------------------
-- 2. MEMBERSHIP, SPECIES, SERVICE, BRANCH, DISEASE, EXAM TYPE
------------------------------------------------------------
CREATE TABLE Membership (
    membership_id          INT           NOT NULL PRIMARY KEY,
    membership_type        NVARCHAR(50)  NOT NULL,
    achieve_threshold_year INT           NOT NULL,
    retain_threshold_year  INT           NOT NULL
);

CREATE TABLE Species (
    species_id          INT           NOT NULL PRIMARY KEY,
    species_name        NVARCHAR(100) NOT NULL,
    species_description NVARCHAR(255)
);

CREATE TABLE Service (
    service_id          INT           NOT NULL PRIMARY KEY,
    service_name        NVARCHAR(100) NOT NULL,
    service_description NVARCHAR(255)
);

CREATE TABLE Branch (
    branch_id      INT           NOT NULL PRIMARY KEY,
    branch_name    NVARCHAR(100) NOT NULL,
    address        NVARCHAR(255) NOT NULL,
    phone_number   NVARCHAR(20),
    branch_status  NVARCHAR(20)  NOT NULL, -- ACTIVE / INACTIVE
    open_time      TIME(0)       NOT NULL,
    close_time     TIME(0)       NOT NULL
);

CREATE TABLE Disease (
    disease_id          INT           NOT NULL PRIMARY KEY,
    disease_name        NVARCHAR(100) NOT NULL,
    disease_description NVARCHAR(255)
);

CREATE TABLE ExaminationType (
    exam_type_id    INT           NOT NULL PRIMARY KEY,
    exam_type_name  NVARCHAR(100) NOT NULL,
    exam_type_code  NVARCHAR(50)  NOT NULL UNIQUE,
    exam_price      DECIMAL(15,2) NOT NULL
);

------------------------------------------------------------
-- 3. VACCINE & PACKAGE & PRODUCT
------------------------------------------------------------
CREATE TABLE Vaccine (
    vaccine_id      INT           NOT NULL PRIMARY KEY,
    vaccine_name    NVARCHAR(100) NOT NULL,
    origin          NVARCHAR(100),
    entry_date      DATE,
    expiry_date     DATE,
    unit_price      DECIMAL(15,2) NOT NULL,
    vaccine_dosage  NVARCHAR(50)  NOT NULL
);

CREATE TABLE VaccinePackage (
    vaccine_package_id       INT           NOT NULL PRIMARY KEY,
    vaccine_package_name     NVARCHAR(100) NOT NULL,
    vaccine_package_discount DECIMAL(4,2)  NOT NULL
        CHECK (vaccine_package_discount BETWEEN 0 AND 1)
);

CREATE TABLE Product (
    product_id    INT           NOT NULL PRIMARY KEY,
    product_name  NVARCHAR(100) NOT NULL,
    product_price DECIMAL(15,2) NOT NULL,
    product_type  NVARCHAR(20)  NOT NULL
        CHECK (product_type IN ('FOOD', 'MEDICINE', 'ACCESSORY'))
);

------------------------------------------------------------
-- 4. CUSTOMER, CUSTOMER ACCOUNT, MEMBERSHIP HISTORY
------------------------------------------------------------
CREATE TABLE Customer (
    customer_id   INT           NOT NULL PRIMARY KEY,
    full_name     NVARCHAR(100) NOT NULL,
    phone_number  NVARCHAR(20)  NOT NULL,
    account_id    INT           NOT NULL UNIQUE,  -- 1-1 với Account
    CONSTRAINT FK_Customer_Account FOREIGN KEY (account_id)
        REFERENCES Account(account_id)
);

CREATE TABLE CustomerAccount (
    account_id INT NOT NULL PRIMARY KEY, -- trùng với Customer.account_id
    loyalty    INT NOT NULL DEFAULT 0,
    CONSTRAINT FK_CustomerAccount_Customer FOREIGN KEY (account_id)
        REFERENCES Customer(account_id)
);

CREATE TABLE MembershipHistory (
    membership_id INT NOT NULL,
    account_id    INT NOT NULL,
    [year]        INT NOT NULL,
    PRIMARY KEY (membership_id, account_id, [year]),
    CONSTRAINT FK_MembershipHistory_Membership FOREIGN KEY (membership_id)
        REFERENCES Membership(membership_id),
    CONSTRAINT FK_MembershipHistory_CustomerAccount FOREIGN KEY (account_id)
        REFERENCES CustomerAccount(account_id)
);

------------------------------------------------------------
-- 5. STAFF & VETERINARIAN
------------------------------------------------------------
CREATE TABLE Staff (
    staff_id            INT           NOT NULL PRIMARY KEY,
    full_name           NVARCHAR(100) NOT NULL,
    start_date          DATE          NOT NULL,
    salary              DECIMAL(15,2) NOT NULL,
    years_of_experience INT,
    phone_number        NVARCHAR(20),
    manage_id           INT NULL,         -- Staff (manager)
    account_id          INT NOT NULL UNIQUE,
    CONSTRAINT FK_Staff_Manager FOREIGN KEY (manage_id)
        REFERENCES Staff(staff_id),
    CONSTRAINT FK_Staff_Account FOREIGN KEY (account_id)
        REFERENCES Account(account_id)
);

CREATE TABLE Veterinarian (
    vet_id    INT           NOT NULL PRIMARY KEY,
    degree    NVARCHAR(100),
    specialty NVARCHAR(100)
    -- Có thể thêm staff_id nếu bạn muốn liên kết 1-1 với Staff
);

------------------------------------------------------------
-- 6. CÁC BẢNG PHỤ SẢN PHẨM
------------------------------------------------------------
CREATE TABLE Food (
    product_id INT NOT NULL PRIMARY KEY,
    min_age    INT,
    max_age    INT,
    species    NVARCHAR(100),
    breed      NVARCHAR(100),
    weight     NVARCHAR(50),
    entry_date DATE,
    expiry_date DATE,
    CONSTRAINT FK_Food_Product FOREIGN KEY (product_id)
        REFERENCES Product(product_id)
);

CREATE TABLE Medicine (
    product_id INT NOT NULL PRIMARY KEY,
    min_age    INT,
    max_age    INT,
    species    NVARCHAR(100),
    breed      NVARCHAR(100),
    origin     NVARCHAR(100),
    entry_date DATE,
    expiry_date DATE,
    CONSTRAINT FK_Medicine_Product FOREIGN KEY (product_id)
        REFERENCES Product(product_id)
);

CREATE TABLE Accessory (
    product_id INT NOT NULL PRIMARY KEY,
    material   NVARCHAR(100),
    color      NVARCHAR(50),
    size       NVARCHAR(50),
    CONSTRAINT FK_Accessory_Product FOREIGN KEY (product_id)
        REFERENCES Product(product_id)
);

------------------------------------------------------------
-- 7. BRANCH - SERVICE, VACCINE PACKAGE ITEM, VACCINE BRANCH
------------------------------------------------------------
CREATE TABLE BranchService (
    branch_id INT NOT NULL,
    service_id INT NOT NULL,
    PRIMARY KEY (branch_id, service_id),
    CONSTRAINT FK_BranchService_Branch FOREIGN KEY (branch_id)
        REFERENCES Branch(branch_id),
    CONSTRAINT FK_BranchService_Service FOREIGN KEY (service_id)
        REFERENCES Service(service_id)
);

CREATE TABLE VaccinePackageItem (
    vaccine_id        INT NOT NULL,
    vaccine_package_id INT NOT NULL,
    PRIMARY KEY (vaccine_id, vaccine_package_id),
    CONSTRAINT FK_VaccinePackageItem_Vaccine FOREIGN KEY (vaccine_id)
        REFERENCES Vaccine(vaccine_id),
    CONSTRAINT FK_VaccinePackageItem_VaccinePackage FOREIGN KEY (vaccine_package_id)
        REFERENCES VaccinePackage(vaccine_package_id)
);

CREATE TABLE VaccineBranch (
    vaccine_id INT NOT NULL,
    branch_id  INT NOT NULL,
    stock      INT NOT NULL DEFAULT 0,
    PRIMARY KEY (vaccine_id, branch_id),
    CONSTRAINT FK_VaccineBranch_Vaccine FOREIGN KEY (vaccine_id)
        REFERENCES Vaccine(vaccine_id),
    CONSTRAINT FK_VaccineBranch_Branch FOREIGN KEY (branch_id)
        REFERENCES Branch(branch_id)
);

------------------------------------------------------------
-- 8. TRANSFER HISTORY (Staff - Branch)
------------------------------------------------------------
CREATE TABLE TranferHistory (
    staff_id   INT NOT NULL,
    branch_id  INT NOT NULL,
    start_date DATE NOT NULL,
    end_date   DATE NULL,
    PRIMARY KEY (staff_id, branch_id, start_date),
    CONSTRAINT FK_TranferHistory_Staff FOREIGN KEY (staff_id)
        REFERENCES Staff(staff_id),
    CONSTRAINT FK_TranferHistory_Branch FOREIGN KEY (branch_id)
        REFERENCES Branch(branch_id)
);

------------------------------------------------------------
-- 9. PET & BOOKING & MEDICAL / INOCULATION
------------------------------------------------------------
CREATE TABLE Pet (
    pet_id          INT           NOT NULL PRIMARY KEY,
    pet_name        NVARCHAR(100) NOT NULL,
    species_id      INT NOT NULL,
    breed           NVARCHAR(100),
    date_of_birth   DATE,
    gender          NVARCHAR(10),
    health_condition NVARCHAR(255),
    customer_id     INT NOT NULL,
    CONSTRAINT FK_Pet_Species FOREIGN KEY (species_id)
        REFERENCES Species(species_id),
    CONSTRAINT FK_Pet_Customer FOREIGN KEY (customer_id)
        REFERENCES Customer(customer_id)
);

CREATE TABLE Booking (
    booking_id     INT         NOT NULL PRIMARY KEY,
    booking_date   DATE        NOT NULL,
    booking_time   TIME(0)     NOT NULL,
    booking_status NVARCHAR(20) NOT NULL, -- PENDING/CONFIRMED/...
    booking_type   NVARCHAR(20) NOT NULL  -- EXAM / INOCULATION
        CHECK (booking_type IN ('EXAM', 'INOCULATION')),
    pet_id         INT NOT NULL,
    branch_id      INT NOT NULL,
    CONSTRAINT FK_Booking_Pet FOREIGN KEY (pet_id)
        REFERENCES Pet(pet_id),
    CONSTRAINT FK_Booking_Branch FOREIGN KEY (branch_id)
        REFERENCES Branch(branch_id)
);

CREATE TABLE MedicalExamination (
    booking_id          INT NOT NULL PRIMARY KEY,
    symptom_description NVARCHAR(255),
    next_appointment    DATE,
    level               NVARCHAR(20),
    disease_id          INT,
    staff_id            INT,
    CONSTRAINT FK_MedicalExamination_Booking FOREIGN KEY (booking_id)
        REFERENCES Booking(booking_id),
    CONSTRAINT FK_MedicalExamination_Disease FOREIGN KEY (disease_id)
        REFERENCES Disease(disease_id),
    CONSTRAINT FK_MedicalExamination_Staff FOREIGN KEY (staff_id)
        REFERENCES Staff(staff_id)
);

CREATE TABLE MedicalExaminationType (
    booking_id   INT NOT NULL,
    exam_type_id INT NOT NULL,
    PRIMARY KEY (booking_id, exam_type_id),
    CONSTRAINT FK_MedicalExaminationType_MedicalExamination FOREIGN KEY (booking_id)
        REFERENCES MedicalExamination(booking_id),
    CONSTRAINT FK_MedicalExaminationType_ExaminationType FOREIGN KEY (exam_type_id)
        REFERENCES ExaminationType(exam_type_id)
);

CREATE TABLE Inoculation (
    booking_id INT NOT NULL PRIMARY KEY,
    staff_id   INT NOT NULL,
    CONSTRAINT FK_Inoculation_Booking FOREIGN KEY (booking_id)
        REFERENCES Booking(booking_id),
    CONSTRAINT FK_Inoculation_Staff FOREIGN KEY (staff_id)
        REFERENCES Staff(staff_id)
);

CREATE TABLE VaccineIncoculation (
    booking_id INT NOT NULL,
    vaccine_id INT NOT NULL,
    PRIMARY KEY (booking_id, vaccine_id),
    CONSTRAINT FK_VaccineIncoculation_Inoculation FOREIGN KEY (booking_id)
        REFERENCES Inoculation(booking_id),
    CONSTRAINT FK_VaccineIncoculation_Vaccine FOREIGN KEY (vaccine_id)
        REFERENCES Vaccine(vaccine_id)
);

------------------------------------------------------------
-- 10. INVOICE & DETAIL
------------------------------------------------------------
CREATE TABLE Invoice (
    invoice_id     INT           NOT NULL PRIMARY KEY,
    created_at     DATETIME2     NOT NULL DEFAULT SYSUTCDATETIME(),
    payment_method NVARCHAR(20),
    invoice_status NVARCHAR(20),  -- PAID / UNPAID / CANCELLED ...
    total_price    DECIMAL(15,2),
    invoice_type   NVARCHAR(20),  -- PRODUCT / SERVICE / VACCINE / PACKAGE ...
    customer_id    INT NULL,
    staff_id       INT NULL,      -- cashier
    branch_id      INT NULL,
    CONSTRAINT FK_Invoice_Customer FOREIGN KEY (customer_id)
        REFERENCES Customer(customer_id),
    CONSTRAINT FK_Invoice_Staff FOREIGN KEY (staff_id)
        REFERENCES Staff(staff_id),
    CONSTRAINT FK_Invoice_Branch FOREIGN KEY (branch_id)
        REFERENCES Branch(branch_id)
);

CREATE TABLE ProductInvoiceDetail (
    invoice_id INT NOT NULL,
    no         INT NOT NULL,
    product_id INT NOT NULL,
    quantity   INT NOT NULL,
    PRIMARY KEY (invoice_id, no),
    CONSTRAINT FK_ProductInvoiceDetail_Invoice FOREIGN KEY (invoice_id)
        REFERENCES Invoice(invoice_id),
    CONSTRAINT FK_ProductInvoiceDetail_Product FOREIGN KEY (product_id)
        REFERENCES Product(product_id)
);

CREATE TABLE MedicalExaminationInvoiceDetail (
    invoice_id  INT NOT NULL,
    no          INT NOT NULL,
    exam_type_id INT NOT NULL,
    PRIMARY KEY (invoice_id, no),
    CONSTRAINT FK_MedicalExaminationInvoiceDetail_Invoice FOREIGN KEY (invoice_id)
        REFERENCES Invoice(invoice_id),
    CONSTRAINT FK_MedicalExaminationInvoiceDetail_ExaminationType FOREIGN KEY (exam_type_id)
        REFERENCES ExaminationType(exam_type_id)
);

CREATE TABLE InculationSingleDetail (
    invoice_id INT NOT NULL,
    no         INT NOT NULL,
    vaccine_id INT NOT NULL,
    PRIMARY KEY (invoice_id, no),
    CONSTRAINT FK_InculationSingleDetail_Invoice FOREIGN KEY (invoice_id)
        REFERENCES Invoice(invoice_id),
    CONSTRAINT FK_InculationSingleDetail_Vaccine FOREIGN KEY (vaccine_id)
        REFERENCES Vaccine(vaccine_id)
);

CREATE TABLE InoculationPackageDetail (
    invoice_id        INT NOT NULL,
    no                INT NOT NULL,
    vaccine_package_id INT NOT NULL,
    PRIMARY KEY (invoice_id, no),
    CONSTRAINT FK_InoculationPackageDetail_Invoice FOREIGN KEY (invoice_id)
        REFERENCES Invoice(invoice_id),
    CONSTRAINT FK_InoculationPackageDetail_VaccinePackage FOREIGN KEY (vaccine_package_id)
        REFERENCES VaccinePackage(vaccine_package_id)
);

CREATE TABLE InoculationPackageShot (
    invoice_id        INT NOT NULL,
    no                INT NOT NULL,
    vaccine_package_id INT NOT NULL,
    vaccine_id        INT NOT NULL,
    pet_id            INT NOT NULL,
    PRIMARY KEY (invoice_id, no, vaccine_id, pet_id),
    CONSTRAINT FK_InoculationPackageShot_Detail FOREIGN KEY (invoice_id, no)
        REFERENCES InoculationPackageDetail(invoice_id, no),
    CONSTRAINT FK_InoculationPackageShot_Vaccine FOREIGN KEY (vaccine_id)
        REFERENCES Vaccine(vaccine_id),
    CONSTRAINT FK_InoculationPackageShot_Pet FOREIGN KEY (pet_id)
        REFERENCES Pet(pet_id)
);

------------------------------------------------------------
-- 11. FEEDBACK & STAFFFEEDBACK
------------------------------------------------------------
CREATE TABLE Feedback (
    feedback_id        INT           NOT NULL PRIMARY KEY,
    service_quality    INT,
    overall_satisfaction INT,
    comment            NVARCHAR(255),
    created_at         DATETIME2     NOT NULL DEFAULT SYSUTCDATETIME(),
    invoice_id         INT UNIQUE,   -- 1-1 với Invoice
    CONSTRAINT FK_Feedback_Invoice FOREIGN KEY (invoice_id)
        REFERENCES Invoice(invoice_id)
);

CREATE TABLE StaffFeedback (
    feedback_id         INT NOT NULL,
    staff_id            INT NOT NULL,
    staff_attitude_score INT NOT NULL,
    PRIMARY KEY (feedback_id, staff_id),
    CONSTRAINT FK_StaffFeedback_Feedback FOREIGN KEY (feedback_id)
        REFERENCES Feedback(feedback_id),
    CONSTRAINT FK_StaffFeedback_Staff FOREIGN KEY (staff_id)
        REFERENCES Staff(staff_id)
);





------------------------------------------------------------
-- INSERT MẪU
------------------------------------------------------------

-------------------------
-- ROLE
-------------------------
INSERT INTO Role (role_id, role_name, role_code, description)
VALUES
(1, N'Quản trị hệ thống', 'ADMIN', N'Quản trị'),
(2, N'Nhân viên',          'STAFF', N'Nhân viên chi nhánh'),
(3, N'Khách hàng',         'CUSTOMER', N'Tài khoản khách hàng');

-------------------------
-- ACCOUNT
-------------------------
INSERT INTO Account (account_id, email, citizen_id_card, gender, date_of_birth, password, created_at, role_id)
VALUES
(1, 'manager@petcarex.com',  '012345678901', N'MALE',   '1990-01-01', '123456', '2025-01-01', 2),
(2, 'vet1@petcarex.com',     '012345678902', N'MALE',   '1992-05-10', '123456', '2025-01-01', 2),
(3, 'cashier1@petcarex.com', '012345678903', N'FEMALE', '1995-08-20', '123456', '2025-01-01', 2),
(4, 'customer1@example.com', '012345678904', N'FEMALE', '1998-04-15', '123456', '2025-01-01', 3);

-------------------------
-- MEMBERSHIP
-------------------------
INSERT INTO Membership (membership_id, membership_type, achieve_threshold_year, retain_threshold_year)
VALUES
(1, N'Silver', 5000000, 3000000),
(2, N'Gold',   10000000, 7000000);

-------------------------
-- SPECIES
-------------------------
INSERT INTO Species (species_id, species_name, species_description)
VALUES
(1, N'Chó', N'Các giống chó'),
(2, N'Mèo', N'Các giống mèo');

-------------------------
-- SERVICE
-------------------------
INSERT INTO Service (service_id, service_name, service_description)
VALUES
(1, N'Khám bệnh', N'Dịch vụ khám sức khỏe thú cưng'),
(2, N'Tiêm phòng', N'Dịch vụ tiêm vaccine');

-------------------------
-- BRANCH
-------------------------
INSERT INTO Branch (branch_id, branch_name, address, phone_number, branch_status, open_time, close_time)
VALUES
(1, N'PetCareX Sài Gòn', N'1 Trần Hưng Đạo, Q1, TP.HCM', '0909000001', N'ACTIVE', '08:00', '21:00'),
(2, N'PetCareX Hà Nội',  N'1 Cầu Giấy, Hà Nội',           '0909000002', N'ACTIVE', '08:00', '21:00');

-------------------------
-- DISEASE
-------------------------
INSERT INTO Disease (disease_id, disease_name, disease_description)
VALUES
(1, N'Viêm da dị ứng', N'Ngứa, rụng lông nhẹ'),
(2, N'Cảm cúm',        N'Hắt hơi, sổ mũi');

-------------------------
-- EXAMINATION TYPE
-------------------------
INSERT INTO ExaminationType (exam_type_id, exam_type_name, exam_type_code, exam_price)
VALUES
(1, N'Khám tổng quát', N'GEN', 200000),
(2, N'Khám da liễu',   N'SKIN', 250000);

-------------------------
-- VACCINE & PACKAGE
-------------------------
INSERT INTO Vaccine (vaccine_id, vaccine_name, origin, entry_date, expiry_date, unit_price, vaccine_dosage)
VALUES
(1, N'Dại',        N'Việt Nam', '2025-01-01', '2026-01-01', 300000, N'1 ml'),
(2, N'5 trong 1',  N'Mỹ',       '2025-01-10', '2026-01-10', 450000, N'1 ml');

INSERT INTO VaccinePackage (vaccine_package_id, vaccine_package_name, vaccine_package_discount)
VALUES
(1, N'Gói tiêm cơ bản cho chó con', 0.10);

INSERT INTO VaccinePackageItem (vaccine_id, vaccine_package_id)
VALUES
(1, 1),
(2, 1);

-------------------------
-- PRODUCT & SUB-TYPE
-------------------------
INSERT INTO Product (product_id, product_name, product_price, product_type)
VALUES
(1, N'Hạt cho chó nhỏ', 500000, 'FOOD'),
(2, N'Thuốc kháng sinh X', 150000, 'MEDICINE'),
(3, N'Dây dắt chó', 80000, 'ACCESSORY');

INSERT INTO Food (product_id, min_age, max_age, species, breed, weight, entry_date, expiry_date)
VALUES
(1, 2, 12, N'Chó', N'Poodle', N'2-10kg', '2025-01-01', '2026-01-01');

INSERT INTO Medicine (product_id, min_age, max_age, species, breed, origin, entry_date, expiry_date)
VALUES
(2, 3, 120, N'Chó', N'Chung', N'Pháp', '2025-01-05', '2026-01-05');

INSERT INTO Accessory (product_id, material, color, size)
VALUES
(3, N'Nylon', N'Đỏ', N'M');

-------------------------
-- CUSTOMER + CUSTOMER ACCOUNT + MEMBERSHIP HISTORY
-------------------------
INSERT INTO Customer (customer_id, full_name, phone_number, account_id)
VALUES
(1, N'Nguyễn Văn A', '0909123456', 4);

INSERT INTO CustomerAccount (account_id, loyalty)
VALUES
(4, 100);

INSERT INTO MembershipHistory (membership_id, account_id, [year])
VALUES
(1, 4, 2025);

-------------------------
-- STAFF & VETERINARIAN
-------------------------
INSERT INTO Staff (staff_id, full_name, start_date, salary, years_of_experience, phone_number, manage_id, account_id)
VALUES
(1, N'Lê Quản Lý',  '2020-01-01', 20000000, 10, '0909000003', NULL, 1), -- Manager
(2, N'Bác sĩ A',    '2022-01-01', 15000000,  5, '0909000004', 1,    2), -- Vet
(3, N'Thu ngân B',  '2023-01-01',  8000000,  2, '0909000005', 1,    3); -- Cashier

INSERT INTO Veterinarian (vet_id, degree, specialty)
VALUES
(1, N'Bác sĩ thú y', N'Chó & Mèo');

-------------------------
-- BRANCH SERVICE
-------------------------
INSERT INTO BranchService (branch_id, service_id)
VALUES
(1, 1),
(1, 2),
(2, 1),
(2, 2);

-------------------------
-- VACCINE BRANCH STOCK
-------------------------
INSERT INTO VaccineBranch (vaccine_id, branch_id, stock)
VALUES
(1, 1, 50),
(2, 1, 40),
(1, 2, 30),
(2, 2, 20);

-------------------------
-- TRANSFER HISTORY
-------------------------
INSERT INTO TranferHistory (staff_id, branch_id, start_date, end_date)
VALUES
(2, 1, '2022-01-01', NULL),
(3, 1, '2023-01-01', NULL);

-------------------------
-- PET
-------------------------
INSERT INTO Pet (pet_id, pet_name, species_id, breed, date_of_birth, gender, health_condition, customer_id)
VALUES
(1, N'Milu', 1, N'Poodle', '2022-06-01', N'MALE', N'Khỏe mạnh', 1),
(2, N'MeoMeo', 2, N'Anh lông ngắn', '2023-03-01', N'FEMALE', N'Ít ăn', 1);

-------------------------
-- BOOKING
-------------------------
INSERT INTO Booking (booking_id, booking_date, booking_time, booking_status, booking_type, pet_id, branch_id)
VALUES
(1, '2025-02-01', '09:00', N'CONFIRMED', 'EXAM',         1, 1),
(2, '2025-02-01', '10:00', N'CONFIRMED', 'INOCULATION',  1, 1),
(3, '2025-02-10', '15:00', N'CONFIRMED', 'INOCULATION',  2, 1); -- cho gói tiêm

-------------------------
-- MEDICAL EXAMINATION & TYPES
-------------------------
INSERT INTO MedicalExamination (booking_id, symptom_description, next_appointment, level, disease_id, staff_id)
VALUES
(1, N'Ngứa, gãi nhiều', '2025-02-15', N'MEDIUM', 1, 2);

INSERT INTO MedicalExaminationType (booking_id, exam_type_id)
VALUES
(1, 1),
(1, 2);

-------------------------
-- INOCULATION & VACCINE BOOKING
-------------------------
INSERT INTO Inoculation (booking_id, staff_id)
VALUES
(2, 2),
(3, 2);

INSERT INTO VaccineIncoculation (booking_id, vaccine_id)
VALUES
(2, 1),
(2, 2),
(3, 1);

-------------------------
-- INVOICE
-------------------------
INSERT INTO Invoice (invoice_id, created_at, payment_method, invoice_status, total_price, invoice_type, customer_id, staff_id, branch_id)
VALUES
(1, '2025-02-01 10:05', N'CASH',    N'PAID', 580000, N'PRODUCT', 1, 3, 1),
(2, '2025-02-01 10:30', N'CARD',    N'PAID', 950000, N'SERVICE', 1, 3, 1),
(3, '2025-02-10 15:30', N'CASH',    N'PAID', 800000, N'PACKAGE', 1, 3, 1);

-------------------------
-- PRODUCT INVOICE DETAIL (Invoice 1)
-------------------------
INSERT INTO ProductInvoiceDetail (invoice_id, no, product_id, quantity)
VALUES
(1, 1, 1, 1), -- 1 túi thức ăn
(1, 2, 3, 1); -- 1 dây dắt

-------------------------
-- MEDICAL EXAM INVOICE DETAIL (Invoice 2)
-------------------------
INSERT INTO MedicalExaminationInvoiceDetail (invoice_id, no, exam_type_id)
VALUES
(2, 1, 1); -- khám tổng quát

-------------------------
-- SINGLE INOCULATION DETAIL (Invoice 2)
-------------------------
INSERT INTO InculationSingleDetail (invoice_id, no, vaccine_id)
VALUES
(2, 2, 1); -- tiêm 1 mũi vaccine Dại

-------------------------
-- PACKAGE INOCULATION DETAIL (Invoice 3)
-------------------------
INSERT INTO InoculationPackageDetail (invoice_id, no, vaccine_package_id)
VALUES
(3, 1, 1);

INSERT INTO InoculationPackageShot (invoice_id, no, vaccine_package_id, vaccine_id, pet_id)
VALUES
(3, 1, 1, 1, 2),  -- mũi vaccine 1 cho mèo
(3, 1, 1, 2, 2);  -- mũi vaccine 2 cho mèo

-------------------------
-- FEEDBACK & STAFF FEEDBACK
-------------------------
INSERT INTO Feedback (feedback_id, service_quality, overall_satisfaction, comment, created_at, invoice_id)
VALUES
(1, 5, 5, N'Dịch vụ rất tốt, nhân viên thân thiện', '2025-02-01 11:00', 1);

INSERT INTO StaffFeedback (feedback_id, staff_id, staff_attitude_score)
VALUES
(1, 3, 5); -- khách hàng đánh giá thái độ thu ngân
