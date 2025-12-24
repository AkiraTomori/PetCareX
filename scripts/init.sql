IF DB_ID('PetCareX') IS NULL
   CREATE DATABASE PetCareX;
GO
USE PetCareX;
GO

DROP TABLE IF EXISTS BookingPackage;

DROP TABLE IF EXISTS StaffFeedback;
DROP TABLE IF EXISTS Feedback;
DROP TABLE IF EXISTS InoculationPackageShot;
DROP TABLE IF EXISTS InoculationPackageDetail;
DROP TABLE IF EXISTS InoculationSingleDetail;
DROP TABLE IF EXISTS MedicalExaminationInvoiceDetail;
DROP TABLE IF EXISTS ProductInvoiceDetail;
DROP TABLE IF EXISTS Invoice;
DROP TABLE IF EXISTS VaccineInoculation;
DROP TABLE IF EXISTS Inoculation;
-- DROP TABLE IF EXISTS MedicalExaminationType;
DROP TABLE IF EXISTS MedicalExamination;
DROP TABLE IF EXISTS Booking;
DROP TABLE IF EXISTS Pet;
DROP TABLE IF EXISTS TransferHistory;
DROP TABLE IF EXISTS ProductBranch;
DROP TABLE IF EXISTS VaccineBranch;
DROP TABLE IF EXISTS ProductBranch;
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
CREATE TABLE Role
(
	role_id VARCHAR(10) PRIMARY KEY,
	role_name NVARCHAR(50),
	role_code VARCHAR(15) UNIQUE,
	role_description NVARCHAR(255)
);

CREATE TABLE Account
(
	account_id INT IDENTITY(1,1) PRIMARY KEY,
	email VARCHAR(70) NOT NULL UNIQUE,
	citizen_id_card CHAR(12) NOT NULL UNIQUE,
	gender NVARCHAR(3),
	date_of_birth DATE,
	password VARCHAR(250) NOT NULL,
	created_at DATETIME2 DEFAULT SYSUTCDATETIME(),
	role_id VARCHAR(10),
	CONSTRAINT FK_Account_Role FOREIGN KEY (role_id)
        REFERENCES Role(role_id)
);

------------------------------------------------------------
-- 2. DANH MỤC
------------------------------------------------------------
CREATE TABLE Membership
(
	membership_id VARCHAR(10) PRIMARY KEY,
	membership_type NVARCHAR(12),
	achieve_threshold_year INT DEFAULT 0,
	retain_threshold_year INT DEFAULT 0
);

CREATE TABLE Species
(
	species_id VARCHAR(10) PRIMARY KEY,
	species_name NVARCHAR(10),
	species_description NVARCHAR(255)
);

CREATE TABLE Service
(
	service_id VARCHAR(10) PRIMARY KEY,
	service_name NVARCHAR(50) NOT NULL UNIQUE,
	service_status VARCHAR(8) DEFAULT 'active' CHECK(service_status in ('active', 'inactive')),
	service_description NVARCHAR(255)
);

CREATE TABLE Branch
(
	branch_id VARCHAR(10) PRIMARY KEY,
	branch_name NVARCHAR(50) NOT NULL UNIQUE,
	address NVARCHAR(100) NOT NULL UNIQUE,
	phone_number VARCHAR(11) NOT NULL,
	branch_status VARCHAR(8) CHECK(branch_status in ('active', 'inactive')),
	open_time TIME(0),
	close_time TIME(0),
);

CREATE TABLE Disease
(
	disease_id VARCHAR(10) PRIMARY KEY,
	disease_name NVARCHAR(50),
	disease_description NVARCHAR(255)
);

CREATE TABLE ExaminationType
(
	exam_type_id VARCHAR(10) PRIMARY KEY,
	exam_type_name NVARCHAR(50),
	exam_type_code NVARCHAR(10) UNIQUE,
	exam_price DECIMAL(15,2) DEFAULT 0
);

------------------------------------------------------------
-- 3. VACCINE & PRODUCT
------------------------------------------------------------
CREATE TABLE Vaccine
(
	vaccine_id INT IDENTITY(1,1) PRIMARY KEY,
	vaccine_name NVARCHAR(50) NOT NULL,
	origin NVARCHAR(15),
	entry_date DATE,
	expiry_date DATE,
	unit_price DECIMAL(15,2) DEFAULT 0,
	vaccine_dosage NVARCHAR(10)
);

