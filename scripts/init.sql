IF DB_ID('PetCareX') IS NULL
   CREATE DATABASE PetCareX;
GO
USE PetCareX;
GO

------------------------------------------------------------
-- 0. DROP TABLES (Đảm bảo thứ tự ngược để xử lý Foreign Key)
------------------------------------------------------------
DROP TABLE IF EXISTS StaffFeedback;
DROP TABLE IF EXISTS Feedback;
DROP TABLE IF EXISTS InoculationPackageShot;
DROP TABLE IF EXISTS InoculationPackageDetail;
DROP TABLE IF EXISTS InculationSingleDetail;
DROP TABLE IF EXISTS MedicalExaminationInvoiceDetail;
DROP TABLE IF EXISTS ProductInvoiceDetail;
DROP TABLE IF EXISTS Invoice;
DROP TABLE IF EXISTS VaccineIncoculation;
DROP TABLE IF EXISTS Inoculation;
DROP TABLE IF EXISTS MedicalExaminationType;
DROP TABLE IF EXISTS MedicalExamination;
DROP TABLE IF EXISTS Booking;
DROP TABLE IF EXISTS Pet;
DROP TABLE IF EXISTS TranferHistory;
DROP TABLE IF EXISTS VaccineBranch;
DROP TABLE IF EXISTS VaccinePackageItem;
DROP TABLE IF EXISTS BranchService;
DROP TABLE IF EXISTS Accessory;
DROP TABLE IF EXISTS Medicine;
DROP TABLE IF EXISTS Food;
DROP TABLE IF EXISTS Veterinarian;
DROP TABLE IF EXISTS MembershipHistory;
DROP TABLE IF EXISTS CustomerAccount;
DROP TABLE IF EXISTS Customer;
DROP TABLE IF EXISTS Staff;
DROP TABLE IF EXISTS Account;
DROP TABLE IF EXISTS Role;
DROP TABLE IF EXISTS ExaminationType;
DROP TABLE IF EXISTS Disease;
DROP TABLE IF EXISTS Branch;
DROP TABLE IF EXISTS Service;
DROP TABLE IF EXISTS Species;
DROP TABLE IF EXISTS Membership;
DROP TABLE IF EXISTS Product;
DROP TABLE IF EXISTS VaccinePackage;
DROP TABLE IF EXISTS Vaccine;
GO

------------------------------------------------------------
-- 1. BẢNG ROLE & ACCOUNT 
------------------------------------------------------------
CREATE TABLE Role (
    role_id        INT          NOT NULL PRIMARY KEY,
    role_name      NVARCHAR(30) NOT NULL, 
    role_code      VARCHAR(15)  NOT NULL UNIQUE,
    description    NVARCHAR(50)
);

CREATE TABLE Account (
    account_id       INT           NOT NULL PRIMARY KEY,
    email            NVARCHAR(30) NOT NULL UNIQUE,
    citizen_id_card  CHAR(12)  UNIQUE,
    gender           NVARCHAR(5), -- nam(3), nu(2), khac(4) => 5 bytes
    date_of_birth    DATE,
    password         VARCHAR(255) NOT NULL, --SHA256
    created_at       DATETIME2     NOT NULL DEFAULT SYSUTCDATETIME(),
    role_id          INT           NOT NULL,
    CONSTRAINT FK_Account_Role FOREIGN KEY (role_id)
        REFERENCES Role(role_id)
);

------------------------------------------------------------
-- 2. MEMBERSHIP, SPECIES, SERVICE, BRANCH, DISEASE, EXAM TYPE 
------------------------------------------------------------
CREATE TABLE Membership (
    membership_id          INT           NOT NULL PRIMARY KEY,
    membership_type        NVARCHAR(12)  NOT NULL, -- Cơ bản (6), Thân thiết (10), VIP (3) => 12 byte
    achieve_threshold_year INT           NOT NULL,
    retain_threshold_year  INT           NOT NULL
);

