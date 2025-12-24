USE PetCareX;
GO

------------------------------------------------------------
-- 1. DANH MỤC
------------------------------------------------------------

-- Role
INSERT INTO Role
    (role_id, role_name, role_code, role_description)
VALUES
    ('R01', N'Quản trị hệ thống', 'ADMIN', N'Quản trị viên cao cấp'),
    ('R02', N'Quản lý chi nhánh', 'MANAGER', N'Quản lý hoạt động và nhân sự tại một chi nhánh'),
    ('R03', N'Bác sĩ thú y', 'VET', N'Chuyên môn khám chữa bệnh và tiêm chủng'),
    ('R04', N'Nhân viên tiếp tân', 'RECEPTIONIST', N'Tiếp đón, đặt lịch hẹn và thu ngân dịch vụ'),
    ('R05', N'Nhân viên bán hàng', 'SALES', N'Bán hàng hóa, phụ kiện và thức ăn'),
    ('R06', N'Khách hàng', 'CUSTOMER', N'Khách hàng sử dụng dịch vụ');

-- Branch (B01 -> B10)
INSERT INTO Branch
    (branch_id, branch_name, address, phone_number, branch_status, open_time, close_time)
VALUES
    ('B01', N'PetCare - Hà Nội', N'123 Hoàng Quốc Việt, Quận Cầu Giấy, Hà Nội', '0241234567', 'active', '08:00', '21:00'),
    ('B02', N'PetCare - TP Hồ Chí Minh', N'45 Nguyễn Thị Minh Khai, Quận 1, TP Hồ Chí Minh', '0281234567', 'active', '08:00', '21:00'),
    ('B03', N'PetCare Branch - Đà Nẵng', N'89 Phan Châu Trinh, Quận Hải Châu, Đà Nẵng', '0236123456', 'active', '08:00', '21:00'),
    ('B04', N'PetCare - Hải Phòng', N'56 Lạch Tray, Quận Ngô Quyền, Hải Phòng', '0225123456', 'active', '08:00', '21:00'),
    ('B05', N'PetCare - Cần Thơ', N'12 Nguyễn Trãi, Quận Ninh Kiều, Cần Thơ', '0292123456', 'active', '08:00', '21:00'),
    ('B06', N'PetCare Branch - Bình Dương', N'101 Đại Lộ Bình Dương, TP Thủ Dầu Một, Bình Dương', '0274123456', 'active', '08:00', '21:00'),
    ('B07', N'PetCare Branch - Đồng Nai', N'78 Phạm Văn Thuận, TP Biên Hòa, Đồng Nai', '0251123456', 'active', '08:00', '21:00'),
    ('B08', N'PetCare - Khánh Hòa', N'234 Trần Phú, TP Nha Trang, Khánh Hòa', '0258123456', 'active', '08:00', '21:00'),
    ('B09', N'PetCare - Nghệ An', N'67 Lê Lợi, TP Vinh, Nghệ An', '0238123456', 'active', '08:00', '21:00'),
    ('B10', N'PetCare Branch - Thừa Thiên Huế', N'90 Hùng Vương, TP Huế, Thừa Thiên Huế', '0234123456', 'active', '08:00', '21:00');

-- Service (SV)
INSERT INTO Service
    (service_id, service_name, service_description)
VALUES
    ('SV01', N'Khám bệnh', N'Dịch vụ khám sức khỏe thú cưng'),
    ('SV02', N'Tiêm phòng', N'Dịch vụ tiêm vaccine'),
    ('SV03', N'Bán hàng', N'Dịch vụ mua bán phụ kiện');

-- Membership (MS)
INSERT INTO Membership
    (membership_id, membership_type, achieve_threshold_year, retain_threshold_year)
VALUES
    ('MS01', N'Basic', 0, 0),
    ('MS02', N'Friendly', 5000000, 3000000),
    ('MS03', N'VIP', 12000000, 8000000);

-- Species (SP)
INSERT INTO Species
    (species_id, species_name, species_description)
VALUES
    ('SP01', N'Chó', N'Loài chó nhà'),
    ('SP02', N'Mèo', N'Loài mèo nhà'),
    ('SP03', N'Thỏ', N'Thỏ cảnh'),
    ('SP04', N'Chim', N'Vẹt, Yến phụng'),
    ('SP05', N'Chuột', N'Hamster');

-- Disease (D)
INSERT INTO Disease
    (disease_id, disease_name, disease_description)
VALUES
    ('D01', N'Parvovirus', N'Viêm ruột truyền nhiễm'),
    ('D02', N'Care', N'Bệnh sài sốt chó'),
    ('D03', N'Viêm da', N'Nấm, ghẻ'),
    ('D04', N'Giảm bạch cầu', N'Bệnh FPV ở mèo'),
    ('D05', N'Viêm hô hấp', N'Ho cũi chó'),
    ('D06', N'Ký sinh máu', N'Do ve rận'),
    ('D07', N'Viêm tai', N'Nhiễm trùng tai'),
    ('D08', N'Tiêu chảy', N'Rối loạn tiêu hóa'),
    ('D09', N'Dại', N'Rabies'),
    ('D10', N'Sỏi niệu', N'Tắc nghẽn đường tiểu');