CREATE TABLE VaccinePackage
(
	vaccine_package_id VARCHAR(10) PRIMARY KEY,
	vaccine_package_name NVARCHAR(50) NOT NULL,
	vaccine_package_discount DECIMAL(4,2)
		CHECK (vaccine_package_discount BETWEEN 0 AND 1)
);

CREATE TABLE Product
(
	product_id INT IDENTITY(1,1) PRIMARY KEY,
	product_name NVARCHAR(50) NOT NULL,
	product_price DECIMAL(15,2) DEFAULT 0,
	product_type NVARCHAR(10)
		CHECK (product_type IN ('food', 'medicine', 'accessory'))
);

------------------------------------------------------------
-- 4. CUSTOMER
------------------------------------------------------------
CREATE TABLE Customer
(
	customer_id INT IDENTITY(1,1) PRIMARY KEY,
	full_name NVARCHAR(50) NOT NULL,
	phone_number CHAR(10) NOT NULL,
	account_id INT,
	CONSTRAINT FK_Customer_Account FOREIGN KEY (account_id)
        REFERENCES Account(account_id)
);

CREATE TABLE CustomerAccount
(
	account_id INT PRIMARY KEY,
	loyalty INT DEFAULT 0,
	CONSTRAINT FK_CustomerAccount_Customer FOREIGN KEY (account_id)
        REFERENCES Account(account_id)
);

CREATE TABLE MembershipHistory
(
	membership_id VARCHAR(10),
	account_id INT,
	year DATE,
	PRIMARY KEY (membership_id, account_id, year),
	CONSTRAINT FK_MembershipHistory_Membership FOREIGN KEY (membership_id)
        REFERENCES Membership(membership_id),
	CONSTRAINT FK_MembershipHistory_CustomerAccount FOREIGN KEY (account_id)
        REFERENCES CustomerAccount(account_id)
);

------------------------------------------------------------
-- 5. STAFF & VETERINARIAN
------------------------------------------------------------
CREATE TABLE Staff
(
	staff_id INT IDENTITY(1,1) PRIMARY KEY,
	full_name NVARCHAR(50) NOT NULL,
	start_date DATE,
	salary DECIMAL(15,2),
	years_of_experience INT,
	phone_number CHAR(10),
	manage_id INT,
	account_id INT NOT NULL UNIQUE,
	CONSTRAINT FK_Staff_Manager FOREIGN KEY (manage_id)
        REFERENCES Staff(staff_id),
	CONSTRAINT FK_Staff_Account FOREIGN KEY (account_id)
        REFERENCES Account(account_id)
);

CREATE TABLE Veterinarian
(
	vet_id INT PRIMARY KEY,
	degree NVARCHAR(50),
	specialty NVARCHAR(50),
	CONSTRAINT FK_Vet_Staff FOREIGN KEY(vet_id) REFERENCES Staff(staff_id)
);

------------------------------------------------------------
-- 6. CÁC BẢNG PHỤ SẢN PHẨM
------------------------------------------------------------
CREATE TABLE Food
(
	product_id INT PRIMARY KEY,
	min_age INT,
	max_age INT,
	species NVARCHAR(10),
	breed NVARCHAR(30),
	weight FLOAT,
	entry_date DATE,
	expiry_date DATE,
	CONSTRAINT FK_Food_Product FOREIGN KEY (product_id)
        REFERENCES Product(product_id)
);

CREATE TABLE Medicine
(
	product_id INT PRIMARY KEY,
	min_age INT,
	max_age INT,
	species NVARCHAR(10),
	breed NVARCHAR(30),
	origin NVARCHAR(20),
	entry_date DATE,
	expiry_date DATE,
	CONSTRAINT FK_Medicine_Product FOREIGN KEY (product_id)
        REFERENCES Product(product_id)
);

CREATE TABLE Accessory
(
	product_id INT PRIMARY KEY,
	material NVARCHAR(20),
	color NVARCHAR(20),
	size VARCHAR(10),
	CONSTRAINT FK_Accessory_Product FOREIGN KEY (product_id)
        REFERENCES Product(product_id)
);