CREATE TABLE Species (
    species_id          INT           NOT NULL PRIMARY KEY,
    species_name        NVARCHAR(5) NOT NULL, -- Chó (3), mèo (3), thỏ (3), gà (3)
    species_description NVARCHAR(20)
);

CREATE TABLE Service (
    service_id          INT           NOT NULL PRIMARY KEY,
    service_name        NVARCHAR(10) NOT NULL, -- Khám Bệnh (9), Tiêm Phòng (10), Bán Hàng (8)
    service_description NVARCHAR(30) -- Ví dụ: Dịch vụ khám sức khỏe thú cưng (30), Dịch vụ bán hàng (16) => 30 bytes
);

CREATE TABLE Branch (
    branch_id      INT           NOT NULL PRIMARY KEY,
    branch_name    NVARCHAR(40) NOT NULL,
    address        NVARCHAR(55) NOT NULL,
    phone_number   CHAR(10), -- số điện thoại hiện giờ cố định là 10 số
    branch_status  CHAR(8)  NOT NULL, -- ACTIVE (6) / INACTIVE (8) (để eng thì vừa đủ)
    deleted        BIT           NOT NULL DEFAULT 0,
    open_time      TIME(0)       NOT NULL,
    close_time     TIME(0)       NOT NULL
);

CREATE TABLE Disease (
    disease_id          INT           NOT NULL PRIMARY KEY,
    disease_name        NVARCHAR(20) NOT NULL, -- Thường tên bệnh có tối đa 3 chữ
    disease_description NVARCHAR(30)
);

CREATE TABLE ExaminationType (
    exam_type_id    INT           NOT NULL PRIMARY KEY,
    exam_type_name  NVARCHAR(30) NOT NULL,
    exam_type_code  NVARCHAR(10)  NOT NULL UNIQUE,
    exam_price      DECIMAL(15,2) NOT NULL
);

------------------------------------------------------------
-- 3. VACCINE & PACKAGE & PRODUCT
------------------------------------------------------------
CREATE TABLE Vaccine (
    vaccine_id      INT           NOT NULL PRIMARY KEY,
    vaccine_name    NVARCHAR(15) NOT NULL,
    origin          NVARCHAR(15),
    entry_date      DATE,
    expiry_date     DATE,
    unit_price      DECIMAL(15,2) NOT NULL,
    vaccine_dosage  NVARCHAR(10)  NOT NULL
);

CREATE TABLE VaccinePackage (
    vaccine_package_id       INT           NOT NULL PRIMARY KEY,
    vaccine_package_name     NVARCHAR(30) NOT NULL,
    vaccine_package_discount DECIMAL(4,2)  NOT NULL
        CHECK (vaccine_package_discount BETWEEN 0 AND 1)
);

CREATE TABLE Product (
    product_id    INT           NOT NULL PRIMARY KEY,
    product_name  NVARCHAR(30) NOT NULL,
    product_price DECIMAL(15,2) NOT NULL,
    product_type  NVARCHAR(10)  NOT NULL
        CHECK (product_type IN ('FOOD', 'MEDICINE', 'ACCESSORY'))
);

------------------------------------------------------------
-- 4. CUSTOMER, CUSTOMER ACCOUNT, MEMBERSHIP HISTORY (DDL: KHÔNG ĐỔI)
------------------------------------------------------------
CREATE TABLE Customer (
    customer_id   INT           NOT NULL PRIMARY KEY,
    full_name     NVARCHAR(30) NOT NULL,
    phone_number  CHAR(10)  NOT NULL,
    account_id    INT           NOT NULL UNIQUE,  -- 1-1 với Account
    CONSTRAINT FK_Customer_Account FOREIGN KEY (account_id)
        REFERENCES Account(account_id)
);

CREATE TABLE CustomerAccount (
    account_id INT NOT NULL PRIMARY KEY, -- trùng với Customer.account_id
    loyalty    INT NOT NULL DEFAULT 0,
    CONSTRAINT FK_CustomerAccount_Customer FOREIGN KEY (account_id)
        REFERENCES Customer(account_id)
);