-- ExaminationType (ET)
INSERT INTO ExaminationType
    (exam_type_id, exam_type_name, exam_type_code, exam_price)
VALUES
    ('ET01', N'Khám lâm sàng', 'KHAMLS', 150000),
    ('ET02', N'Xét nghiệm máu', 'XNMAU', 350000),
    ('ET03', N'Siêu âm', 'SIEUAM', 250000),
    ('ET04', N'X-Quang', 'XQUANG', 300000),
    ('ET05', N'Soi da', 'SOIDA', 100000),
    ('ET06', N'Test Parvo', 'TESTPC', 200000),
    ('ET07', N'Test FPV', 'TESTFPV', 200000),
    ('ET08', N'Lấy cao răng', 'CAORANG', 500000),
    ('ET09', N'Triệt sản Đực', 'TRIETSAN_D', 800000),
    ('ET10', N'Triệt sản Cái', 'TRIETSAN_C', 1200000);

-- VaccinePackage (VP)
INSERT INTO VaccinePackage
    (vaccine_package_id, vaccine_package_name, vaccine_package_discount)
VALUES
    ('VP01', N'Gói chó con', 0.05),
    ('VP02', N'Gói mèo con', 0.05),
    ('VP03', N'Gói dại', 0.10);

-- Branch Service (Mapping)
INSERT INTO BranchService
    (branch_id, service_id)
SELECT branch_id, service_id
FROM Branch CROSS JOIN Service;

------------------------------------------------------------
-- 2. TÀI KHOẢN & NHÂN VIÊN
------------------------------------------------------------
-- Bật Identity Insert cho Account
SET IDENTITY_INSERT Account ON;

INSERT INTO Account
    (account_id, email, citizen_id_card, gender, date_of_birth, password, role_id)