------------------------------------------------------------
-- 7. LIÊN KẾT NHIỀU - NHIỀU
------------------------------------------------------------
CREATE TABLE BranchService
(
	branch_id VARCHAR(10),
	service_id VARCHAR(10),
	PRIMARY KEY (branch_id, service_id),
	CONSTRAINT FK_BranchService_Branch FOREIGN KEY (branch_id)
        REFERENCES Branch(branch_id),
	CONSTRAINT FK_BranchService_Service FOREIGN KEY (service_id)
        REFERENCES Service(service_id)
);

CREATE TABLE VaccinePackageItem
(
	vaccine_id INT,
	vaccine_package_id VARCHAR(10),
	PRIMARY KEY (vaccine_id, vaccine_package_id),
	CONSTRAINT FK_VaccinePackageItem_Vaccine FOREIGN KEY (vaccine_id)
        REFERENCES Vaccine(vaccine_id),
	CONSTRAINT FK_VaccinePackageItem_VaccinePackage FOREIGN KEY (vaccine_package_id)
        REFERENCES VaccinePackage(vaccine_package_id)
);

CREATE TABLE VaccineBranch
(
	vaccine_id INT,
	branch_id VARCHAR(10),
	stock INT DEFAULT 0,
	PRIMARY KEY (vaccine_id, branch_id),
	CONSTRAINT FK_VaccineBranch_Vaccine FOREIGN KEY (vaccine_id)
        REFERENCES Vaccine(vaccine_id),
	CONSTRAINT FK_VaccineBranch_Branch FOREIGN KEY (branch_id)
        REFERENCES Branch(branch_id)
);

CREATE TABLE ProductBranch
(
    product_id INT,
    branch_id  VARCHAR(10),
    stock      INT DEFAULT 0,
    PRIMARY KEY (product_id, branch_id),
    CONSTRAINT FK_ProductBranch_Product FOREIGN KEY (product_id)
        REFERENCES Product(product_id),
    CONSTRAINT FK_ProductBranch_Branch FOREIGN KEY (branch_id)
        REFERENCES Branch(branch_id)
);


------------------------------------------------------------
-- 8. TRANSFER HISTORY
------------------------------------------------------------
CREATE TABLE TransferHistory
(
	staff_id INT,
	branch_id VARCHAR(10),
	start_date DATE,
	end_date DATE,
	PRIMARY KEY (staff_id, branch_id, start_date),
	CONSTRAINT FK_TransferHistory_Staff FOREIGN KEY (staff_id)
        REFERENCES Staff(staff_id),
	CONSTRAINT FK_TransferHistory_Branch FOREIGN KEY (branch_id)
        REFERENCES Branch(branch_id)
);

------------------------------------------------------------
-- 9. PET & BOOKING
------------------------------------------------------------
CREATE TABLE Pet
(
	pet_id INT IDENTITY(1,1) PRIMARY KEY,
	pet_name NVARCHAR(50) NOT NULL,
	species_id VARCHAR(10) NOT NULL,
	breed NVARCHAR(50),
	date_of_birth DATE,
	gender NVARCHAR(10),
	health_condition NVARCHAR(50),
	customer_id INT NOT NULL,
	CONSTRAINT FK_Pet_Species FOREIGN KEY (species_id)
        REFERENCES Species(species_id),
	CONSTRAINT FK_Pet_Customer FOREIGN KEY (customer_id)
        REFERENCES Customer(customer_id)
);

CREATE TABLE Booking
(
	booking_id INT IDENTITY(1,1) PRIMARY KEY,
	booking_date DATE NOT NULL,
	booking_time TIME(0) NOT NULL,
	booking_status NVARCHAR(20) DEFAULT 'pending' CHECK (booking_status IN ('pending', 'confirmed', 'cancelled', 'finished')) NOT NULL,
	booking_type NVARCHAR(20) CHECK (booking_type IN ('exam', 'inoculation')),
	pet_id INT NOT NULL,
	branch_id VARCHAR(10) NOT NULL,
	CONSTRAINT FK_Booking_Pet FOREIGN KEY (pet_id)
        REFERENCES Pet(pet_id),
	CONSTRAINT FK_Booking_Branch FOREIGN KEY (branch_id)
        REFERENCES Branch(branch_id)
);