CREATE TABLE MembershipHistory (
    membership_id INT NOT NULL,
    account_id    INT NOT NULL,
    year        INT NOT NULL,
    PRIMARY KEY (membership_id, account_id, year),
    CONSTRAINT FK_MembershipHistory_Membership FOREIGN KEY (membership_id)
        REFERENCES Membership(membership_id),
    CONSTRAINT FK_MembershipHistory_CustomerAccount FOREIGN KEY (account_id)
        REFERENCES CustomerAccount(account_id)
);

------------------------------------------------------------
-- 5. STAFF & VETERINARIAN
------------------------------------------------------------
CREATE TABLE Staff (
    staff_id            INT           NOT NULL PRIMARY KEY,
    full_name           NVARCHAR(30) NOT NULL,
    start_date          DATE          NOT NULL,
    salary              DECIMAL(15,2) NOT NULL,
    years_of_experience INT,
    phone_number        CHAR(10),
    manage_id           INT NULL,         -- Staff (manager)
    account_id          INT NOT NULL UNIQUE,
    CONSTRAINT FK_Staff_Manager FOREIGN KEY (manage_id)
        REFERENCES Staff(staff_id),
    CONSTRAINT FK_Staff_Account FOREIGN KEY (account_id)
        REFERENCES Account(account_id)
);

CREATE TABLE Veterinarian (
    vet_id    INT           NOT NULL PRIMARY KEY,
    degree    NVARCHAR(20),
    specialty NVARCHAR(20)
    CONSTRAINT FK_Vet_Staff FOREIGN KEY(vet_id) REFERENCES Staff(staff_id)
);

------------------------------------------------------------
-- 6. CÁC BẢNG PHỤ SẢN PHẨM (DDL: KHÔNG ĐỔI)
------------------------------------------------------------
CREATE TABLE Food (
    product_id INT NOT NULL PRIMARY KEY,
    min_age    INT,
    max_age    INT,
    species    NVARCHAR(10),
    breed      NVARCHAR(10),
    weight     NVARCHAR(10),
    entry_date DATE,
    expiry_date DATE,
    CONSTRAINT FK_Food_Product FOREIGN KEY (product_id)
        REFERENCES Product(product_id)
);

CREATE TABLE Medicine (
    product_id INT NOT NULL PRIMARY KEY,
    min_age    INT,
    max_age    INT,
    species    NVARCHAR(10),
    breed      NVARCHAR(10),
    origin     NVARCHAR(10),
    entry_date DATE,
    expiry_date DATE,
    CONSTRAINT FK_Medicine_Product FOREIGN KEY (product_id)
        REFERENCES Product(product_id)
);

CREATE TABLE Accessory (
    product_id INT NOT NULL PRIMARY KEY,
    material   NVARCHAR(10),
    color      CHAR(10),
    size       CHAR(5),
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
    vaccine_id        INT NOT NULL,
    vaccine_package_id INT NOT NULL,
    PRIMARY KEY (vaccine_id, vaccine_package_id),
    CONSTRAINT FK_VaccinePackageItem_Vaccine FOREIGN KEY (vaccine_id)
        REFERENCES Vaccine(vaccine_id),
    CONSTRAINT FK_VaccinePackageItem_VaccinePackage FOREIGN KEY (vaccine_package_id)
        REFERENCES VaccinePackage(vaccine_package_id)
);

CREATE TABLE VaccineBranch (
    vaccine_id INT NOT NULL,
    branch_id  INT NOT NULL,
    stock      INT NOT NULL DEFAULT 0,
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
    staff_id   INT NOT NULL,
    branch_id  INT NOT NULL,
    start_date DATE NOT NULL,
    end_date   DATE NULL,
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
    pet_id          INT           NOT NULL PRIMARY KEY,
    pet_name        NVARCHAR(10) NOT NULL, -- Chắc ko ai đặt tên boss dài đâu nhỉ. Thường là Yuki, Kiki,...
    species_id      INT NOT NULL,
    breed           NVARCHAR(20),
    date_of_birth   DATE,
    gender          NVARCHAR(3), -- đực, cái
    health_condition NVARCHAR(15), --tốt, bình thường, xấu, nghiêm trọng
    customer_id     INT NOT NULL,
    CONSTRAINT FK_Pet_Species FOREIGN KEY (species_id)
        REFERENCES Species(species_id),
    CONSTRAINT FK_Pet_Customer FOREIGN KEY (customer_id)
        REFERENCES Customer(customer_id)
);

