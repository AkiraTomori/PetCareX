import random
import string
import datetime
from collections import defaultdict


# ===================== CONFIG: NUMBER OF ROWS PER TABLE =====================
# Dimension giữ vừa phải, Fact chính (Booking / Invoice / Tiêm) ~ 70k để minh hoạ hiệu năng

NUM_ROLE_EXTRA = 0
NUM_ACCOUNT = 4500              # >= NUM_STAFF + NUM_CUSTOMER (150 + 4000 = 4150)

NUM_MEMBERSHIP_EXTRA = 0
NUM_SPECIES_EXTRA = 0
NUM_SERVICE_EXTRA = 0
NUM_BRANCH_EXTRA = 0
NUM_DISEASE_EXTRA = 0
NUM_EXAMTYPE_EXTRA = 0

# Vaccine / gói / sản phẩm
NUM_VACCINE = 100               # 100 loại vaccine
NUM_VACCINE_PACKAGE = 30        # 30 gói vaccine
NUM_PRODUCT = 100               # ~100 sản phẩm (food/medicine/accessory)

# Khách hàng & hội viên
NUM_CUSTOMER = 4000             # ~400 khách/chi nhánh (10 chi nhánh)
NUM_CUSTOMER_ACCOUNT_EXTRA = 0
NUM_MEMBERSHIP_HISTORY = 8000   # ~2 bản ghi/khách (các năm khác nhau)

# Nhân sự
NUM_STAFF = 150                 # ~15 nhân viên/chi nhánh
NUM_VETERINARIAN = 90           # ~60% là bác sĩ (script sẽ min với số staff)

# Chi tiết sản phẩm
NUM_FOOD = 200
NUM_MEDICINE = 300
NUM_ACCESSORY = 100

# Dịch vụ tại chi nhánh
NUM_BRANCH_SERVICE = 30         # gần như mỗi chi nhánh có đủ 3 dịch vụ

# Liên kết vaccine - gói / chi nhánh
NUM_VACCINE_PACKAGE_ITEM = 12   # tổng số mũi trong gói
NUM_VACCINE_BRANCH = 500        # nhiều vaccine được phân bổ cho nhiều chi nhánh
NUM_PRODUCT_BRANCH = 800        # tồn kho sản phẩm cho mỗi chi nhánh

# Điều động nhân sự
NUM_TRANSFER_HISTORY = 150      # lịch sử điều động ở mức vừa phải

# Thú cưng & đặt lịch
NUM_PET = 7000                  # ~1.75 thú/khách
NUM_BOOKING = 70000             # BẢNG LỚN 1 (đặt lịch rất nhiều: khám, tiêm, mua hàng online)

# Khám & tiêm
NUM_MEDICAL_EXAMINATION = 30000         # ~1/3 booking là khám
NUM_INOCULATION = 25000                 # nhiều booking tiêm phòng
NUM_VACCINE_INOCULATION = 15000         # log tiêm lẻ ~ 15k

# Hoá đơn & chi tiết hoá đơn
NUM_INVOICE = 70000                     # BẢNG LỚN 3 (nhiều đơn online + gói tiêm)
NUM_PRODUCT_INVOICE_DETAIL = 40000      # đủ to để test
NUM_MEDICAL_EXAM_INVOICE_DETAIL = 30000
NUM_INOCULATION_SINGLE_DETAIL = 25000
NUM_INOCULATION_PACKAGE_DETAIL = 30000
NUM_INOCULATION_PACKAGE_SHOT = 20000    # BẢNG LỚN 4 (tiêm theo gói ~ 20k)

