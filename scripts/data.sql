USE PetCareX;
GO

INSERT INTO Role (role_id, role_name, role_code, description) VALUES
(1, N'Quản trị hệ thống', 'ADMIN', N'Quản trị viên cao cấp'),
(2, N'Nhân viên',          'STAFF', N'Nhân viên chi nhánh (Bác sĩ, Thu ngân)'),
(3, N'Khách hàng',         'CUSTOMER', N'Khách hàng sử dụng dịch vụ');

INSERT INTO Branch (branch_id, branch_name, address, phone_number, branch_status, open_time, close_time) VALUES
(1, N'PetCare - Hà Nội', N'123 Hoàng Quốc Việt, Quận Cầu Giấy, Hà Nội', '0241234567', 'active', '08:00', '21:00'),
(2, N'PetCare - TP Hồ Chí Minh', N'45 Nguyễn Thị Minh Khai, Quận 1, TP Hồ Chí Minh', '0281234567', 'active', '08:00', '21:00'),
(3, N'PetCare Branch - Đà Nẵng', N'89 Phan Châu Trinh, Quận Hải Châu, Đà Nẵng', '0236123456', 'active', '08:00', '21:00'),
(4, N'PetCare - Hải Phòng', N'56 Lạch Tray, Quận Ngô Quyền, Hải Phòng', '0225123456', 'active', '08:00', '21:00'),
(5, N'PetCare - Cần Thơ', N'12 Nguyễn Trãi, Quận Ninh Kiều, Cần Thơ', '0292123456', 'active', '08:00', '21:00'),
(6, N'PetCare Branch - Bình Dương', N'101 Đại Lộ Bình Dương, TP Thủ Dầu Một, Bình Dương', '0274123456', 'active', '08:00', '21:00'),
(7, N'PetCare Branch - Đồng Nai', N'78 Phạm Văn Thuận, TP Biên Hòa, Đồng Nai', '0251123456', 'active', '08:00', '21:00'),
(8, N'PetCare - Khánh Hòa', N'234 Trần Phú, TP Nha Trang, Khánh Hòa', '0258123456', 'active', '08:00', '21:00'),
(9, N'PetCare - Nghệ An', N'67 Lê Lợi, TP Vinh, Nghệ An', '0238123456', 'active', '08:00', '21:00'),
(10, N'PetCare Branch - Thừa Thiên Huế', N'90 Hùng Vương, TP Huế, Thừa Thiên Huế', '0234123456', 'active', '08:00', '21:00');

INSERT INTO Account (account_id, email, citizen_id_card, gender, date_of_birth, password, role_id) VALUES
(1, 'nttien232@clc.fitus.edu.vn', '080205012120', N'Nam', '2005-10-20', '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 1),
(2, 'ntqdat23@clc.fitus.edu.vn',  '080205012121', N'Nam', NULL,         '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 1),
(3, 'tmhuy23@clc.fitus.edu.vn',  '080205012122', N'Nam', NULL,         '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 1),
(4, 'lpcuong23@clc.fitus.edu.vn', '080205012123', N'Nam', NULL,         '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 1),
(5, 'lannt@petcarex.vn',          '080205012124', N'Nữ',  '2000-03-12', '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 2),
(6, 'minhlv@petcarex.vn',         '080205012125', N'Nam', '1999-08-20', '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 2),
(7, 'anhph@petcarex.vn',          '080205012126', N'Nam', NULL,         '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 2),
(8, 'trangtt@petcarex.vn',        '080205012127', N'Nữ',  '2001-11-01', '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 2),
(9, 'huydq@petcarex.vn',          '080205012128', N'Nam', NULL,         '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 2);

INSERT INTO Staff (staff_id, full_name, start_date, salary, years_of_experience, phone_number, manage_id, account_id) VALUES
(1, N'Nguyễn Thanh Tiến', '2020-01-01', 20000000, 3, '0933125577', NULL, 1),
(2, N'Nguyễn Thị Lan',    '2021-03-15', 18000000, 2, '0903123456', 1,    5),
(3, N'Lê Văn Minh',       '2019-08-20', 22000000, 4, '0912345678', 1,    6),
(4, N'Phạm Hoàng Anh',    '2022-05-10', 15000000, 1, '0938123456', 1,    7),
(5, N'Trần Thu Trang',    '2018-11-01', 25000000, 5, '0978123456', NULL, 8),
(6, N'Đỗ Quang Huy',      '2023-02-01', 16000000, 1, '0967123456', 1,    9);

INSERT INTO Service (service_id, service_name, service_description) VALUES
(1, N'Khám bệnh', N'Dịch vụ khám sức khỏe thú cưng'),
(2, N'Tiêm phòng', N'Dịch vụ tiêm vaccine'),
(3, N'Bán hàng', N'Dịch vụ mua bán phụ kiện');

INSERT INTO BranchService(branch_id, service_id) values
(1, 1),
(1, 2),
(1, 3),
(2, 1),
(2, 2),
(2, 3),
(3, 1),
(3, 2),
(3, 3),
(4, 1),
(4, 2),
(4, 3),
(5, 1),
(5, 2),
(5, 3),
(6, 1),
(6, 2),
(6, 3),
(7, 1),
(7, 2),
(7, 3),
(8, 1),
(8, 2),
(8, 3),
(9, 1),
(9, 2),
(9, 3),
(10, 1),
(10, 2),
(10, 3);

INSERT INTO Membership(membership_id, membership_type, achieve_threshold_year, retain_threshold_year) values
(1, N'Basic', 0, 0),
(2, N'Friendly', 5000000, 3000000),
(3, N'VIP', 12000000, 8000000);