CREATE TABLE Booking (
    booking_id     INT         NOT NULL PRIMARY KEY,
    booking_date   DATE        NOT NULL,
    booking_time   TIME(0)     NOT NULL,
    booking_status NVARCHAR(15) NOT NULL, -- PENDING/CONFIRMED/...
    booking_type   NVARCHAR(12) NOT NULL  -- EXAM / INOCULATION
        CHECK (booking_type IN ('EXAM', 'INOCULATION')),
    pet_id         INT NOT NULL,
    branch_id      INT NOT NULL,
    CONSTRAINT FK_Booking_Pet FOREIGN KEY (pet_id)
        REFERENCES Pet(pet_id),
    CONSTRAINT FK_Booking_Branch FOREIGN KEY (branch_id)
        REFERENCES Branch(branch_id)
);

CREATE TABLE MedicalExamination (
    booking_id          INT NOT NULL PRIMARY KEY,
    symptom_description NVARCHAR(30),
    next_appointment    DATE,
    level               NVARCHAR(20),
    disease_id          INT,
    staff_id            INT,
    CONSTRAINT FK_MedicalExamination_Booking FOREIGN KEY (booking_id)
        REFERENCES Booking(booking_id),
    CONSTRAINT FK_MedicalExamination_Disease FOREIGN KEY (disease_id)
        REFERENCES Disease(disease_id),
    CONSTRAINT FK_MedicalExamination_Staff FOREIGN KEY (staff_id)
        REFERENCES Staff(staff_id)
);

CREATE TABLE MedicalExaminationType (
    booking_id   INT NOT NULL,
    exam_type_id INT NOT NULL,
    PRIMARY KEY (booking_id, exam_type_id),
    CONSTRAINT FK_MedicalExaminationType_MedicalExamination FOREIGN KEY (booking_id)
        REFERENCES MedicalExamination(booking_id),
    CONSTRAINT FK_MedicalExaminationType_ExaminationType FOREIGN KEY (exam_type_id)
        REFERENCES ExaminationType(exam_type_id)
);

CREATE TABLE Inoculation (
    booking_id INT NOT NULL PRIMARY KEY,
    staff_id   INT NOT NULL,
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
    invoice_id     INT           NOT NULL PRIMARY KEY,
    created_at     DATETIME2     NOT NULL DEFAULT SYSUTCDATETIME(),
    payment_method NVARCHAR(10),
    invoice_status NVARCHAR(10),  -- PAID / UNPAID / CANCELLED ...
    total_price    DECIMAL(15,2),
    invoice_type   NVARCHAR(10),  -- PRODUCT / SERVICE / VACCINE / PACKAGE ...
    customer_id    INT NULL,
    staff_id       INT NULL,      -- cashier
    branch_id      INT NULL,
    CONSTRAINT FK_Invoice_Customer FOREIGN KEY (customer_id)
        REFERENCES Customer(customer_id),
    CONSTRAINT FK_Invoice_Staff FOREIGN KEY (staff_id)
        REFERENCES Staff(staff_id),
    CONSTRAINT FK_Invoice_Branch FOREIGN KEY (branch_id)
        REFERENCES Branch(branch_id)
);

CREATE TABLE ProductInvoiceDetail (
    invoice_id INT NOT NULL,
    no         INT NOT NULL,
    product_id INT NOT NULL,
    quantity   INT NOT NULL,
    PRIMARY KEY (invoice_id, no),
    CONSTRAINT FK_ProductInvoiceDetail_Invoice FOREIGN KEY (invoice_id)
        REFERENCES Invoice(invoice_id),
    CONSTRAINT FK_ProductInvoiceDetail_Product FOREIGN KEY (product_id)
        REFERENCES Product(product_id)
);