CREATE TABLE MedicalExamination
(
	booking_id INT PRIMARY KEY,
	symptom_description NVARCHAR(255),
	next_appointment DATE,
	level NVARCHAR(20),
	disease_id VARCHAR(10),
	staff_id INT,
	exam_type_id VARCHAR(10) NOT NULL,
	CONSTRAINT FK_MedicalExamination_Booking FOREIGN KEY (booking_id)
        REFERENCES Booking(booking_id),
	CONSTRAINT FK_MedicalExamination_Disease FOREIGN KEY (disease_id)
        REFERENCES Disease(disease_id),
	CONSTRAINT FK_MedicalExamination_Staff FOREIGN KEY (staff_id)
        REFERENCES Staff(staff_id),
	CONSTRAINT FK_MedicalExamination_ExaminationType FOREIGN KEY (exam_type_id)
    	REFERENCES ExaminationType(exam_type_id)
);

-- CREATE TABLE MedicalExaminationType
-- (
-- 	booking_id INT,
-- 	exam_type_id VARCHAR(10),
-- 	PRIMARY KEY (booking_id, exam_type_id),
-- 	CONSTRAINT FK_MedicalExaminationType_MedicalExamination FOREIGN KEY (booking_id)
--         REFERENCES MedicalExamination(booking_id),
-- 	CONSTRAINT FK_MedicalExaminationType_ExaminationType FOREIGN KEY (exam_type_id)
--         REFERENCES ExaminationType(exam_type_id)
-- );

CREATE TABLE Inoculation
(
	booking_id INT PRIMARY KEY,
	staff_id INT,
	CONSTRAINT FK_Inoculation_Booking FOREIGN KEY (booking_id)
        REFERENCES Booking(booking_id),
	CONSTRAINT FK_Inoculation_Staff FOREIGN KEY (staff_id)
        REFERENCES Staff(staff_id)
);

CREATE TABLE VaccineInoculation
(
	booking_id INT,
	vaccine_id INT,
	PRIMARY KEY (booking_id, vaccine_id),
	CONSTRAINT FK_VaccineInoculation_Inoculation FOREIGN KEY (booking_id)
        REFERENCES Inoculation(booking_id),
	CONSTRAINT FK_VaccineInoculation_Vaccine FOREIGN KEY (vaccine_id)
        REFERENCES Vaccine(vaccine_id)
);

------------------------------------------------------------
-- 10. INVOICE
------------------------------------------------------------
CREATE TABLE Invoice
(
	invoice_id INT IDENTITY(1,1) PRIMARY KEY,
	created_at DATETIME2 DEFAULT SYSUTCDATETIME(),
	payment_method NVARCHAR(20) CHECK (payment_method in ('cash', 'card')),
	invoice_status NVARCHAR(20) CHECK (invoice_status IN ('paid', 'pending', 'cancelled')),
	total_price DECIMAL(15,2) CHECK (total_price >= 0),
	invoice_type VARCHAR(20) CHECK (invoice_type IN ('exam', 'inoculation', 'product')),
	customer_id INT,
	staff_id INT,
	branch_id VARCHAR(10),
	CONSTRAINT FK_Invoice_Customer FOREIGN KEY (customer_id)
        REFERENCES Customer(customer_id),
	CONSTRAINT FK_Invoice_Staff FOREIGN KEY (staff_id)
        REFERENCES Staff(staff_id),
	CONSTRAINT FK_Invoice_Branch FOREIGN KEY (branch_id)
        REFERENCES Branch(branch_id)
);

CREATE TABLE ProductInvoiceDetail
(
	invoice_id INT,
	no INT,
	product_id INT,
	quantity INT,
	PRIMARY KEY (invoice_id, no),
	CONSTRAINT FK_ProductInvoiceDetail_Invoice FOREIGN KEY (invoice_id)
        REFERENCES Invoice(invoice_id),
	CONSTRAINT FK_ProductInvoiceDetail_Product FOREIGN KEY (product_id)
        REFERENCES Product(product_id)
);

CREATE TABLE MedicalExaminationInvoiceDetail
(
	invoice_id INT,
	no INT,
	exam_type_id VARCHAR(10),
	PRIMARY KEY (invoice_id, no),
	CONSTRAINT FK_MedicalExaminationInvoiceDetail_Invoice FOREIGN KEY (invoice_id)
        REFERENCES Invoice(invoice_id),
	CONSTRAINT FK_MedicalExaminationInvoiceDetail_ExaminationType FOREIGN KEY (exam_type_id)
        REFERENCES ExaminationType(exam_type_id)
);