VALUES
    (1, 'nttien232@clc.fitus.edu.vn', '080205012120', N'Nam', '2000-10-20', '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 'R01'),
    (2, 'ntqdat23@clc.fitus.edu.vn', '080205012121', N'Nam', '2000-01-01', '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 'R01'),
    (3, 'tmhuy23@clc.fitus.edu.vn', '080205012122', N'Nam', '2000-07-14', '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 'R01'),
    (4, 'lpcuong23@clc.fitus.edu.vn', '080205012123', N'Nam', '2000-01-01', '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 'R01'),
    (5, 'ntlan@petcarex.vn', '080205012124', N'Nữ', '2000-03-12', '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 'R04'),
    (6, 'lvminh@petcarex.vn', '080205012125', N'Nam', '1999-08-20', '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 'R03'),
    (7, 'phanh@petcarex.vn', '080205012126', N'Nam', '2000-01-01', '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 'R05'),
    (8, 'tttrang@petcarex.vn', '080205012127', N'Nữ', '2001-11-01', '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 'R03'),
    (9, 'dqhuy@petcarex.vn', '080205012128', N'Nam', '2000-01-01', '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 'R02'),
    (10, 'vmtuan@petcarex.vn', '079200000010', N'Nam', '1995-05-15', '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 'R03'),
    (11, 'thhoai@petcarex.vn', '079200000011', N'Nữ', '1998-08-20', '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 'R04'),
    (12, 'pdhung@petcarex.vn', '079200000012', N'Nam', '1992-12-10', '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 'R03'),
    (13, 'kglinh@petcarex.vn', '079200000013', N'Nữ', '2000-02-28', '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 'R05'),
    (14, 'nxthanh@petcarex.vn', '079200000014', N'Nam', '1996-06-15', '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 'R02'),
    (15, 'ntngoc@petcarex.vn', '079200000015', N'Nữ', '1997-09-09', '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 'R04'),
    (16, 'lvduong@petcarex.vn', '079200000016', N'Nam', '1994-11-11', '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 'R03'),
    (17, 'dtmai@petcarex.vn', '079200000017', N'Nữ', '1999-01-25', '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 'R05'),
    (18, 'pdkhoa@petcarex.vn', '079200000018', N'Nam', '1993-04-30', '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 'R03'),
    (19, 'nthnhu@petcarex.vn', '079200000019', N'Nữ', '2001-07-14', '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 'R04'),
    (20, 'dhnam@petcarex.vn', '079200000020', N'Nam', '1990-10-10', '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 'R03'),
    (21, 'nthien@petcarex.vn', '079200000021', N'Nữ', '1995-03-08', '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 'R02'),
    (22, 'lmquang@petcarex.vn', '079200000022', N'Nam', '1998-12-24', '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 'R05'),
    (23, 'ttvy@petcarex.vn', '079200000023', N'Nữ', '2002-05-05', '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 'R04');

SET IDENTITY_INSERT Account OFF;

-- Bật Identity Insert cho Staff
SET IDENTITY_INSERT Staff ON;

INSERT INTO Staff
    (staff_id, full_name, start_date, salary, years_of_experience, phone_number, manage_id, account_id)
VALUES
    (1, N'Nguyễn Thanh Tiến', '2020-01-01', 20000000, 3, '0933125577', NULL, 1),
    (2, N'Nguyễn Thị Lan', '2021-03-15', 18000000, 2, '0903123456', 1, 5),
    (3, N'Lê Văn Minh', '2019-08-20', 22000000, 4, '0912345678', 1, 6),
    (4, N'Phạm Hoàng Anh', '2022-05-10', 15000000, 1, '0938123456', 1, 7),
    (5, N'Trần Thu Trang', '2018-11-01', 25000000, 5, '0978123456', NULL, 8),
    (6, N'Đỗ Quang Huy', '2023-02-01', 16000000, 1, '0967123456', 1, 9),
    (7, N'Vũ Minh Tuấn', '2021-06-01', 18000000, 4, '0909111222', 1, 10),
    (8, N'Trịnh Thu Hoài', '2022-01-15', 15000000, 2, '0909111223', 1, 11),
    (9, N'Phạm Đình Hưng', '2020-03-10', 20000000, 6, '0909111224', 1, 12),
    (10, N'Kiều Gia Linh', '2023-05-01', 12000000, 1, '0909111225', 1, 13),
    (11, N'Nguyễn Xuân Thành', '2021-09-01', 17000000, 3, '0909111226', 1, 14),
    (12, N'Ngô Thanh Ngọc', '2022-11-20', 16000000, 2, '0909111227', 1, 15),
    (13, N'Lê Văn Dương', '2019-02-14', 21000000, 5, '0909111228', 1, 16),
    (14, N'Đặng Tuyết Mai', '2023-01-01', 13000000, 1, '0909111229', 1, 17),
    (15, N'Phan Đăng Khoa', '2020-08-08', 19000000, 4, '0909111230', 1, 18),
    (16, N'Nguyễn Thị Hồng Nhung', '2022-04-30', 15500000, 2, '0909111231', 1, 19),
    (17, N'Đỗ Hải Nam', '2018-05-05', 24000000, 7, '0909111232', 1, 20),
    (18, N'Nguyễn Thu Hiền', '2021-12-12', 18000000, 3, '0909111233', 1, 21),
    (19, N'Lý Minh Quang', '2022-07-07', 16500000, 2, '0909111234', 1, 22),
    (20, N'Trần Thảo Vy', '2024-01-01', 10000000, 0, '0909111235', 1, 23),

    -- THÊM STAFF CHO 3 ACCOUNT ADMIN CÒN LẠI (account_id 2,3,4)
    (21, N'Nguyễn TQ Đạt', '2020-01-01', 20000000, 3, '0933125581', NULL, 2),
    (22, N'Trần Minh Huy', '2020-01-01', 20000000, 3, '0933125582', NULL, 3),
    (23, N'Lê Phú Cường',  '2020-01-01', 20000000, 3, '0933125583', NULL, 4);

SET IDENTITY_INSERT Staff OFF;


-- Veterinarian (Bác sĩ)
INSERT INTO Veterinarian
    (vet_id, degree, specialty)
VALUES
    (1, N'Đại học Nông Lâm', N'Nội khoa'),
    (3, N'Đại học Nông Lâm', N'Phẫu thuật'),
    (5, N'Học viện Nông nghiệp', N'Da liễu'),
    (7, N'Đại học Cần Thơ', N'Chẩn đoán hình ảnh'),
    (9, N'Đại học Nông Lâm', N'Nha khoa'),
    (13, N'Đại học Nông Lâm', N'Cấp cứu'),
    (15, N'Đại học Huế', N'Thú y cộng đồng'),
    (17, N'ĐH Thú y Hà Nội', N'Chỉnh hình');

------------------------------------------------------------
-- 3. VACCINE & PRODUCT
------------------------------------------------------------
SET IDENTITY_INSERT Vaccine ON;

INSERT INTO Vaccine
    (vaccine_id, vaccine_name, origin, entry_date, expiry_date, unit_price, vaccine_dosage)
VALUES
    (1,  N'Vanguard 5',        N'Mỹ',       '2024-01-01', '2027-01-01', 150000, N'1 ml'),
    (2,  N'Rabisin (Dại)',     N'Pháp',     '2024-02-01', '2027-02-01',  80000, N'1 ml'),
    (3,  N'Felocell 4 (Mèo)',  N'Mỹ',       '2024-03-01', '2027-03-01', 180000, N'1 ml'),
    (4,  N'Recombitek C4',     N'Pháp',     '2024-01-15', '2027-01-15', 200000, N'1 ml'),
    (5,  N'Tricat Trio',       N'Hà Lan',   '2024-04-01', '2027-04-01', 160000, N'1 ml'),
    (6,  N'Bio-Rabies',        N'Việt Nam', '2024-01-01', '2027-06-01',  50000, N'1 ml'),
    (7,  N'Eurican',           N'Pháp',     '2024-05-01', '2027-05-01', 250000, N'1 ml'),
    (8,  N'Leucorifelin',      N'Pháp',     '2024-02-20', '2027-02-20', 190000, N'1 ml'),
    (9,  N'Nobivac DHPPi',     N'Hà Lan',   '2024-03-10', '2027-03-10', 170000, N'1 ml'),
    (10, N'Bronchi-Shield',    N'Mỹ',       '2024-01-05', '2027-01-05', 120000, N'0.5 ml');

SET IDENTITY_INSERT Vaccine OFF;


-- Vaccine Package Items (VP)
INSERT INTO VaccinePackageItem
    (vaccine_id, vaccine_package_id)
VALUES
    (1, 'VP01'),
    (2, 'VP01'),
    -- Gói chó con
    (3, 'VP02'),
    (2, 'VP02'),
    -- Gói mèo con
    (2, 'VP03');
-- Gói dại

-- Vaccine Branch (Kho) (Bxx)
INSERT INTO VaccineBranch
    (vaccine_id, branch_id, stock)
VALUES
    (1, 'B01', 100),
    (2, 'B01', 200),
    (3, 'B01', 50),
    (1, 'B02', 80),
    (2, 'B02', 150),
    (3, 'B02', 60),
    (5, 'B03', 40),
    (9, 'B03', 30);

-- Product
SET IDENTITY_INSERT Product ON;

INSERT INTO Product
    (product_id, product_name, product_price, product_type)
VALUES
    (100, N'Royal Canin Mini Puppy', 180000, 'food'),
    (101, N'Whiskas Ocean Fish', 120000, 'food'),
    (102, N'Me-O Adult Seafood', 90000, 'food'),
    (103, N'Pedigree Beef & Veg', 110000, 'food'),
    (104, N'SmartHeart Adult', 85000, 'food'),
    (105, N'Royal Canin Kitten', 190000, 'food'),
    (106, N'Pate Gan Ngỗng', 35000, 'food'),
    (107, N'Xương gặm sạch răng', 50000, 'food'),
    (200, N'NexGard Spectra', 350000, 'medicine'),
    (201, N'Bravecto', 450000, 'medicine'),
    (202, N'Broadline (Mèo)', 280000, 'medicine'),
    (203, N'Frontline Plus', 180000, 'medicine'),
    (204, N'Thuốc tẩy giun Sanpet', 15000, 'medicine'),
    (205, N'Bio-Gentamycin', 25000, 'medicine'),
    (300, N'Vòng cổ chuông', 30000, 'accessory'),
    (301, N'Dây dắt 2m', 60000, 'accessory'),
    (302, N'Chuồng sơn tĩnh điện', 450000, 'accessory'),
    (303, N'Bát ăn đôi', 40000, 'accessory'),
    (304, N'Cát vệ sinh Mèo', 80000, 'accessory'),
    (305, N'Sữa tắm SOS', 110000, 'accessory');

SET IDENTITY_INSERT Product OFF;

-- Product Details
INSERT INTO Food
    (product_id, min_age, max_age, species, breed, weight, entry_date, expiry_date)
VALUES
    (100, 2, 10, N'Chó', N'Small', 1.5, '2024-01-01', '2025-06-01'),
    (101, 12, 120, N'Mèo', N'All', 1.2, '2024-01-01', '2025-06-01'),
    (102, 12, 120, N'Mèo', N'All', 1.2, '2024-01-01', '2025-06-01'),
    (103, 12, 120, N'Chó', N'All', 1.5, '2024-02-01', '2025-07-01'),
    (104, 12, 120, N'Chó', N'All', 1.5, '2024-02-01', '2025-07-01'),
    (105, 2, 12, N'Mèo', N'All', 2, '2024-03-01', '2025-08-01'),
    (106, 0, 120, N'Chó/Mèo', N'All', 0.085, '2024-05-01', '2026-05-01'),
    (107, 3, 120, N'Chó', N'All', 0.1, '2024-05-01', '2026-05-01');

INSERT INTO Medicine
    (product_id, min_age, max_age, species, breed, origin, entry_date, expiry_date)
VALUES
    (200, 2, 120, N'Chó', N'All', N'Pháp', '2024-01-01', '2026-01-01'),
    (201, 6, 120, N'Chó', N'All', N'Mỹ', '2024-01-01', '2026-01-01'),
    (202, 2, 120, N'Mèo', N'All', N'Pháp', '2024-01-01', '2026-01-01'),
    (203, 2, 120, N'Chó', N'All', N'Pháp', '2024-01-01', '2026-01-01'),
    (204, 1, 120, N'Chó/Mèo', N'All', N'Việt Nam', '2024-01-01', '2026-01-01'),
    (205, 0, 120, N'Chó/Mèo', N'All', N'Việt Nam', '2024-01-01', '2026-01-01');

INSERT INTO Accessory
    (product_id, material, color, size)
VALUES
    (300, N'Vải', N'Đỏ', 'S'),
    (301, N'Dù', N'Xanh', '2m'),
    (302, N'Sắt', N'Đen', 'L'),
    (303, N'Nhựa', N'Hồng', 'M'),
    (304, N'Đất sét', N'Nâu', '8L'),
    (305, N'Dung dịch', N'Xanh', '500ml');

INSERT INTO ProductBranch (product_id, branch_id, stock)
SELECT product_id, 'B01', 100
FROM Product;
GO

------------------------------------------------------------
-- 4. KHÁCH HÀNG & PET
------------------------------------------------------------
SET IDENTITY_INSERT Account ON;
INSERT INTO Account
    (account_id, email, citizen_id_card, gender, date_of_birth, password, role_id)
VALUES
    (30, 'khachhang1@gmail.com', '012345678001', N'Nam', '1990-01-01', '$2b$10$HASH', 'R06'),
    (31, 'khachhang2@gmail.com', '012345678002', N'Nữ', '1995-02-02', '$2b$10$HASH', 'R06'),
    (32, 'hoangvanlong@gmail.com', '012345678003', N'Nam', '1988-03-03', '$2b$10$HASH', 'R06'),
    (33, 'thuha@gmail.com', '012345678004', N'Nữ', '1992-04-04', '$2b$10$HASH', 'R06'),
    (34, 'minhquoc@gmail.com', '012345678005', N'Nam', '2000-05-05', '$2b$10$HASH', 'R06'),
    (35, 'bichphuong@gmail.com', '012345678006', N'Nữ', '1998-06-06', '$2b$10$HASH', 'R06'),
    (36, 'thanhcong@gmail.com', '012345678007', N'Nam', '1985-07-07', '$2b$10$HASH', 'R06'),
    (37, 'myduyen@gmail.com', '012345678008', N'Nữ', '1999-08-08', '$2b$10$HASH', 'R06'),
    (38, 'ducmanh@gmail.com', '012345678009', N'Nam', '1993-09-09', '$2b$10$HASH', 'R06'),
    (39, 'kimngan@gmail.com', '012345678010', N'Nữ', '1996-10-10', '$2b$10$HASH', 'R06'),
    (40, 'vando@gmail.com', '012345678011', N'Nam', '1991-11-11', '$2b$10$HASH', 'R06'),
    (41, 'thuytien@gmail.com', '012345678012', N'Nữ', '2001-12-12', '$2b$10$HASH', 'R06'),
    (42, 'huuthao@gmail.com', '012345678013', N'Nam', '1997-01-13', '$2b$10$HASH', 'R06'),
    (43, 'baochau@gmail.com', '012345678014', N'Nữ', '2003-02-14', '$2b$10$HASH', 'R06'),
    (44, 'quocbao@gmail.com', '012345678015', N'Nam', '1989-03-15', '$2b$10$HASH', 'R06');
SET IDENTITY_INSERT Account OFF;

SET IDENTITY_INSERT Customer ON;

INSERT INTO Customer
    (customer_id, full_name, phone_number, account_id)
VALUES
    (1, N'Lê Văn A', '0988111001', 30),
    (2, N'Nguyễn Thị B', '0988111002', 31),
    (3, N'Hoàng Văn Long', '0988111003', 32),
    (4, N'Phạm Thu Hà', '0988111004', 33),
    (5, N'Trần Minh Quốc', '0988111005', 34),
    (6, N'Đặng Bích Phương', '0988111006', 35),
    (7, N'Vũ Thành Công', '0988111007', 36),
    (8, N'Lý Mỹ Duyên', '0988111008', 37),
    (9, N'Bùi Đức Mạnh', '0988111009', 38),
    (10, N'Hồ Kim Ngân', '0988111010', 39),
    (11, N'Đỗ Văn Đô', '0988111011', 40),
    (12, N'Cao Thủy Tiên', '0988111012', 41),
    (13, N'Ngô Hữu Thảo', '0988111013', 42),
    (14, N'Dương Bảo Châu', '0988111014', 43),
    (15, N'Phan Quốc Bảo', '0988111015', 44),
    (16, N'Khách Vãng Lai 1', '0900000001', NULL),
    (17, N'Khách Vãng Lai 2', '0900000002', NULL),
    (18, N'Khách Vãng Lai 3', '0900000003', NULL),
    (19, N'Khách Vãng Lai 4', '0900000004', NULL),
    (20, N'Khách Vãng Lai 5', '0900000005', NULL);

SET IDENTITY_INSERT Customer OFF;

-- Customer Account (Loyalty)
INSERT INTO CustomerAccount
    (account_id, loyalty)
VALUES
    (30, 100),
    (31, 50),
    (32, 200),
    (33, 10),
    (34, 0),
    (35, 120),
    (36, 500),
    (37, 30),
    (38, 0),
    (39, 80),
    (40, 150),
    (41, 60),
    (42, 90),
    (43, 0),
    (44, 300);

-- Pet (SP)
SET IDENTITY_INSERT Pet ON;
INSERT INTO Pet
    (pet_id, pet_name, species_id, breed, date_of_birth, gender, health_condition, customer_id)
VALUES
    (1, N'Miu', 'SP02', N'Mèo Anh Lông Ngắn', '2023-01-01', N'Cái', N'Tốt', 1),
    (2, N'Lu', 'SP01', N'Chó Poodle', '2022-05-10', N'Đực', N'Bình thường', 1),
    (3, N'Kiki', 'SP01', N'Chó Corgi', '2021-11-20', N'Đực', N'Tốt', 2),
    (4, N'Bông', 'SP03', N'Thỏ Trắng', '2023-06-01', N'Cái', N'Tốt', 3),
    (5, N'Mực', 'SP01', N'Chó Phú Quốc', '2020-08-15', N'Đực', N'Tốt', 4),
    (6, N'Vàng', 'SP02', N'Mèo Ta', '2022-02-02', N'Đực', N'Tốt', 5),
    (7, N'Xám', 'SP02', N'Mèo Nga', '2021-09-09', N'Cái', N'Bình thường', 6),
    (8, N'Jerry', 'SP05', N'Hamster Bear', '2023-08-01', N'Đực', N'Tốt', 7),
    (9, N'Bella', 'SP01', N'Golden', '2019-12-12', N'Cái', N'Xấu', 8),
    (10, N'Lucky', 'SP01', N'Husky', '2022-03-30', N'Đực', N'Tốt', 9),
    (11, N'Daisy', 'SP02', N'Mèo Ba Tư', '2021-07-07', N'Cái', N'Tốt', 10),
    (12, N'Nimo', 'SP01', N'Chó Pug', '2023-04-14', N'Đực', N'Tốt', 11),
    (13, N'Sunny', 'SP04', N'Vẹt Cockatiel', '2022-09-01', N'Cái', N'Bình thường', 12),
    (14, N'Mimi', 'SP02', N'Mèo Xiêm', '2020-10-20', N'Cái', N'Tốt', 13),
    (15, N'Rocky', 'SP01', N'Chó Becgie', '2018-05-05', N'Đực', N'Tốt', 14),
    (16, N'Coco', 'SP01', N'Chó Chihuahua', '2023-02-28', N'Cái', N'Tốt', 15),
    (17, N'Luna', 'SP02', N'Mèo Munchkin', '2022-11-11', N'Cái', N'Tốt', 16),
    (18, N'Sóc', 'SP01', N'Chó Phốc Sóc', '2021-04-01', N'Đực', N'Bình thường', 17),
    (19, N'Đen', 'SP02', N'Mèo Mướp', '2020-01-01', N'Đực', N'Tốt', 18),
    (20, N'Béo', 'SP01', N'Chó Bull Pháp', '2022-06-15', N'Đực', N'Nghiêm trọng', 19);
SET IDENTITY_INSERT Pet OFF;

------------------------------------------------------------
-- 5. NGHIỆP VỤ: BOOKING & INVOICE
------------------------------------------------------------
SET IDENTITY_INSERT Booking ON;
INSERT INTO Booking
    (booking_id, booking_date, booking_time, booking_status, booking_type, pet_id, branch_id)
VALUES
    (1, '2024-06-01', '09:00:00', 'confirmed', 'exam', 1, 'B01'),
    (2, '2024-06-01', '10:00:00', 'confirmed', 'inoculation', 2, 'B01'),
    (3, '2024-06-02', '09:30:00', 'confirmed', 'exam', 3, 'B02'),
    (4, '2024-06-02', '14:00:00', 'cancelled', 'exam', 4, 'B01'),
    (5, '2024-06-03', '08:00:00', 'confirmed', 'exam', 5, 'B03'),
    (6, '2024-06-03', '15:00:00', 'confirmed', 'inoculation', 1, 'B01'),
    (7, '2024-06-04', '10:00:00', 'pending', 'exam', 6, 'B02'),
    (8, '2024-06-05', '11:00:00', 'confirmed', 'exam', 7, 'B01'),
    (9, '2024-06-05', '16:00:00', 'confirmed', 'inoculation', 2, 'B01'),
    (10, '2024-06-06', '09:00:00', 'confirmed', 'exam', 8, 'B04'),
    (11, '2024-06-07', '09:00:00', 'confirmed', 'exam', 9, 'B01'),
    (12, '2024-06-07', '10:00:00', 'confirmed', 'inoculation', 10, 'B02'),
    (13, '2024-06-08', '14:00:00', 'confirmed', 'exam', 11, 'B03'),
    (14, '2024-06-08', '15:30:00', 'pending', 'exam', 12, 'B01'),
    (15, '2024-06-09', '08:30:00', 'confirmed', 'exam', 13, 'B02'),
    (16, '2024-06-09', '09:30:00', 'confirmed', 'inoculation', 14, 'B01'),
    (17, '2024-06-10', '10:00:00', 'confirmed', 'exam', 15, 'B01'),
    (18, '2024-06-11', '11:00:00', 'cancelled', 'exam', 16, 'B02'),
    (19, '2024-06-12', '16:00:00', 'confirmed', 'exam', 17, 'B03'),
    (20, '2024-06-13', '09:00:00', 'confirmed', 'exam', 20, 'B01');
SET IDENTITY_INSERT Booking OFF;

-- Medical Detail (D, ET)  ✅ ĐÃ GỘP exam_type_id vào MedicalExamination
INSERT INTO MedicalExamination
    (booking_id, symptom_description, next_appointment, level, disease_id, staff_id, exam_type_id)
VALUES
    (1,  N'Mèo bỏ ăn, mệt mỏi',       '2024-06-08', N'Bình thường', 'D08', 1,  'ET01'), -- trước có ET01 + ET02
    (3,  N'Chó bị ho khạc',           NULL,         N'Bình thường', 'D05', 7,  'ET01'), -- trước có ET01 + ET04
    (5,  N'Chó đi ngoài ra máu',      '2024-06-05', N'Nghiêm trọng','D01', 3,  'ET01'), -- trước có ET01 + ET06
    (8,  N'Mèo bị nấm da vùng lưng',  '2024-06-15', N'Bình thường', 'D03', 5,  'ET05'),
    (10, N'Hamster bị tiêu chảy',     NULL,         N'Bình thường', 'D08', 1,  'ET01'),
    (11, N'Chó gãi tai nhiều',        NULL,         N'Bình thường', 'D07', 9,  'ET01'), -- trước có ET01 + ET05
    (13, N'Mèo chảy nước mắt',        NULL,         N'Nhẹ',         'D05', 15, 'ET01'),
    (15, N'Vẹt xù lông, ít nói',      NULL,         N'Bình thường', 'D05', 17, 'ET01'),
    (17, N'Chó đi khập khiễng',       '2024-06-20', N'Nặng',        'D10', 13, 'ET01'), -- trước có ET01 + ET04
    (19, N'Mèo nôn khan',             NULL,         N'Bình thường', 'D08', 1,  'ET01'),
    (20, N'Chó khó thở',              '2024-06-14', N'Nguy kịch',   'D02', 3,  'ET01'); -- trước có ET01 + ET03

-- ❌ BỎ hẳn insert MedicalExaminationType (vì đã bỏ bảng trung gian)

-- Inoculation Detail
INSERT INTO Inoculation
    (booking_id, staff_id)
VALUES
    (2, 2),
    (6, 4),
    (9, 6),
    (12, 8),
    (16, 2);

INSERT INTO VaccineInoculation
    (booking_id, vaccine_id)
VALUES
    (2, 1),
    (6, 3),
    (9, 2),
    (12, 1),
    (16, 3);

-- Invoice (Bxx)
SET IDENTITY_INSERT Invoice ON;
INSERT INTO Invoice
    (invoice_id, created_at, payment_method, invoice_status, total_price, invoice_type, customer_id, staff_id, branch_id)
VALUES
    (1, '2024-06-01 10:00:00', 'cash', 'paid', 680000, 'exam', 1, 2, 'B01'),
    (2, '2024-06-01 10:30:00', 'card', 'paid', 150000, 'inoculation', 1, 2, 'B01'),
    (3, '2024-06-01 11:00:00', 'cash', 'paid', 180000, 'product', 2, 2, 'B01'),
    (4, '2024-06-02 10:30:00', 'cash', 'paid', 450000, 'exam', 2, 8, 'B02'),
    (5, '2024-06-03 09:00:00', 'cash', 'paid', 350000, 'exam', 4, 10, 'B03'),
    (6, '2024-06-05 17:00:00', 'card', 'paid', 80000, 'inoculation', 1, 2, 'B01'),
    (7, '2024-06-10 12:00:00', 'cash', 'paid', 550000, 'product', 5, 2, 'B01');
SET IDENTITY_INSERT Invoice OFF;

-- Invoice Detail
INSERT INTO ProductInvoiceDetail
    (invoice_id, no, product_id, quantity)
VALUES
    (1, 1, 200, 1),
    (3, 1, 100, 1),
    (7, 1, 302, 1),
    (7, 2, 303, 1);

-- ✅ Exam invoice detail: mỗi invoice khám chỉ 1 dịch vụ (phù hợp N-1)
INSERT INTO MedicalExaminationInvoiceDetail
    (invoice_id, no, exam_type_id)
VALUES
    (1, 1, 'ET01'),
    (4, 1, 'ET01'),
    (5, 1, 'ET01');

INSERT INTO InoculationSingleDetail
    (invoice_id, no, vaccine_id)
VALUES
    (2, 1, 1),
    (6, 1, 2);

INSERT INTO TransferHistory
    (staff_id, branch_id, start_date, end_date)
VALUES
    -- Chi nhánh Hà Nội (B01)
    (1, 'B01', '2020-01-01', NULL),
    -- Nguyễn Thanh Tiến
    (2, 'B01', '2021-03-15', NULL),
    -- Nguyễn Thị Lan
    (7, 'B01', '2021-06-01', NULL),
    -- Vũ Minh Tuấn
    (9, 'B01', '2020-03-10', NULL),
    -- Phạm Đình Hưng
    (14, 'B01', '2023-01-01', NULL),
    (16, 'B01', '2022-04-30', NULL),
    (20, 'B01', '2024-01-01', NULL),

    -- Chi nhánh TP.HCM (B02)
    (3, 'B02', '2019-08-20', NULL),
    -- Lê Văn Minh
    (4, 'B02', '2022-05-10', NULL),
    (12, 'B02', '2022-11-20', NULL),
    (15, 'B02', '2020-08-08', NULL),
    (18, 'B02', '2021-12-12', NULL),

    -- Chi nhánh Đà Nẵng (B03)
    (5, 'B03', '2018-11-01', NULL),
    -- Trần Thu Trang
    (6, 'B03', '2023-02-01', NULL),
    (13, 'B03', '2019-02-14', NULL),
    (19, 'B03', '2022-07-07', NULL),

    -- Các chi nhánh khác (Rải rác)
    (8, 'B04', '2022-01-15', NULL),
    -- Hải Phòng
    (10, 'B05', '2023-05-01', NULL),
    -- Cần Thơ
    (11, 'B06', '2021-09-01', NULL),
    -- Bình Dương
    (17, 'B07', '2018-05-05', NULL);
-- Đồng Nai

INSERT INTO TransferHistory
    (staff_id, branch_id, start_date, end_date)
VALUES
    (1, 'B02', '2019-01-01', '2019-12-31'),
    -- Ông Tiến từng làm ở B02 trước khi về B01
    (3, 'B03', '2018-01-01', '2019-08-19');
-- Ông Minh từng làm ở B03

SET IDENTITY_INSERT Invoice ON;

INSERT INTO Invoice
    (invoice_id, created_at, payment_method, invoice_status, total_price, invoice_type, customer_id, staff_id, branch_id)
VALUES
    -- Hóa đơn 8: Mua Gói chó con (VP01) - Khách 1 (Lê Văn A)
    (8, '2024-06-12 09:00:00', 'card', 'paid', 1500000, 'inoculation', 1, 2, 'B01'),
    -- Hóa đơn 9: Mua Gói mèo con (VP02) - Khách 2 (Nguyễn Thị B)
    (9, '2024-06-12 10:00:00', 'cash', 'paid', 1200000, 'inoculation', 2, 2, 'B01');

SET IDENTITY_INSERT Invoice OFF;

INSERT INTO InoculationPackageDetail
    (invoice_id, no, vaccine_package_id)
VALUES
    (8, 1, 'VP01'),
    -- Trong hóa đơn 8, dòng 1 là gói VP01
    (9, 1, 'VP02');
-- Trong hóa đơn 9, dòng 1 là gói VP02

INSERT INTO InoculationPackageShot
    (invoice_id, no, vaccine_package_id, vaccine_id, pet_id)
VALUES
    -- Hóa đơn 8 (Gói chó con VP01 gồm Vaccine 1 & 2), Tiêm cho Pet 2 (Lu - Chó)
    (8, 1, 'VP01', 1, 2),
    -- Mũi Vanguard 5
    (8, 1, 'VP01', 2, 2),
    -- Mũi Rabisin

    -- Hóa đơn 9 (Gói mèo con VP02 gồm Vaccine 3 & 2), Tiêm cho Pet 1 (Miu - Mèo)
    (9, 1, 'VP02', 3, 1),
    -- Mũi Felocell
    (9, 1, 'VP02', 2, 1);
-- Mũi Rabisin

INSERT INTO Feedback
    (service_quality, overall_satisfaction, comment, created_at, invoice_id)
VALUES
    (5, 5, N'Dịch vụ rất tốt, bác sĩ tận tình', '2024-06-01 12:00:00', 1),
    -- Feedback cho HĐ 1
    (4, 4, N'Giá hơi cao nhưng chất lượng ok', '2024-06-02 12:00:00', 4),
    -- Feedback cho HĐ 4
    (5, 5, N'Mua gói tiêm rất tiện lợi', '2024-06-12 11:00:00', 8);
-- Feedback cho HĐ 8

INSERT INTO StaffFeedback
    (feedback_id, staff_id, staff_attitude_score)
VALUES
    (1, 2, 5),
    -- Feedback 2 đánh giá Staff 8 (Trịnh Thu Hoài)
    (2, 8, 4),
    -- Feedback 3 đánh giá Staff 2 (Nguyễn Thị Lan - Thu ngân)
    (3, 2, 5);
GO

INSERT INTO MembershipHistory (membership_id, account_id, year) VALUES
    -- Account 30: Basic -> Friendly
    ('MS01', 30, '2022-01-01'),
    ('MS02', 30, '2023-01-01'),

    -- Account 31: Basic -> Friendly
    ('MS01', 31, '2022-01-01'),
    ('MS02', 31, '2023-01-01'),

    -- Account 32: Basic -> Friendly -> VIP
    ('MS01', 32, '2021-01-01'),
    ('MS02', 32, '2022-01-01'),
    ('MS03', 32, '2023-01-01'),

    -- Account 33: Basic -> Friendly -> VIP
    ('MS01', 33, '2021-01-01'),
    ('MS02', 33, '2022-01-01'),
    ('MS03', 33, '2023-01-01'),

    -- Account 34: Basic -> Friendly
    ('MS01', 34, '2022-01-01'),
    ('MS02', 34, '2023-01-01'),

    -- Account 35: Basic -> Friendly -> VIP
    ('MS01', 35, '2020-01-01'),
    ('MS02', 35, '2021-01-01'),
    ('MS03', 35, '2022-01-01'),

    -- Account 36: Friendly -> VIP
    ('MS02', 36, '2022-01-01'),
    ('MS03', 36, '2023-01-01'),

    -- Account 37: Basic -> Friendly
    ('MS01', 37, '2021-01-01'),
    ('MS02', 37, '2022-01-01'),

    -- Account 38: Basic -> Friendly -> VIP
    ('MS01', 38, '2020-01-01'),
    ('MS02', 38, '2021-01-01'),
    ('MS03', 38, '2022-01-01'),

    -- Account 39: Friendly (giữ hạng ổn định)
    ('MS02', 39, '2022-01-01'),
    ('MS02', 39, '2023-01-01'),

    -- Account 40: Basic -> Friendly
    ('MS01', 40, '2021-01-01'),
    ('MS02', 40, '2022-01-01'),

    -- Account 41: Basic -> Friendly -> VIP
    ('MS01', 41, '2020-01-01'),
    ('MS02', 41, '2021-01-01'),
    ('MS03', 41, '2022-01-01'),

    -- Account 42: Friendly -> VIP
    ('MS02', 42, '2021-01-01'),
    ('MS03', 42, '2022-01-01'),

    -- Account 43: Basic -> Friendly
    ('MS01', 43, '2021-01-01'),
    ('MS02', 43, '2022-01-01'),

    -- Account 44: Basic -> Friendly -> VIP
    ('MS01', 44, '2020-01-01'),
    ('MS02', 44, '2021-01-01'),
    ('MS03', 44, '2022-01-01');