CREATE TABLE MedicalExaminationInvoiceDetail (
    invoice_id  INT NOT NULL,
    no          INT NOT NULL,
    exam_type_id INT NOT NULL,
    PRIMARY KEY (invoice_id, no),
    CONSTRAINT FK_MedicalExaminationInvoiceDetail_Invoice FOREIGN KEY (invoice_id)
        REFERENCES Invoice(invoice_id),
    CONSTRAINT FK_MedicalExaminationInvoiceDetail_ExaminationType FOREIGN KEY (exam_type_id)
        REFERENCES ExaminationType(exam_type_id)
);

CREATE TABLE InculationSingleDetail (
    invoice_id INT NOT NULL,
    no         INT NOT NULL,
    vaccine_id INT NOT NULL,
    PRIMARY KEY (invoice_id, no),
    CONSTRAINT FK_InculationSingleDetail_Invoice FOREIGN KEY (invoice_id)
        REFERENCES Invoice(invoice_id),
    CONSTRAINT FK_InculationSingleDetail_Vaccine FOREIGN KEY (vaccine_id)
        REFERENCES Vaccine(vaccine_id)
);

CREATE TABLE InoculationPackageDetail (
    invoice_id        INT NOT NULL,
    no                INT NOT NULL,
    vaccine_package_id INT NOT NULL,
    PRIMARY KEY (invoice_id, no),
    CONSTRAINT FK_InoculationPackageDetail_Invoice FOREIGN KEY (invoice_id)
        REFERENCES Invoice(invoice_id),
    CONSTRAINT FK_InoculationPackageDetail_VaccinePackage FOREIGN KEY (vaccine_package_id)
        REFERENCES VaccinePackage(vaccine_package_id)
);

CREATE TABLE InoculationPackageShot (
    invoice_id        INT NOT NULL,
    no                INT NOT NULL,
    vaccine_package_id INT NOT NULL,
    vaccine_id        INT NOT NULL,
    pet_id            INT NOT NULL,
    PRIMARY KEY (invoice_id, no, vaccine_id, pet_id),
    CONSTRAINT FK_InoculationPackageShot_Detail FOREIGN KEY (invoice_id, no)
        REFERENCES InoculationPackageDetail(invoice_id, no),
    CONSTRAINT FK_InoculationPackageShot_Vaccine FOREIGN KEY (vaccine_id)
        REFERENCES Vaccine(vaccine_id),
    CONSTRAINT FK_InoculationPackageShot_Pet FOREIGN KEY (pet_id)
        REFERENCES Pet(pet_id)
);

------------------------------------------------------------
-- 11. FEEDBACK & STAFFFEEDBACK (DDL: KHÔNG ĐỔI)
------------------------------------------------------------
CREATE TABLE Feedback (
    feedback_id        INT           NOT NULL PRIMARY KEY,
    service_quality    INT,
    overall_satisfaction INT,
    comment            NVARCHAR(100),
    created_at         DATETIME2     NOT NULL DEFAULT SYSUTCDATETIME(),
    invoice_id         INT UNIQUE,   -- 1-1 với Invoice
    CONSTRAINT FK_Feedback_Invoice FOREIGN KEY (invoice_id)
        REFERENCES Invoice(invoice_id)
);

CREATE TABLE StaffFeedback (
    feedback_id         INT NOT NULL,
    staff_id            INT NOT NULL,
    staff_attitude_score INT NOT NULL,
    PRIMARY KEY (feedback_id, staff_id),
    CONSTRAINT FK_StaffFeedback_Feedback FOREIGN KEY (feedback_id)
        REFERENCES Feedback(feedback_id),
    CONSTRAINT FK_StaffFeedback_Staff FOREIGN KEY (staff_id)
        REFERENCES Staff(staff_id)
);