# Đánh giá dịch vụ
NUM_FEEDBACK = 100                      # ~rất ít feedback
NUM_STAFF_FEEDBACK = 100
NUM_BOOKING_PACKAGE = max(1000, NUM_INOCULATION_PACKAGE_SHOT // 4)  # ví dụ: 20000 shot -> ~5000 booking gói


# ===================== HELPERS =====================

random.seed(42)

def sql_str(s: str) -> str:
    """Escape ' và wrap N'...'. Dùng cho NVARCHAR."""
    s = s.replace("'", "''")
    return f"N'{s}'"

def rand_phone(length: int) -> str:
    return "0" + "".join(random.choices(string.digits, k=length-1))

def rand_vn_name() -> str:
    first = random.choice(["Nguyễn", "Trần", "Lê", "Phạm", "Hoàng", "Phan", "Vũ"])
    last = random.choice(["Anh", "Bình", "Chi", "Dũng", "Giang", "Huy", "Khánh", "Linh", "Minh", "Nam"])
    return f"{first} {last}"

def rand_email(idx: int) -> str:
    domains = ["gmail.com", "yahoo.com", "hotmail.com", "outlook.com"]
    name = "user" + str(idx)
    return f"{name}@{random.choice(domains)}"

def rand_date(start_year=2022, end_year=2025) -> datetime.date:
    start = datetime.date(start_year, 1, 1)
    end = datetime.date(end_year, 12, 31)
    delta_days = (end - start).days
    return start + datetime.timedelta(days=random.randint(0, delta_days))

def rand_datetime(start_year=2022, end_year=2025) -> datetime.datetime:
    d = rand_date(start_year, end_year)
    h = random.randint(8, 20)
    m = random.randint(0, 59)
    s = random.randint(0, 59)
    return datetime.datetime(d.year, d.month, d.day, h, m, s)

def format_date(d: datetime.date) -> str:
    return f"'{d.isoformat()}'"

def format_datetime(dt: datetime.datetime) -> str:
    return f"'{dt.strftime('%Y-%m-%d %H:%M:%S')}'"

def rand_time() -> str:
    h = random.randint(8, 20)
    m = random.randint(0, 59)
    s = random.randint(0, 59)
    return f"'{h:02d}:{m:02d}:{s:02d}'"

sql_lines = []

def add(line: str = ""):
    sql_lines.append(line)

def write_multi_insert(table: str, columns, values_rows, identity=False, batch_size=500):
    """
    values_rows: list string dạng '(..., ..., ...)'
    """
    if not values_rows:
        return
    cols = ", ".join(columns)
    if identity:
        add(f"SET IDENTITY_INSERT {table} ON;")
    for i in range(0, len(values_rows), batch_size):
        chunk = values_rows[i:i+batch_size]
        add(f"INSERT INTO {table} ({cols}) VALUES")
        add("    " + ",\n    ".join(chunk) + ";")
        add("")
    if identity:
        add(f"SET IDENTITY_INSERT {table} OFF;")
    add("")


# ===================== FIXED SEED DIMENSION DATA =====================

# Known IDs for fixed dimension tables
role_ids = ['R01', 'R02', 'R03', 'R04', 'R05', 'R06']
branch_ids = ['B01','B02','B03','B04','B05','B06','B07','B08','B09','B10']
service_ids = ['SV01','SV02','SV03']
membership_ids = ['MS01','MS02','MS03']
species_ids = ['SP01','SP02','SP03','SP04','SP05']
disease_ids = ['D01','D02','D03','D04','D05','D06','D07','D08','D09','D10']
examtype_ids = ['ET01','ET02','ET03','ET04','ET05','ET06','ET07','ET08','ET09','ET10']

add('-- ============================================================')
add('-- GENERATED DATA SCRIPT FOR PetCareX')
add('-- ============================================================')
add('USE PetCareX;')
add('GO')
add('')

# ---- Role (fixed) ----
add("""INSERT INTO Role
    (role_id, role_name, role_code, role_description)
VALUES
    ('R01', N'Quản trị hệ thống', 'ADMIN', N'Quản trị viên cao cấp'),
    ('R02', N'Quản lý chi nhánh', 'MANAGER', N'Quản lý hoạt động và nhân sự tại một chi nhánh'),
    ('R03', N'Bác sĩ thú y', 'VET', N'Chuyên môn khám chữa bệnh và tiêm chủng'),
    ('R04', N'Nhân viên tiếp tân', 'RECEPTIONIST', N'Tiếp đón, đặt lịch hẹn và thu ngân dịch vụ'),
    ('R05', N'Nhân viên bán hàng', 'SALES', N'Bán hàng hóa, phụ kiện và thức ăn'),
    ('R06', N'Khách hàng', 'CUSTOMER', N'Khách hàng sử dụng dịch vụ');""")
add("")

# ---- Branch (fixed) ----
add("""INSERT INTO Branch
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
    ('B10', N'PetCare Branch - Thừa Thiên Huế', N'90 Hùng Vương, TP Huế, Thừa Thiên Huế', '0234123456', 'active', '21:00', '21:00');""".replace("'21:00', '21:00'", "'08:00', '21:00'"))
add("")

# ---- Service (fixed) ----
add("""INSERT INTO Service
    (service_id, service_name, service_description)
VALUES
    ('SV01', N'Khám bệnh', N'Dịch vụ khám sức khỏe thú cưng'),
    ('SV02', N'Tiêm phòng', N'Dịch vụ tiêm vaccine'),
    ('SV03', N'Bán hàng', N'Dịch vụ mua bán phụ kiện');""")
add("")

# ---- Membership (fixed) ----
add("""INSERT INTO Membership
    (membership_id, membership_type, achieve_threshold_year, retain_threshold_year)
VALUES
    ('MS01', N'Basic', 0, 0),
    ('MS02', N'Friendly', 5000000, 3000000),
    ('MS03', N'VIP', 12000000, 8000000);""")
add("")

# ---- Species (fixed) ----
add("""INSERT INTO Species
    (species_id, species_name, species_description)
VALUES
    ('SP01', N'Chó', N'Loài chó nhà'),
    ('SP02', N'Mèo', N'Loài mèo nhà'),
    ('SP03', N'Thỏ', N'Thỏ cảnh'),
    ('SP04', N'Chim', N'Vẹt, Yến phụng'),
    ('SP05', N'Chuột', N'Hamster');""")
add("")

# ---- Disease (fixed) ----
add("""INSERT INTO Disease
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
    ('D10', N'Sỏi niệu', N'Tắc nghẽn đường tiểu');""")
add("")

# ---- ExaminationType (fixed) ----
add("""INSERT INTO ExaminationType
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
    ('ET10', N'Triệt sản Cái', 'TRIETSAN_C', 1200000);""")
add("")

# ---- Account (4 account cố định) ----
add("""SET IDENTITY_INSERT Account ON;
INSERT INTO Account
    (account_id, email, citizen_id_card, gender, date_of_birth, password, role_id)
VALUES
    (1, 'nttien232@clc.fitus.edu.vn', '080205012120', N'Nam', '2000-10-20',
     '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 'R01'),
    (2, 'ntqdat23@clc.fitus.edu.vn', '080205012121', N'Nam', '2000-01-01',
     '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 'R01'),
    (3, 'tmhuy23@clc.fitus.edu.vn', '080205012122', N'Nam', '2000-07-14',
     '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 'R01'),
    (4, 'lpcuong23@clc.fitus.edu.vn', '080205012123', N'Nam', '2000-01-01',
     '$2b$10$/ny8d1GifzmQXbtP/c/aUeHDnE9PVY.DMP8HECQDTG/GQco9zJfwm', 'R01');
SET IDENTITY_INSERT Account OFF;""")
add("")

# ✅ thêm 4 staff tương ứng 4 admin account ở trên
add("""SET IDENTITY_INSERT Staff ON;
INSERT INTO Staff
    (staff_id, full_name, start_date, salary, years_of_experience, phone_number, manage_id, account_id)
VALUES
    (1, N'Nguyễn Thanh Tiến', '2020-01-01', 20000000, 3, '0933125577', NULL, 1),
    (2, N'Nguyễn TQ Đạt',     '2020-01-01', 20000000, 3, '0933125578', NULL, 2),
    (3, N'Trần Minh Huy',     '2020-01-01', 20000000, 3, '0933125579', NULL, 3),
    (4, N'Lê Phú Cường',      '2020-01-01', 20000000, 3, '0933125580', NULL, 4);
SET IDENTITY_INSERT Staff OFF;""")
add("")

# ===================== EXTRA DIMENSION ROWS (optional) =====================

# Extra Role rows
next_role_index = 7
extra_role_values = []
for _ in range(NUM_ROLE_EXTRA):
    rid = f"R{next_role_index:02d}"
    role_ids.append(rid)
    next_role_index += 1
    extra_role_values.append(
        f"('{rid}', {sql_str('Vai trò phụ')}, 'ROLE_{rid}', {sql_str('Role sinh thêm')})"
    )
if extra_role_values:
    write_multi_insert(
        "Role",
        ["role_id", "role_name", "role_code", "role_description"],
        extra_role_values,
        identity=False
    )

# Extra Branch rows
next_branch_index = 11
extra_branch_values = []
for _ in range(NUM_BRANCH_EXTRA):
    bid = f"B{next_branch_index:02d}"
    branch_ids.append(bid)
    next_branch_index += 1
    name = f"PetCare Branch {bid}"
    addr = f"{random.randint(1,999)} Đường Tự Sinh, Quận {random.randint(1,12)}, TP HCM"
    phone = rand_phone(11)
    extra_branch_values.append(
        f"('{bid}', {sql_str(name)}, {sql_str(addr)}, '{phone}', 'active', '08:00', '21:00')"
    )
if extra_branch_values:
    write_multi_insert(
        "Branch",
        ["branch_id", "branch_name", "address", "phone_number", "branch_status", "open_time", "close_time"],
        extra_branch_values,
        identity=False
    )

# Extra Service rows
next_sv_index = 4
extra_service_values = []
for _ in range(NUM_SERVICE_EXTRA):
    sid = f"SV{next_sv_index:02d}"
    service_ids.append(sid)
    next_sv_index += 1
    name = f"Dịch vụ {sid}"
    des = f"Dịch vụ phụ {sid}"
    extra_service_values.append(
        f"('{sid}', {sql_str(name)}, {sql_str(des)})"
    )
if extra_service_values:
    write_multi_insert(
        "Service",
        ["service_id", "service_name", "service_description"],
        extra_service_values
    )

# Extra Membership rows
next_ms_index = 4
extra_membership_values = []
for _ in range(NUM_MEMBERSHIP_EXTRA):
    mid = f"MS{next_ms_index:02d}"
    membership_ids.append(mid)
    next_ms_index += 1
    mtype = f"Level {next_ms_index}"
    extra_membership_values.append(
        f"('{mid}', {sql_str(mtype)}, {random.randint(0,15000000)}, {random.randint(0,10000000)})"
    )
if extra_membership_values:
    write_multi_insert(
        "Membership",
        ["membership_id", "membership_type", "achieve_threshold_year", "retain_threshold_year"],
        extra_membership_values
    )

# Extra Species rows
next_sp_index = 6
extra_species_values = []
for _ in range(NUM_SPECIES_EXTRA):
    sid = f"SP{next_sp_index:02d}"
    species_ids.append(sid)
    next_sp_index += 1
    name = f"Loài {sid}"
    extra_species_values.append(
        f"('{sid}', {sql_str(name)}, {sql_str('Loài bổ sung')})"
    )
if extra_species_values:
    write_multi_insert(
        "Species",
        ["species_id", "species_name", "species_description"],
        extra_species_values
    )

# Extra Disease rows
next_d_index = 11
extra_disease_values = []
for _ in range(NUM_DISEASE_EXTRA):
    did = f"D{next_d_index:02d}"
    disease_ids.append(did)
    next_d_index += 1
    name = f"Bệnh {did}"
    extra_disease_values.append(
        f"('{did}', {sql_str(name)}, {sql_str('Bệnh bổ sung')})"
    )
if extra_disease_values:
    write_multi_insert(
        "Disease",
        ["disease_id", "disease_name", "disease_description"],
        extra_disease_values
    )

# Extra ExaminationType rows
next_et_index = 11
extra_examtype_values = []
for _ in range(NUM_EXAMTYPE_EXTRA):
    eid = f"ET{next_et_index:02d}"
    examtype_ids.append(eid)
    next_et_index += 1
    name = f"Dịch vụ khám {eid}"
    code = f"CODE{next_et_index}"
    price = random.randint(50000, 1500000)
    extra_examtype_values.append(
        f"('{eid}', {sql_str(name)}, '{code}', {price})"
    )
if extra_examtype_values:
    write_multi_insert(
        "ExaminationType",
        ["exam_type_id", "exam_type_name", "exam_type_code", "exam_price"],
        extra_examtype_values
    )

add('')

# ===================== ACCOUNT, CUSTOMER, STAFF =====================

if NUM_ACCOUNT < NUM_STAFF + NUM_CUSTOMER:
    raise ValueError("NUM_ACCOUNT must be >= NUM_STAFF + NUM_CUSTOMER")

accounts = []
staff_account_ids = []
staff_account_role = {}  # map account_id -> role_id cho Staff
customer_account_ids = []

customer_role = 'R06'
account_id_counter = 5  # vì 1-4 đã dùng ở trên

# ---- (SỬA) ÉP 1 MANAGER / BRANCH ----
n_branches = len(branch_ids)
if NUM_STAFF < 2 * n_branches:
    raise ValueError(f"NUM_STAFF={NUM_STAFF} quá ít. Cần >= 2 * số chi nhánh ({2*n_branches}) để có đúng 1 manager + 1 lễ tân mỗi chi nhánh.")

# reserve OTHER staff cho: managers + receptions (mỗi branch 1)
min_required_non_vet = 2 * n_branches
max_vet_allowed = NUM_STAFF - min_required_non_vet
if max_vet_allowed < 0:
    max_vet_allowed = 0

num_vet_staff = min(NUM_VETERINARIAN, max_vet_allowed)
num_other_staff = NUM_STAFF - num_vet_staff

manager_count = n_branches
reception_count = n_branches
remaining_other = num_other_staff - manager_count - reception_count
if remaining_other < 0:
    raise ValueError("Không đủ non-vet staff để gán manager + lễ tân cho mỗi chi nhánh. Hãy giảm NUM_VETERINARIAN hoặc tăng NUM_STAFF.")

# để chắc chắn có SALES đủ dùng, cố gắng cấp n_branches sales nếu còn slot
sales_count = min(n_branches, remaining_other)
remaining_other_after_sales = remaining_other - sales_count

# 1) Staff accounts cho bác sĩ (role R03)
for _ in range(num_vet_staff):
    gender = random.choice(['Nam', 'Nữ'])
    dob = rand_date(1975, 2000)
    password = 'hashedpwd'
    email = rand_email(account_id_counter)
    role_id = 'R03'  # VET
    citizen = ''.join(random.choices(string.digits, k=12))
    accounts.append({
        'account_id': account_id_counter,
        'email': email,
        'citizen_id_card': citizen,
        'gender': gender,
        'dob': dob,
        'password': password,
        'role_id': role_id
    })
    staff_account_ids.append(account_id_counter)
    staff_account_role[account_id_counter] = role_id
    account_id_counter += 1

# 2) Staff accounts cho manager (R02) - ĐÚNG 1/branch
for _ in range(manager_count):
    gender = random.choice(['Nam', 'Nữ'])
    dob = rand_date(1975, 2000)
    password = 'hashedpwd'
    email = rand_email(account_id_counter)
    role_id = 'R02'
    citizen = ''.join(random.choices(string.digits, k=12))
    accounts.append({
        'account_id': account_id_counter,
        'email': email,
        'citizen_id_card': citizen,
        'gender': gender,
        'dob': dob,
        'password': password,
        'role_id': role_id
    })
    staff_account_ids.append(account_id_counter)
    staff_account_role[account_id_counter] = role_id
    account_id_counter += 1

# 3) Staff accounts cho reception (R04) - 1/branch
for _ in range(reception_count):
    gender = random.choice(['Nam', 'Nữ'])
    dob = rand_date(1975, 2000)
    password = 'hashedpwd'
    email = rand_email(account_id_counter)
    role_id = 'R04'
    citizen = ''.join(random.choices(string.digits, k=12))
    accounts.append({
        'account_id': account_id_counter,
        'email': email,
        'citizen_id_card': citizen,
        'gender': gender,
        'dob': dob,
        'password': password,
        'role_id': role_id
    })
    staff_account_ids.append(account_id_counter)
    staff_account_role[account_id_counter] = role_id
    account_id_counter += 1

# 4) Staff accounts cho sales (R05)
for _ in range(sales_count):
    gender = random.choice(['Nam', 'Nữ'])
    dob = rand_date(1975, 2000)
    password = 'hashedpwd'
    email = rand_email(account_id_counter)
    role_id = 'R05'
    citizen = ''.join(random.choices(string.digits, k=12))
    accounts.append({
        'account_id': account_id_counter,
        'email': email,
        'citizen_id_card': citizen,
        'gender': gender,
        'dob': dob,
        'password': password,
        'role_id': role_id
    })
    staff_account_ids.append(account_id_counter)
    staff_account_role[account_id_counter] = role_id
    account_id_counter += 1

# 5) Staff còn dư: random giữa R04/R05 (KHÔNG còn R02)
for _ in range(remaining_other_after_sales):
    gender = random.choice(['Nam', 'Nữ'])
    dob = rand_date(1975, 2000)
    password = 'hashedpwd'
    email = rand_email(account_id_counter)
    role_id = random.choice(['R04', 'R05'])
    citizen = ''.join(random.choices(string.digits, k=12))
    accounts.append({
        'account_id': account_id_counter,
        'email': email,
        'citizen_id_card': citizen,
        'gender': gender,
        'dob': dob,
        'password': password,
        'role_id': role_id
    })
    staff_account_ids.append(account_id_counter)
    staff_account_role[account_id_counter] = role_id
    account_id_counter += 1

# 6) Customer accounts (role R06)
for _ in range(NUM_CUSTOMER):
    gender = random.choice(['Nam', 'Nữ'])
    dob = rand_date(1980, 2010)
    password = 'hashedpwd'
    email = rand_email(account_id_counter)
    role_id = customer_role
    citizen = ''.join(random.choices(string.digits, k=12))
    accounts.append({
        'account_id': account_id_counter,
        'email': email,
        'citizen_id_card': citizen,
        'gender': gender,
        'dob': dob,
        'password': password,
        'role_id': role_id
    })
    customer_account_ids.append(account_id_counter)
    account_id_counter += 1

# 7) Remaining accounts (admin/extra, role random)
while account_id_counter <= NUM_ACCOUNT:
    gender = random.choice(['Nam', 'Nữ'])
    dob = rand_date(1970, 2010)
    password = 'hashedpwd'
    email = rand_email(account_id_counter)
    role_id = random.choice(role_ids)
    citizen = ''.join(random.choices(string.digits, k=12))
    accounts.append({
        'account_id': account_id_counter,
        'email': email,
        'citizen_id_card': citizen,
        'gender': gender,
        'dob': dob,
        'password': password,
        'role_id': role_id
    })
    account_id_counter += 1

# Account → multi values
add('-- Account')
acc_values = []
for acc in accounts:
    acc_values.append(
        "("
        f"{acc['account_id']}, {sql_str(acc['email'])}, '{acc['citizen_id_card']}', "
        f"{sql_str(acc['gender'])}, {format_date(acc['dob'])}, {sql_str(acc['password'])}, '{acc['role_id']}'"
        ")"
    )
write_multi_insert(
    "Account",
    ["account_id", "email", "citizen_id_card", "gender", "date_of_birth", "password", "role_id"],
    acc_values,
    identity=True
)

# ===================== CUSTOMER & CUSTOMERACCOUNT & MEMBERSHIP HISTORY =====================

customers = []
customer_id_counter = 1
customer_id_list = []

for acc_id in customer_account_ids[:NUM_CUSTOMER]:
    name = rand_vn_name()
    phone = rand_phone(10)
    customers.append({
        'customer_id': customer_id_counter,
        'full_name': name,
        'phone_number': phone,
        'account_id': acc_id
    })
    customer_id_list.append(customer_id_counter)
    customer_id_counter += 1

# Customer → multi
add('-- Customer')
cust_values = []
for c in customers:
    cust_values.append(
        f"({c['customer_id']}, {sql_str(c['full_name'])}, '{c['phone_number']}', {c['account_id']})"
    )
write_multi_insert(
    "Customer",
    ["customer_id", "full_name", "phone_number", "account_id"],
    cust_values,
    identity=True
)

# CustomerAccount
customer_accounts = [{'account_id': c['account_id'], 'loyalty': random.randint(0, 1000)} for c in customers]
add('-- CustomerAccount')
ca_values = []
for ca in customer_accounts:
    ca_values.append(
        f"({ca['account_id']}, {ca['loyalty']})"
    )
write_multi_insert(
    "CustomerAccount",
    ["account_id", "loyalty"],
    ca_values
)

# MembershipHistory
mh_rows = set()
membership_history_rows = []
possible_years = [datetime.date(2023,1,1), datetime.date(2024,1,1), datetime.date(2025,1,1)]

max_possible = len(membership_ids) * len(customer_accounts) * len(possible_years)
target_mh = min(NUM_MEMBERSHIP_HISTORY, max_possible)

while len(membership_history_rows) < target_mh:
    m_id = random.choice(membership_ids)
    ca = random.choice(customer_accounts)
    year = random.choice(possible_years)
    key = (m_id, ca['account_id'], year)
    if key in mh_rows:
        continue
    mh_rows.add(key)
    membership_history_rows.append({
        'membership_id': m_id,
        'account_id': ca['account_id'],
        'year': year
    })

add('-- MembershipHistory')
mh_values = []
for r in membership_history_rows:
    mh_values.append(
        f"('{r['membership_id']}', {r['account_id']}, {format_date(r['year'])})"
    )
write_multi_insert(
    "MembershipHistory",
    ["membership_id", "account_id", "year"],
    mh_values
)

# ===================== STAFF & VETERINARIAN =====================

staff_list = []
staff_id_counter = 5

for acc_id in staff_account_ids[:NUM_STAFF]:
    name = rand_vn_name()
    start_date = rand_date(2015, 2024)
    salary = random.randint(6000000, 25000000)
    exp_years = random.randint(1, 15)
    phone = rand_phone(10)
    staff_list.append({
        'staff_id': staff_id_counter,
        'full_name': name,
        'start_date': start_date,
        'salary': salary,
        'years_of_experience': exp_years,
        'phone_number': phone,
        'manage_id': None,  # fill later
        'account_id': acc_id
    })
    staff_id_counter += 1

# set manage_id cho một số staff (quản lý có id nhỏ hơn)
STAFF_ID_START = 5

for s in staff_list:
    if s['staff_id'] == STAFF_ID_START or random.random() < 0.3:
        s['manage_id'] = 'NULL'
    else:
        manager_id = random.randint(STAFF_ID_START, s['staff_id'] - 1)
        s['manage_id'] = str(manager_id)


add('-- Staff')
staff_values = []
for s in staff_list:
    staff_values.append(
        "("
        f"{s['staff_id']}, {sql_str(s['full_name'])}, {format_date(s['start_date'])}, "
        f"{s['salary']}, {s['years_of_experience']}, '{s['phone_number']}', {s['manage_id']}, {s['account_id']}"
        ")"
    )
write_multi_insert(
    "Staff",
    ["staff_id", "full_name", "start_date", "salary", "years_of_experience", "phone_number", "manage_id", "account_id"],
    staff_values,
    identity=True
)

staff_ids = [s['staff_id'] for s in staff_list]
staff_by_id = {s['staff_id']: s for s in staff_list}

# Veterinarian
vet_candidate_staff_ids = [
    s['staff_id']
    for s in staff_list
    if staff_account_role.get(s['account_id']) == 'R03'
]

if NUM_VETERINARIAN > len(vet_candidate_staff_ids):
    NUM_VETERINARIAN = len(vet_candidate_staff_ids)

vet_staff_ids = random.sample(vet_candidate_staff_ids, NUM_VETERINARIAN)

vets = []
for sid in vet_staff_ids:
    degree = random.choice(["ĐH Thú y", "ThS Thú y", "BSCKI", "BSCKII"])
    specialty = random.choice(["Nội khoa", "Ngoại khoa", "Da liễu", "Nội tiết", "Tim mạch", "Hô hấp"])
    vets.append({'vet_id': sid, 'degree': degree, 'specialty': specialty})

add('-- Veterinarian')
vet_values = []
for v in vets:
    vet_values.append(
        f"({v['vet_id']}, {sql_str(v['degree'])}, {sql_str(v['specialty'])})"
    )
write_multi_insert(
    "Veterinarian",
    ["vet_id", "degree", "specialty"],
    vet_values
)

# ===================== VACCINE, VACCINEPACKAGE, PRODUCT & SUBTABLES =====================

# Vaccine
vaccine_ids = list(range(1, NUM_VACCINE + 1))
add('-- Vaccine')
vaccine_values = []
for vid in vaccine_ids:
    name = f"Vaccine {vid}"
    origin = random.choice(["VN", "EU", "US", "JP", "KR"])
    entry_date = rand_date(2023, 2025)
    expiry_date = entry_date + datetime.timedelta(days=random.randint(180, 730))
    unit_price = random.randint(100000, 800000)
    dosage = random.choice(["1ml", "2ml", "0.5ml"])
    vaccine_values.append(
        "("
        f"{vid}, {sql_str(name)}, {sql_str(origin)}, {format_date(entry_date)}, "
        f"{format_date(expiry_date)}, {unit_price}, {sql_str(dosage)}"
        ")"
    )
write_multi_insert(
    "Vaccine",
    ["vaccine_id", "vaccine_name", "origin", "entry_date", "expiry_date", "unit_price", "vaccine_dosage"],
    vaccine_values,
    identity=True
)

# VaccinePackage
vaccine_package_ids = [f"PK{i:03d}" for i in range(1, NUM_VACCINE_PACKAGE + 1)]
add('-- VaccinePackage')
vp_values = []
for vpid in vaccine_package_ids:
    name = f"Gói vắc xin {vpid}"
    discount = round(random.uniform(0.05, 0.3), 2)
    vp_values.append(
        f"('{vpid}', {sql_str(name)}, {discount})"
    )
write_multi_insert(
    "VaccinePackage",
    ["vaccine_package_id", "vaccine_package_name", "vaccine_package_discount"],
    vp_values
)

# Product
product_ids = list(range(1, NUM_PRODUCT + 1))
product_types = ['food', 'medicine', 'accessory']
product_type_map = {}
add('-- Product')
prod_values = []
for pid in product_ids:
    ptype = random.choice(product_types)
    product_type_map[pid] = ptype
    name = f"Sản phẩm {pid}"
    price = random.randint(50000, 2000000)
    prod_values.append(
        f"({pid}, {sql_str(name)}, {price}, {sql_str(ptype)})"
    )
write_multi_insert(
    "Product",
    ["product_id", "product_name", "product_price", "product_type"],
    prod_values,
    identity=True
)

# Food / Medicine / Accessory subtables
food_rows = []
medicine_rows = []
accessory_rows = []

for pid in product_ids:
    ptype = product_type_map[pid]
    if ptype == 'food' and len(food_rows) < NUM_FOOD:
        row = {
            'product_id': pid,
            'min_age': random.randint(1, 3),
            'max_age': random.randint(4, 15),
            'species': random.choice(['Chó', 'Mèo']),
            'breed': random.choice(['Alaska', 'Poodle', 'Ta', 'Anh lông ngắn']),
            'weight': round(random.uniform(1.0, 30.0), 1),
            'entry_date': rand_date(2023, 2025),
            'expiry_date': rand_date(2025, 2027)
        }
        food_rows.append(row)
    elif ptype == 'medicine' and len(medicine_rows) < NUM_MEDICINE:
        row = {
            'product_id': pid,
            'min_age': random.randint(1, 3),
            'max_age': random.randint(4, 15),
            'species': random.choice(['Chó', 'Mèo']),
            'breed': random.choice(['Ta', 'Anh lông ngắn']),
            'origin': random.choice(['VN','US','EU','JP']),
            'entry_date': rand_date(2023, 2025),
            'expiry_date': rand_date(2025, 2027)
        }
        medicine_rows.append(row)
    elif ptype == 'accessory' and len(accessory_rows) < NUM_ACCESSORY:
        row = {
            'product_id': pid,
            'material': random.choice(['Nhựa','Da','Vải','Kim loại']),
            'color': random.choice(['Đỏ','Xanh','Vàng','Đen','Trắng']),
            'size': random.choice(['S','M','L','XL'])
        }
        accessory_rows.append(row)

add('-- Food')
food_values = []
for r in food_rows:
    food_values.append(
        "("
        f"{r['product_id']}, {r['min_age']}, {r['max_age']}, {sql_str(r['species'])}, {sql_str(r['breed'])}, "
        f"{r['weight']}, {format_date(r['entry_date'])}, {format_date(r['expiry_date'])}"
        ")"
    )
write_multi_insert(
    "Food",
    ["product_id", "min_age", "max_age", "species", "breed", "weight", "entry_date", "expiry_date"],
    food_values
)

add('-- Medicine')
med_values = []
for r in medicine_rows:
    med_values.append(
        "("
        f"{r['product_id']}, {r['min_age']}, {r['max_age']}, {sql_str(r['species'])}, {sql_str(r['breed'])}, "
        f"{sql_str(r['origin'])}, {format_date(r['entry_date'])}, {format_date(r['expiry_date'])}"
        ")"
    )
write_multi_insert(
    "Medicine",
    ["product_id", "min_age", "max_age", "species", "breed", "origin", "entry_date", "expiry_date"],
    med_values
)

add('-- Accessory')
acc_values = []
for r in accessory_rows:
    acc_values.append(
        f"({r['product_id']}, {sql_str(r['material'])}, {sql_str(r['color'])}, {sql_str(r['size'])})"
    )
write_multi_insert(
    "Accessory",
    ["product_id", "material", "color", "size"],
    acc_values
)

# ===================== BRANCHSERVICE, VACCINEPACKAGEITEM, VACCINEBRANCH, TRANSFERHISTORY =====================

# BranchService
bs_rows = set()
branchservice_rows = []
max_possible_bs = len(branch_ids) * len(service_ids)
target_bs = min(NUM_BRANCH_SERVICE, max_possible_bs)

while len(branchservice_rows) < target_bs:
    b = random.choice(branch_ids)
    s_id = random.choice(service_ids)
    key = (b, s_id)
    if key in bs_rows:
        continue
    bs_rows.add(key)
    branchservice_rows.append({'branch_id': b, 'service_id': s_id})

add('-- BranchService')
bs_values = []
for r in branchservice_rows:
    bs_values.append(
        f"('{r['branch_id']}', '{r['service_id']}')"
    )
write_multi_insert(
    "BranchService",
    ["branch_id", "service_id"],
    bs_values
)

# VaccinePackageItem
vpi_rows = set()
vaccinepackageitem_rows = []
max_possible_vpi = len(vaccine_ids) * len(vaccine_package_ids)
target_vpi = min(NUM_VACCINE_PACKAGE_ITEM, max_possible_vpi)

while len(vaccinepackageitem_rows) < target_vpi:
    vid = random.choice(vaccine_ids)
    vpid = random.choice(vaccine_package_ids)
    key = (vid, vpid)
    if key in vpi_rows:
        continue
    vpi_rows.add(key)
    vaccinepackageitem_rows.append({'vaccine_id': vid, 'vaccine_package_id': vpid})

add('-- VaccinePackageItem')
vpi_values = []
for r in vaccinepackageitem_rows:
    vpi_values.append(
        f"({r['vaccine_id']}, '{r['vaccine_package_id']}')"
    )
write_multi_insert(
    "VaccinePackageItem",
    ["vaccine_id", "vaccine_package_id"],
    vpi_values
)

# VaccineBranch
vb_rows = set()
vaccinebranch_rows = []
max_possible_vb = len(vaccine_ids) * len(branch_ids)
target_vb = min(NUM_VACCINE_BRANCH, max_possible_vb)

while len(vaccinebranch_rows) < target_vb:
    vid = random.choice(vaccine_ids)
    bid = random.choice(branch_ids)
    key = (vid, bid)
    if key in vb_rows:
        continue
    vb_rows.add(key)
    stock = random.randint(0, 200)
    vaccinebranch_rows.append({'vaccine_id': vid, 'branch_id': bid, 'stock': stock})

add('-- VaccineBranch')
vb_values = []
for r in vaccinebranch_rows:
    vb_values.append(
        f"({r['vaccine_id']}, '{r['branch_id']}', {r['stock']})"
    )
write_multi_insert(
    "VaccineBranch",
    ["vaccine_id", "branch_id", "stock"],
    vb_values
)

# ProductBranch
pb_rows = set()
productbranch_rows = []
max_possible_pb = len(product_ids) * len(branch_ids)
target_pb = min(NUM_PRODUCT_BRANCH, max_possible_pb)

while len(productbranch_rows) < target_pb:
    pid = random.choice(product_ids)
    bid = random.choice(branch_ids)
    key = (pid, bid)
    if key in pb_rows:
        continue
    pb_rows.add(key)
    stock = random.randint(0, 500)
    productbranch_rows.append({'product_id': pid, 'branch_id': bid, 'stock': stock})

add('-- ProductBranch')
pb_values = []
for r in productbranch_rows:
    pb_values.append(
        f"({r['product_id']}, '{r['branch_id']}', {r['stock']})"
    )
write_multi_insert(
    "ProductBranch",
    ["product_id", "branch_id", "stock"],
    pb_values
)

# TransferHistory (ĐẢM BẢO ĐÚNG 1 MANAGER / BRANCH)
transfer_rows = []

if NUM_TRANSFER_HISTORY < len(staff_list):
    raise ValueError("NUM_TRANSFER_HISTORY phải >= NUM_STAFF để mỗi nhân viên có ít nhất 1 dòng TransferHistory")

branch_services = {bid: set() for bid in branch_ids}
for r in branchservice_rows:
    branch_services[r['branch_id']].add(r['service_id'])

manager_ids = []
reception_ids = []
sales_ids = []
vet_ids = []
other_ids = []

for s in staff_list:
    role = staff_account_role.get(s['account_id'])
    sid = s['staff_id']
    if role == 'R02':
        manager_ids.append(sid)
    elif role == 'R04':
        reception_ids.append(sid)
    elif role == 'R05':
        sales_ids.append(sid)
    elif role == 'R03':
        vet_ids.append(sid)
    else:
        other_ids.append(sid)

if len(manager_ids) != len(branch_ids):
    raise ValueError(f"Manager count mismatch! manager_ids={len(manager_ids)} nhưng branch_ids={len(branch_ids)}. (Cần đúng 1 manager/branch)")

staff_current_branch = {}
branch_staff_ids = {bid: [] for bid in branch_ids}
unused_staff = set(staff_ids)

def take_from_pool(pool, unused_set):
    for sid in pool:
        if sid in unused_set:
            unused_set.remove(sid)
            return sid
    return None

# Bước 1: mỗi chi nhánh ĐÚNG 1 manager + ít nhất 1 lễ tân
for bid in branch_ids:
    sid_mgr = take_from_pool(manager_ids, unused_staff)
    if sid_mgr is None:
        raise ValueError("Không lấy đủ manager cho mỗi chi nhánh (cấu hình sai).")
    staff_current_branch[sid_mgr] = bid
    branch_staff_ids[bid].append(sid_mgr)

    sid_rcp = take_from_pool(reception_ids, unused_staff)
    if sid_rcp is not None:
        staff_current_branch[sid_rcp] = bid
        branch_staff_ids[bid].append(sid_rcp)

# Nếu còn manager nào chưa dùng => sẽ gây >1 manager/branch => chặn luôn
leftover_manager = [
    sid for sid in manager_ids
    if sid in unused_staff
]
if leftover_manager:
    raise ValueError(f"Còn manager dư chưa gán (sẽ gây >1 manager/branch): {leftover_manager[:10]} ...")

# Bước 2: nếu chi nhánh có bán hàng -> cần ít nhất 1 SALES
for bid in branch_ids:
    if 'SV03' in branch_services[bid]:
        already_sales = any(
            staff_account_role.get(staff_by_id[sid]['account_id']) == 'R05'
            for sid in branch_staff_ids[bid]
        )
        if not already_sales:
            sid_sales = take_from_pool(sales_ids, unused_staff)
            if sid_sales is not None:
                staff_current_branch[sid_sales] = bid
                branch_staff_ids[bid].append(sid_sales)

# Bước 3: nếu chi nhánh có khám (SV01) hoặc tiêm (SV02) -> cần ít nhất 1 VET
for bid in branch_ids:
    if 'SV01' in branch_services[bid] or 'SV02' in branch_services[bid]:
        already_vet = any(
            staff_account_role.get(staff_by_id[sid]['account_id']) == 'R03'
            for sid in branch_staff_ids[bid]
        )
        if not already_vet:
            sid_vet = take_from_pool(vet_ids, unused_staff)
            if sid_vet is not None:
                staff_current_branch[sid_vet] = bid
                branch_staff_ids[bid].append(sid_vet)

# Bước 4: rải staff còn lại (KHÔNG còn manager) vào chi nhánh random
unused_list = list(unused_staff)
random.shuffle(unused_list)

for sid in unused_list:
    role = staff_account_role.get(staff_by_id[sid]['account_id'])
    if role == 'R02':
        raise ValueError("Logic lỗi: manager không được phép còn dư để rải (sẽ gây >1 manager/branch).")
    bid = random.choice(branch_ids)
    staff_current_branch[sid] = bid
    branch_staff_ids[bid].append(sid)

# Bước 5: tạo bản ghi HIỆN TẠI cho từng nhân viên (end_date = NULL)
for sid, bid in staff_current_branch.items():
    start_date = staff_by_id[sid]['start_date']
    transfer_rows.append({
        'staff_id': sid,
        'branch_id': bid,
        'start_date': start_date,
        'end_date': None
    })

# Bước 6: thêm lịch sử cũ (nếu còn quota)
remaining = NUM_TRANSFER_HISTORY - len(transfer_rows)

if remaining > 0:
    current_start_map = {
        r['staff_id']: r['start_date']
        for r in transfer_rows
        if r['end_date'] is None
    }

    base_min_date = datetime.date(2015, 1, 1)
    extra_staff = random.sample(staff_list, min(remaining, len(staff_list)))

    for s in extra_staff:
        sid = s['staff_id']
        current_start = current_start_map[sid]

        latest_prev_end = current_start - datetime.timedelta(days=30)
        if latest_prev_end <= base_min_date:
            continue

        prev_start_min = base_min_date
        prev_start_max = latest_prev_end - datetime.timedelta(days=30)
        if prev_start_max <= prev_start_min:
            continue

        total_days = (prev_start_max - prev_start_min).days
        prev_start = prev_start_min + datetime.timedelta(days=random.randint(0, total_days))

        min_prev_end = prev_start + datetime.timedelta(days=30)
        max_prev_end = current_start - datetime.timedelta(days=1)
        if max_prev_end <= min_prev_end:
            continue

        total_days2 = (max_prev_end - min_prev_end).days
        prev_end = min_prev_end + datetime.timedelta(days=random.randint(0, total_days2))

        current_branch = staff_current_branch[sid]
        old_branches = [b for b in branch_ids if b != current_branch] or branch_ids
        old_branch = random.choice(old_branches)

        transfer_rows.append({
            'staff_id': sid,
            'branch_id': old_branch,
            'start_date': prev_start,
            'end_date': prev_end
        })

add('-- TransferHistory')
th_values = []
for r in transfer_rows:
    end_sql = "NULL" if r['end_date'] is None else format_date(r['end_date'])
    th_values.append(
        f"({r['staff_id']}, '{r['branch_id']}', {format_date(r['start_date'])}, {end_sql})"
    )

write_multi_insert(
    "TransferHistory",
    ["staff_id", "branch_id", "start_date", "end_date"],
    th_values
)

# --- SPLIT POINT 1 ---
split1 = len(sql_lines)

# ===================== PET, BOOKING, MEDICAL / INOCULATION =====================

# Pet
pet_ids = list(range(1, NUM_PET + 1))
add('-- Pet')
pet_values = []
for pid in pet_ids:
    name = f"Pet {pid}"
    species_id = random.choice(species_ids)
    breed = random.choice(['Ta', 'Alaska', 'Poodle', 'Mèo ta', 'Anh lông ngắn'])
    dob = rand_date(2015, 2024)
    gender = random.choice(['Đực','Cái'])
    health = random.choice(['Khỏe', 'Yếu', 'Trung bình'])
    cust_id = random.choice(customer_id_list)
    pet_values.append(
        "("
        f"{pid}, {sql_str(name)}, '{species_id}', {sql_str(breed)}, {format_date(dob)}, "
        f"{sql_str(gender)}, {sql_str(health)}, {cust_id}"
        ")"
    )
write_multi_insert(
    "Pet",
    ["pet_id", "pet_name", "species_id", "breed", "date_of_birth", "gender", "health_condition", "customer_id"],
    pet_values,
    identity=True
)

# Booking
booking_ids = list(range(1, NUM_BOOKING + 1))
exam_booking_ids = []
inoc_booking_ids = []

booking_meta = {}            # bid -> {pet_id, branch_id, status, type, is_package}
package_booking_ids = []     # list booking_id là booking tiêm GÓI

add('-- Booking')
booking_values = []
for bid in booking_ids:
    bdate = rand_date(2023, 2025)
    btime = rand_time()

    btype = random.choice(['exam', 'inoculation'])

    # status: thêm finished cho khớp CHECK
    status = random.choices(
        ['pending', 'confirmed', 'cancelled', 'finished'],
        weights=[55, 25, 10, 10]
    )[0]

    pet_id = random.choice(pet_ids)
    branch_id = random.choice(branch_ids)

    is_pkg = (btype == 'inoculation' and random.random() < 0.35)  # 35% booking tiêm là gói
    if is_pkg:
        status = 'pending'  # đúng ý bạn: booking gói thường pending lúc mới tạo
        package_booking_ids.append(bid)

    if btype == 'exam':
        exam_booking_ids.append(bid)
    else:
        inoc_booking_ids.append(bid)

    booking_meta[bid] = {
        'pet_id': pet_id,
        'branch_id': branch_id,
        'status': status,
        'type': btype,
        'is_package': is_pkg
    }

    booking_values.append(
        "("
        f"{bid}, {format_date(bdate)}, {btime}, {sql_str(status)}, {sql_str(btype)}, {pet_id}, '{branch_id}'"
        ")"
    )

write_multi_insert(
    "Booking",
    ["booking_id", "booking_date", "booking_time", "booking_status", "booking_type", "pet_id", "branch_id"],
    booking_values,
    identity=True
)

# BookingPackage (booking tiêm gói)
bp_rows = []
bp_index = defaultdict(list)  # (pet_id, vaccine_package_id) -> [booking_id]

target_bp = min(NUM_BOOKING_PACKAGE, len(package_booking_ids))
chosen_pkg_bookings = random.sample(package_booking_ids, target_bp) if package_booking_ids else []

for bid in chosen_pkg_bookings:
    vpid = random.choice(vaccine_package_ids)
    bp_rows.append({'booking_id': bid, 'vaccine_package_id': vpid})

    pet_id = booking_meta[bid]['pet_id']
    bp_index[(pet_id, vpid)].append(bid)

add('-- BookingPackage')
bp_values = [f"({r['booking_id']}, '{r['vaccine_package_id']}')" for r in bp_rows]
write_multi_insert(
    "BookingPackage",
    ["booking_id", "vaccine_package_id"],
    bp_values
)



# MedicalExamination
med_exam_rows = []
target_me = min(NUM_MEDICAL_EXAMINATION, len(exam_booking_ids))
chosen_exam_bookings = random.sample(exam_booking_ids, target_me) if exam_booking_ids else []
for bk_id in chosen_exam_bookings:
    symptom = random.choice(['Ho', 'Sốt', 'Nôn mửa', 'Tiêu chảy', 'Biếng ăn'])
    next_app = rand_date(2024, 2025)
    level = random.choice(['nhẹ','vừa','nặng'])
    disease_id = random.choice(disease_ids)
    exam_type_id = random.choice(examtype_ids)  # N-1: mỗi lần khám đúng 1 loại khám
    staff_id = random.choice(staff_ids)
    med_exam_rows.append({
        'booking_id': bk_id,
        'symptom_description': symptom,
        'next_appointment': next_app,
        'level': level,
        'disease_id': disease_id,
        'exam_type_id': exam_type_id,
        'staff_id': staff_id
    })

add('-- MedicalExamination')
me_values = []
for r in med_exam_rows:
    me_values.append(
        "("
        f"{r['booking_id']}, {sql_str(r['symptom_description'])}, {format_date(r['next_appointment'])}, "
        f"{sql_str(r['level'])}, '{r['disease_id']}', {r['staff_id']}, '{r['exam_type_id']}'"
        ")"
    )
write_multi_insert(
    "MedicalExamination",
    ["booking_id", "symptom_description", "next_appointment", "level", "disease_id", "staff_id", "exam_type_id"],
    me_values
)

# Inoculation
inoc_rows = []
target_inoc = min(NUM_INOCULATION, len(inoc_booking_ids))
chosen_inoc_bookings = random.sample(inoc_booking_ids, target_inoc) if inoc_booking_ids else []
for bk_id in chosen_inoc_bookings:
    staff_id = random.choice(staff_ids)
    inoc_rows.append({'booking_id': bk_id, 'staff_id': staff_id})

add('-- Inoculation')
inoc_values = []
for r in inoc_rows:
    inoc_values.append(
        f"({r['booking_id']}, {r['staff_id']})"
    )
write_multi_insert(
    "Inoculation",
    ["booking_id", "staff_id"],
    inoc_values
)

# VaccineInoculation
vi_rows = []
vi_pairs = set()
target_vi = min(NUM_VACCINE_INOCULATION, len(inoc_rows) * len(vaccine_ids))
while len(vi_rows) < target_vi and inoc_rows:
    ino = random.choice(inoc_rows)
    vid = random.choice(vaccine_ids)
    key = (ino['booking_id'], vid)
    if key in vi_pairs:
        continue
    vi_pairs.add(key)
    vi_rows.append({'booking_id': ino['booking_id'], 'vaccine_id': vid})

add('-- VaccineInoculation')
vi_values = []
for r in vi_rows:
    vi_values.append(
        f"({r['booking_id']}, {r['vaccine_id']})"
    )
write_multi_insert(
    "VaccineInoculation",
    ["booking_id", "vaccine_id"],
    vi_values
)

# --- SPLIT POINT 2 ---
split2 = len(sql_lines)

# ===================== INVOICE & DETAIL TABLES =====================

invoice_ids = list(range(1, NUM_INVOICE + 1))
invoice_records = []

add('-- Invoice')
inv_values = []
for iid in invoice_ids:
    created_at = rand_datetime(2023, 2025)
    payment_method = random.choice(['cash','card'])
    invoice_status = random.choice(['paid','pending','cancelled'])
    total_price = random.randint(50000, 5000000)
    invoice_type = random.choices(['exam','inoculation','product'], weights=[3,3,3])[0]
    customer_id = random.choice(customer_id_list)
    staff_id = random.choice(staff_ids)
    branch_id = random.choice(branch_ids)
    invoice_records.append({'invoice_id': iid, 'type': invoice_type})
    inv_values.append(
        "("
        f"{iid}, {format_datetime(created_at)}, {sql_str(payment_method)}, {sql_str(invoice_status)}, "
        f"{total_price}, {sql_str(invoice_type)}, {customer_id}, {staff_id}, '{branch_id}'"
        ")"
    )
write_multi_insert(
    "Invoice",
    ["invoice_id", "created_at", "payment_method", "invoice_status", "total_price",
     "invoice_type", "customer_id", "staff_id", "branch_id"],
    inv_values,
    identity=True
)

exam_invoice_ids = [r['invoice_id'] for r in invoice_records if r['type'] == 'exam']
inoc_invoice_ids = [r['invoice_id'] for r in invoice_records if r['type'] == 'inoculation']
product_invoice_ids = [r['invoice_id'] for r in invoice_records if r['type'] == 'product']
package_invoice_ids = inoc_invoice_ids.copy()

# ProductInvoiceDetail
pid_rows = []
invoice_line_no = {iid: 0 for iid in invoice_ids}
for iid in product_invoice_ids:
    if len(pid_rows) >= NUM_PRODUCT_INVOICE_DETAIL:
        break
    lines = 1
    for _ in range(lines):
        if len(pid_rows) >= NUM_PRODUCT_INVOICE_DETAIL:
            break
        invoice_line_no[iid] += 1
        no = invoice_line_no[iid]
        prod = random.choice(product_ids)
        qty = random.randint(1, 5)
        pid_rows.append({'invoice_id': iid, 'no': no, 'product_id': prod, 'quantity': qty})

add('-- ProductInvoiceDetail')
pid_values = []
for r in pid_rows:
    pid_values.append(
        f"({r['invoice_id']}, {r['no']}, {r['product_id']}, {r['quantity']})"
    )
write_multi_insert(
    "ProductInvoiceDetail",
    ["invoice_id", "no", "product_id", "quantity"],
    pid_values
)

# MedicalExaminationInvoiceDetail
meid_rows = []
for iid in exam_invoice_ids:
    if len(meid_rows) >= NUM_MEDICAL_EXAM_INVOICE_DETAIL:
        break
    lines = 1
    for _ in range(lines):
        if len(meid_rows) >= NUM_MEDICAL_EXAM_INVOICE_DETAIL:
            break
        invoice_line_no[iid] += 1
        no = invoice_line_no[iid]
        exam_type_id = random.choice(examtype_ids)
        meid_rows.append({'invoice_id': iid, 'no': no, 'exam_type_id': exam_type_id})

add('-- MedicalExaminationInvoiceDetail')
meid_values = []
for r in meid_rows:
    meid_values.append(
        f"({r['invoice_id']}, {r['no']}, '{r['exam_type_id']}')"
    )
write_multi_insert(
    "MedicalExaminationInvoiceDetail",
    ["invoice_id", "no", "exam_type_id"],
    meid_values
)

# InoculationSingleDetail
isd_rows = []
for iid in inoc_invoice_ids:
    if len(isd_rows) >= NUM_INOCULATION_SINGLE_DETAIL:
        break
    lines = 1
    for _ in range(lines):
        if len(isd_rows) >= NUM_INOCULATION_SINGLE_DETAIL:
            break
        invoice_line_no[iid] += 1
        no = invoice_line_no[iid]
        vid = random.choice(vaccine_ids)
        isd_rows.append({'invoice_id': iid, 'no': no, 'vaccine_id': vid})

add('-- InoculationSingleDetail')
isd_values = []
for r in isd_rows:
    isd_values.append(
        f"({r['invoice_id']}, {r['no']}, {r['vaccine_id']})"
    )
write_multi_insert(
    "InoculationSingleDetail",
    ["invoice_id", "no", "vaccine_id"],
    isd_values
)

# InoculationPackageDetail
ipd_rows = []
for iid in package_invoice_ids:
    if len(ipd_rows) >= NUM_INOCULATION_PACKAGE_DETAIL:
        break
    lines = random.randint(1, 2)
    for _ in range(lines):
        if len(ipd_rows) >= NUM_INOCULATION_PACKAGE_DETAIL:
            break
        invoice_line_no[iid] += 1
        no = invoice_line_no[iid]
        vpid = random.choice(vaccine_package_ids)
        ipd_rows.append({'invoice_id': iid, 'no': no, 'vaccine_package_id': vpid})

add('-- InoculationPackageDetail')
ipd_values = []
for r in ipd_rows:
    ipd_values.append(
        f"({r['invoice_id']}, {r['no']}, '{r['vaccine_package_id']}')"
    )
write_multi_insert(
    "InoculationPackageDetail",
    ["invoice_id", "no", "vaccine_package_id"],
    ipd_values
)

# InoculationPackageShot
ips_rows = []
ips_pairs = set()
target_ips = min(NUM_INOCULATION_PACKAGE_SHOT, len(ipd_rows) * len(vaccine_ids))

while len(ips_rows) < target_ips and ipd_rows:
    d = random.choice(ipd_rows)
    vid = random.choice(vaccine_ids)
    pet_id = random.choice(pet_ids)

    key = (d['invoice_id'], d['no'], vid, pet_id)
    if key in ips_pairs:
        continue
    ips_pairs.add(key)

    # cố gắng gán booking_id nếu pet + package có booking gói
    pkg_id = d['vaccine_package_id']
    booking_id = None
    if random.random() < 0.35:  # không phải shot nào cũng đã có lịch
        candidates = bp_index.get((pet_id, pkg_id), [])
        if candidates:
            booking_id = random.choice(candidates)

    # shot_status logic:
    # - chưa gán booking => pending
    # - booking cancelled => cancelled
    # - booking finished => done
    # - còn lại => pending
    if booking_id is None:
        shot_status = 'pending'
    else:
        bst = booking_meta[booking_id]['status']
        if bst == 'cancelled':
            shot_status = 'cancelled'
        elif bst == 'finished':
            shot_status = 'done'
        else:
            shot_status = 'pending'

    ips_rows.append({
        'invoice_id': d['invoice_id'],
        'no': d['no'],
        'vaccine_package_id': pkg_id,
        'vaccine_id': vid,
        'pet_id': pet_id,
        'booking_id': booking_id,
        'shot_status': shot_status
    })

add('-- InoculationPackageShot')
ips_values = []
for r in ips_rows:
    bk_sql = "NULL" if r['booking_id'] is None else str(r['booking_id'])
    ips_values.append(
        f"({r['invoice_id']}, {r['no']}, '{r['vaccine_package_id']}', {r['vaccine_id']}, {r['pet_id']}, {bk_sql}, {sql_str(r['shot_status'])})"
    )

write_multi_insert(
    "InoculationPackageShot",
    ["invoice_id", "no", "vaccine_package_id", "vaccine_id", "pet_id", "booking_id", "shot_status"],
    ips_values
)


# ===================== FEEDBACK & STAFFFEEDBACK =====================

feedback_ids = list(range(1, NUM_FEEDBACK + 1))
feedback_rows = []

add('-- Feedback')
fb_values = []
for fid in feedback_ids:
    service_quality = random.randint(1, 5)
    overall_satisfaction = random.randint(1, 5)
    comment = random.choice([
        'Dịch vụ tốt', 'Bình thường', 'Cần cải thiện', 'Rất hài lòng', 'Không hài lòng'
    ])
    created_at = rand_datetime(2023, 2025)
    invoice_id = random.choice(invoice_ids)
    feedback_rows.append({'feedback_id': fid, 'invoice_id': invoice_id})
    fb_values.append(
        "("
        f"{fid}, {service_quality}, {overall_satisfaction}, {sql_str(comment)}, "
        f"{format_datetime(created_at)}, {invoice_id}"
        ")"
    )
write_multi_insert(
    "Feedback",
    ["feedback_id", "service_quality", "overall_satisfaction", "comment", "created_at", "invoice_id"],
    fb_values,
    identity=True
)

# StaffFeedback
sf_rows = []
sf_pairs = set()
target_sf = min(NUM_STAFF_FEEDBACK, len(feedback_rows) * len(staff_ids))
while len(sf_rows) < target_sf and feedback_rows:
    fb = random.choice(feedback_rows)
    sid = random.choice(staff_ids)
    key = (fb['feedback_id'], sid)
    if key in sf_pairs:
        continue
    sf_pairs.add(key)
    score = random.randint(1, 5)
    sf_rows.append({'feedback_id': fb['feedback_id'], 'staff_id': sid, 'score': score})

add('-- StaffFeedback')
sf_values = []
for r in sf_rows:
    sf_values.append(
        f"({r['feedback_id']}, {r['staff_id']}, {r['score']})"
    )
write_multi_insert(
    "StaffFeedback",
    ["feedback_id", "staff_id", "staff_attitude_score"],
    sf_values
)

# ===================== OUTPUT =====================

with open("petcarex_seed_01_base.sql", "w", encoding="utf-8") as f:
    f.write("\n".join(sql_lines[:split1]))

with open("petcarex_seed_02_booking_medical.sql", "w", encoding="utf-8") as f:
    f.write("USE PetCareX;\nGO\n\n")
    f.write("\n".join(sql_lines[split1:split2]))

with open("petcarex_seed_03_invoice_feedback.sql", "w", encoding="utf-8") as f:
    f.write("USE PetCareX;\nGO\n\n")
    f.write("\n".join(sql_lines[split2:]))