CREATE TABLE InoculationSingleDetail
(
	invoice_id INT NOT NULL,
	no INT NOT NULL,
	vaccine_id INT NOT NULL,
	PRIMARY KEY (invoice_id, no),
	CONSTRAINT FK_InoculationSingleDetail_Invoice FOREIGN KEY (invoice_id)
        REFERENCES Invoice(invoice_id),
	CONSTRAINT FK_InoculationSingleDetail_Vaccine FOREIGN KEY (vaccine_id)
        REFERENCES Vaccine(vaccine_id)
);

CREATE TABLE InoculationPackageDetail
(
	invoice_id INT NOT NULL,
	no INT NOT NULL,
	vaccine_package_id VARCHAR(10) NOT NULL,
	PRIMARY KEY (invoice_id, no),
	CONSTRAINT FK_InoculationPackageDetail_Invoice FOREIGN KEY (invoice_id)
        REFERENCES Invoice(invoice_id),
	CONSTRAINT FK_InoculationPackageDetail_VaccinePackage FOREIGN KEY (vaccine_package_id)
        REFERENCES VaccinePackage(vaccine_package_id)
);

CREATE TABLE InoculationPackageShot
(
	invoice_id INT NOT NULL,
	no INT NOT NULL,
	vaccine_package_id VARCHAR(10) NOT NULL,
	vaccine_id INT NOT NULL,
	pet_id INT NOT NULL,
	PRIMARY KEY (invoice_id, no, vaccine_id, pet_id),
	CONSTRAINT FK_InoculationPackageShot_Detail FOREIGN KEY (invoice_id, no)
        REFERENCES InoculationPackageDetail(invoice_id, no),
	CONSTRAINT FK_InoculationPackageShot_Vaccine FOREIGN KEY (vaccine_id)
        REFERENCES Vaccine(vaccine_id),
	CONSTRAINT FK_InoculationPackageShot_Pet FOREIGN KEY (pet_id)
        REFERENCES Pet(pet_id)
);

------------------------------------------------------------
-- 11. FEEDBACK
------------------------------------------------------------
CREATE TABLE Feedback
(
	feedback_id INT IDENTITY(1,1) PRIMARY KEY,
	service_quality INT,
	overall_satisfaction INT,
	comment NVARCHAR(255),
	created_at DATETIME2 DEFAULT SYSUTCDATETIME(),
	invoice_id INT,
	CONSTRAINT FK_Feedback_Invoice FOREIGN KEY (invoice_id)
        REFERENCES Invoice(invoice_id)
);

CREATE TABLE StaffFeedback
(
	feedback_id INT,
	staff_id INT,
	staff_attitude_score INT,
	PRIMARY KEY (feedback_id, staff_id),
	CONSTRAINT FK_StaffFeedback_Feedback FOREIGN KEY (feedback_id)
        REFERENCES Feedback(feedback_id),
	CONSTRAINT FK_StaffFeedback_Staff FOREIGN KEY (staff_id)
        REFERENCES Staff(staff_id)
);
GO


ALTER TABLE InoculationPackageShot
ADD booking_id INT NULL,
    shot_status NVARCHAR(20) NOT NULL CONSTRAINT DF_IPS_shot_status DEFAULT 'pending';
GO

ALTER TABLE InoculationPackageShot
ADD CONSTRAINT FK_IPS_Booking
FOREIGN KEY (booking_id) REFERENCES Booking(booking_id);
GO

ALTER TABLE Booking
ADD booking_action VARCHAR(20) NOT NULL
    CONSTRAINT DF_Booking_action DEFAULT 'buy'
    CHECK (booking_action IN ('buy','use'));


GO
CREATE TABLE BookingPackage (
  booking_id INT PRIMARY KEY,
  vaccine_package_id VARCHAR(10) NOT NULL,

  CONSTRAINT FK_BookingPackage_Booking
    FOREIGN KEY (booking_id) REFERENCES Booking(booking_id),

  CONSTRAINT FK_BookingPackage_VaccinePackage
    FOREIGN KEY (vaccine_package_id) REFERENCES VaccinePackage(vaccine_package_id)
);
GO