------------------------------------------------------------
-- INSERT DỮ LIỆU MẪU (DML)
------------------------------------------------------------

-------------------------
-- 1. ROLE
-------------------------
INSERT INTO Role (role_id, role_name, role_code, description)
VALUES
(1, N'Quản trị hệ thống', 'ADMIN', N'Quản trị'),
(2, N'Nhân viên',          'STAFF', N'Nhân viên chi nhánh'),
(3, N'Khách hàng',         'CUSTOMER', N'Tài khoản khách hàng');

-------------------------
-- 2. ACCOUNT (Bổ sung ID 2, 3, 4)
-------------------------
INSERT INTO Account (account_id, email, citizen_id_card, gender, date_of_birth, password, created_at, role_id)
VALUES
-- Account 1: Cho Quản lý / Staff 1
(1, 'manager@petcarex.com',  '012345678901', N'Nam',   '1990-01-01', '123456', '2025-01-01', 2),
-- Account 2: Cho Staff 2 (Bác sĩ)
(2, 'vet@petcarex.com',      '012345678902', N'Nữ',   '1995-05-15', '123456', '2025-01-01', 2),
-- Account 3: Cho Staff 3 (Thu ngân)
(3, 'cashier@petcarex.com',  '012345678903', N'Nữ', '1998-10-20', '123456', '2025-01-01', 2),
-- Account 4: Cho Customer 1
(4, 'custA@email.com',       '123456789012', N'Nam',   '1990-01-01', '123456', '2025-01-01', 3);


------------------------------------------------------------
-- 3. CÁC BẢNG ĐỘC LẬP
------------------------------------------------------------

INSERT INTO Membership (membership_id, membership_type, achieve_threshold_year, retain_threshold_year)
VALUES
(1, N'Silver', 5000000, 3000000),
(2, N'Gold',   10000000, 7000000);

INSERT INTO Species (species_id, species_name, species_description)
VALUES
(1, N'Chó', N'Các giống chó'),
(2, N'Mèo', N'Các giống mèo');

INSERT INTO Service (service_id, service_name, service_description)
VALUES
(1, N'Khám bệnh', N'Dịch vụ khám sức khỏe thú cưng'),
(2, N'Tiêm phòng', N'Dịch vụ tiêm vaccine');

INSERT INTO Branch (branch_id, branch_name, address, phone_number, branch_status, open_time, close_time)
VALUES
(1, N'PetCareX Sài Gòn', N'1 Trần Hưng Đạo, Q1, TP.HCM', '0909000001', N'ACTIVE', '08:00', '21:00'),
(2, N'PetCareX Hà Nội',  N'1 Cầu Giấy, Hà Nội',           '0909000002', N'ACTIVE', '08:00', '21:00');

INSERT INTO Disease (disease_id, disease_name, disease_description)
VALUES
(1, N'Viêm da dị ứng', N'Ngứa, rụng lông nhẹ'),
(2, N'Cảm cúm',        N'Hắt hơi, sổ mũi');

INSERT INTO ExaminationType (exam_type_id, exam_type_name, exam_type_code, exam_price)
VALUES
(1, N'Khám tổng quát', N'GEN', 200000),
(2, N'Khám da liễu',   N'SKIN', 250000);

INSERT INTO Vaccine (vaccine_id, vaccine_name, origin, entry_date, expiry_date, unit_price, vaccine_dosage)
VALUES
(1, N'Dại',        N'Việt Nam', '2025-01-01', '2026-01-01', 300000, N'1 ml'),
(2, N'5 trong 1',  N'Mỹ',       '2025-01-10', '2026-01-10', 450000, N'1 ml');

INSERT INTO VaccinePackage (vaccine_package_id, vaccine_package_name, vaccine_package_discount)
VALUES
(1, N'Gói tiêm cơ bản cho chó con', 0.10);

