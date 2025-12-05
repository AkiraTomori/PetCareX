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
	service_status		VARCHAR(8) default 'active',
    service_description NVARCHAR(30) -- Ví dụ: Dịch vụ khám sức khỏe thú cưng (30), Dịch vụ bán hàng (16) => 30 bytes
);

CREATE TABLE Branch (
    branch_id      INT           NOT NULL PRIMARY KEY,
    branch_name    NVARCHAR(40) NOT NULL,
    address        NVARCHAR(55) NOT NULL,
    phone_number   VARCHAR(10), -- số điện thoại hiện giờ cố định là 10 số
    branch_status  VARCHAR(8)  NOT NULL, -- ACTIVE (6) / INACTIVE (8) (để eng thì vừa đủ)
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
-- 11. FEEDBACK & STAFFFEEDBACK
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