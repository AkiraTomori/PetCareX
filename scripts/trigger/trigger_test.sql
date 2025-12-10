USE PetCareX;
GO

------------------------------------------------------------
-- 1. TEST ROLE (Prefix: R)
------------------------------------------------------------
-- Thu insert 2 dong cung luc de test logic ROW_NUMBER()
INSERT INTO Role (role_name, role_code, role_description)
VALUES 
    (N'Tester Alpha', 'TEST_A', N'Test tạo ID tự động dòng 1'),
    (N'Tester Beta', 'TEST_B', N'Test tạo ID tự động dòng 2');

-- Hien thi ket qua
SELECT role_id, role_name, role_code FROM Role WHERE role_code LIKE 'TEST%';

------------------------------------------------------------
-- 2. TEST MEMBERSHIP (Prefix: MS)
------------------------------------------------------------
INSERT INTO Membership (membership_type, achieve_threshold_year, retain_threshold_year)
VALUES 
    (N'Test Silver', 10, 5),
    (N'Test Gold', 20, 10);

SELECT * FROM Membership WHERE membership_type LIKE 'Test%';

------------------------------------------------------------
-- 3. TEST SPECIES (Prefix: SP)
------------------------------------------------------------
INSERT INTO Species (species_name, species_description)
VALUES 
    (N'Rồng', N'Loài vật test 1'),
    (N'Phượng', N'Loài vật test 2');

SELECT * FROM Species WHERE species_name IN (N'Rồng', N'Phượng');

------------------------------------------------------------
-- 4. TEST SERVICE (Prefix: SV)
------------------------------------------------------------
INSERT INTO Service (service_name, service_status, service_description)
VALUES 
    (N'Test Spa', 'active', N'Dịch vụ test spa'),
    (N'Test Hotel', 'active', N'Dịch vụ test khách sạn');

SELECT * FROM Service WHERE service_name LIKE 'Test%';

------------------------------------------------------------
-- 5. TEST BRANCH (Prefix: BR)
------------------------------------------------------------
INSERT INTO Branch (branch_name, address, phone_number, branch_status, open_time, close_time)
VALUES 
    (N'CN Test 1', N'123 Đường Test', '0901234567', 'active', '08:00', '17:00'),
    (N'CN Test 2', N'456 Đường Test', '0907654321', 'active', '08:00', '17:00');

SELECT branch_id, branch_name, phone_number FROM Branch WHERE branch_name LIKE 'CN Test%';

------------------------------------------------------------
-- 6. TEST DISEASE (Prefix: DI)
------------------------------------------------------------
INSERT INTO Disease (disease_name, disease_description)
VALUES 
    (N'Bệnh Test A', N'Mô tả bệnh A'),
    (N'Bệnh Test B', N'Mô tả bệnh B');

SELECT * FROM Disease WHERE disease_name LIKE 'Bệnh Test%';

------------------------------------------------------------
-- 7. TEST EXAMINATION TYPE (Prefix: ET)
------------------------------------------------------------
INSERT INTO ExaminationType (exam_type_name, exam_type_code, exam_price)
VALUES 
    (N'Khám Test 1', 'EXT01', 100000),
    (N'Khám Test 2', 'EXT02', 200000);

SELECT * FROM ExaminationType WHERE exam_type_code LIKE 'EXT%';

------------------------------------------------------------
-- 8. TEST VACCINE PACKAGE (Prefix: VP)
------------------------------------------------------------
INSERT INTO VaccinePackage (vaccine_package_name, vaccine_package_discount)
VALUES 
    (N'Gói Test A', 0.1),
    (N'Gói Test B', 0.2);

SELECT * FROM VaccinePackage WHERE vaccine_package_name LIKE 'Gói Test%';