INSERT INTO Product (product_id, product_name, product_price, product_type)
VALUES
(1, N'Hạt cho chó nhỏ', 500000, 'FOOD'),
(2, N'Thuốc kháng sinh X', 150000, 'MEDICINE'),
(3, N'Dây dắt chó', 80000, 'ACCESSORY');


------------------------------------------------------------
-- 4. STAFF & CUSTOMER (Phụ thuộc vào Account)
------------------------------------------------------------

-- STAFF: Bổ sung Staff ID 2 & 3 và thiết lập quan hệ manage_id (Staff 1 là quản lý)
INSERT INTO Staff (staff_id, full_name, start_date, salary, years_of_experience, phone_number, manage_id, account_id)
VALUES
(1, N'Nguyễn Thanh Tiến (Manager)',  '2020-01-01', 20000000, 3, '0933125577', NULL, 1),
(2, N'Lê Văn Bác Sĩ (Vet)',          '2022-01-01', 15000000, 1, '0933125578', 1, 2),  -- Account ID 2
(3, N'Trần Thị Thu Ngân (Cashier)',  '2023-01-01', 10000000, 0, '0933125579', 1, 3);  -- Account ID 3

-- VETERINARIAN: Phụ thuộc vào Staff
INSERT INTO Veterinarian (vet_id, degree, specialty)
VALUES
(2, N'Bác sĩ thú y', N'Chó & Mèo'); -- Sử dụng Staff ID 2 làm Vet ID

-- CUSTOMER: Phụ thuộc vào Account
INSERT INTO Customer (customer_id, full_name, phone_number, account_id)
VALUES
(1, N'Nguyễn Văn A', '0909123456', 4); -- Account ID 4

-- CUSTOMER ACCOUNT: Phụ thuộc vào Customer
INSERT INTO CustomerAccount (account_id, loyalty)
VALUES
(4, 100); -- Account ID 4

-- MEMBERSHIP HISTORY: Phụ thuộc vào Membership và CustomerAccount
INSERT INTO MembershipHistory (membership_id, account_id, [year])
VALUES
(1, 4, 2025);


------------------------------------------------------------
-- 5. CÁC BẢNG INTERMEDIATE VÀ PHỤ
------------------------------------------------------------

INSERT INTO Food (product_id, min_age, max_age, species, breed, weight, entry_date, expiry_date)
VALUES
(1, 2, 12, N'Chó', N'Poodle', N'2-10kg', '2025-01-01', '2026-01-01');

INSERT INTO Medicine (product_id, min_age, max_age, species, breed, origin, entry_date, expiry_date)
VALUES
(2, 3, 120, N'Chó', N'Chung', N'Pháp', '2025-01-05', '2026-01-05');

INSERT INTO Accessory (product_id, material, color, size)
VALUES
(3, N'Nylon', N'Đỏ', N'M');

INSERT INTO BranchService (branch_id, service_id)
VALUES
(1, 1),
(1, 2),
(2, 1),
(2, 2);

INSERT INTO VaccinePackageItem (vaccine_id, vaccine_package_id)
VALUES
(1, 1),
(2, 1);

INSERT INTO VaccineBranch (vaccine_id, branch_id, stock)
VALUES
(1, 1, 50),
(2, 1, 40),
(1, 2, 30),
(2, 2, 20);

INSERT INTO TranferHistory (staff_id, branch_id, start_date, end_date)
VALUES
(2, 1, '2022-01-01', NULL), -- Staff 2 ở Branch 1
(3, 1, '2023-01-01', NULL); -- Staff 3 ở Branch 1


------------------------------------------------------------
-- 6. PET & BOOKING (Phụ thuộc vào Customer, Species, Branch)
------------------------------------------------------------

INSERT INTO Pet (pet_id, pet_name, species_id, breed, date_of_birth, gender, health_condition, customer_id)
VALUES
(1, N'Milu', 1, N'Poodle', '2022-06-01', N'Đực', N'Khỏe mạnh', 1),
(2, N'MeoMeo', 2, N'Anh lông ngắn', '2023-03-01', N'Cái', N'Ít ăn', 1);

INSERT INTO Booking (booking_id, booking_date, booking_time, booking_status, booking_type, pet_id, branch_id)
VALUES
(1, '2025-02-01', '09:00', N'CONFIRMED', 'EXAM',         1, 1),
(2, '2025-02-01', '10:00', N'CONFIRMED', 'INOCULATION',  1, 1),
(3, '2025-02-10', '15:00', N'CONFIRMED', 'INOCULATION',  2, 1); -- cho gói tiêm

------------------------------------------------------------
-- 7. MEDICAL EXAMINATION & INOCULATION (Phụ thuộc vào Booking, Staff, Disease)
------------------------------------------------------------

-- MedicalExamination: Staff ID 2 (Bác sĩ)
INSERT INTO MedicalExamination (booking_id, symptom_description, next_appointment, level, disease_id, staff_id)
VALUES
(1, N'Ngứa, gãi nhiều', '2025-02-15', N'MEDIUM', 1, 2);

INSERT INTO MedicalExaminationType (booking_id, exam_type_id)
VALUES
(1, 1),
(1, 2);

-- Inoculation: Staff ID 2 (Bác sĩ)
INSERT INTO Inoculation (booking_id, staff_id)
VALUES
(2, 2),
(3, 2);

INSERT INTO VaccineIncoculation (booking_id, vaccine_id)
VALUES
(2, 1),
(2, 2),
(3, 1);

------------------------------------------------------------
-- 8. INVOICE & DETAIL (Phụ thuộc vào Customer, Staff, Branch, Product, Vaccine, ExamType)
------------------------------------------------------------

-- Invoice: Staff ID 3 (Thu ngân)
INSERT INTO Invoice (invoice_id, created_at, payment_method, invoice_status, total_price, invoice_type, customer_id, staff_id, branch_id)
VALUES
(1, '2025-02-01 10:05', N'CASH',    N'PAID', 580000, N'PRODUCT', 1, 3, 1),
(2, '2025-02-01 10:30', N'CARD',    N'PAID', 950000, N'SERVICE', 1, 3, 1),
(3, '2025-02-10 15:30', N'CASH',    N'PAID', 800000, N'PACKAGE', 1, 3, 1);

INSERT INTO ProductInvoiceDetail (invoice_id, no, product_id, quantity)
VALUES
(1, 1, 1, 1), -- 1 túi thức ăn (Product 1)
(1, 2, 3, 1); -- 1 dây dắt (Product 3)

INSERT INTO MedicalExaminationInvoiceDetail (invoice_id, no, exam_type_id)
VALUES
(2, 1, 1); -- khám tổng quát (ExamType 1)

INSERT INTO InculationSingleDetail (invoice_id, no, vaccine_id)
VALUES
(2, 2, 1); -- tiêm 1 mũi vaccine Dại (Vaccine 1)

INSERT INTO InoculationPackageDetail (invoice_id, no, vaccine_package_id)
VALUES
(3, 1, 1); -- Gói tiêm cơ bản cho chó con (Package 1)

INSERT INTO InoculationPackageShot (invoice_id, no, vaccine_package_id, vaccine_id, pet_id)
VALUES
(3, 1, 1, 1, 2),  -- mũi vaccine Dại (Vaccine 1) cho MeoMeo (Pet 2)
(3, 1, 1, 2, 2);  -- mũi vaccine 5 trong 1 (Vaccine 2) cho MeoMeo (Pet 2)

------------------------------------------------------------
-- 9. FEEDBACK (Phụ thuộc vào Invoice, Staff)
------------------------------------------------------------

INSERT INTO Feedback (feedback_id, service_quality, overall_satisfaction, comment, created_at, invoice_id)
VALUES
(1, 5, 5, N'Dịch vụ rất tốt, nhân viên thân thiện', '2025-02-01 11:00', 1);

INSERT INTO StaffFeedback (feedback_id, staff_id, staff_attitude_score)
VALUES
(1, 3, 5); -- Khách hàng (Invoice 1) đánh giá Thu ngân (Staff 3)