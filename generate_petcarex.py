import random
import string
import datetime

# ===================== CONFIG: NUMBER OF ROWS PER TABLE =====================
# Với các bảng dimension có seed cố định (Role, Branch, Service, Membership, Species,
# Disease, ExaminationType), các biến *_EXTRA là số dòng SINH THÊM ngoài seed mặc định.

NUM_ROLE_EXTRA = 0              # 6 role mặc định là đủ
NUM_ACCOUNT = 7800              # >= NUM_STAFF + NUM_CUSTOMER

NUM_MEMBERSHIP_EXTRA = 0
NUM_SPECIES_EXTRA = 0
NUM_SERVICE_EXTRA = 0
NUM_BRANCH_EXTRA = 0
NUM_DISEASE_EXTRA = 0
NUM_EXAMTYPE_EXTRA = 0

# Vaccine / gói / sản phẩm
NUM_VACCINE = 500               # 500 loại vaccine
NUM_VACCINE_PACKAGE = 200       # 200 gói vaccine
NUM_PRODUCT = 500               # 500 sản phẩm

# Khách hàng & hội viên
NUM_CUSTOMER = 7000             # BẢNG LỚN 1
NUM_CUSTOMER_ACCOUNT_EXTRA = 0
NUM_MEMBERSHIP_HISTORY = 10000

# Nhân sự
NUM_STAFF = 800                 # 800 nhân viên cho 10 chi nhánh
NUM_VETERINARIAN = 400          # 400 bác sĩ thú y (sẽ min với NUM_STAFF nếu cần)

# Chi tiết sản phẩm
NUM_FOOD = 1500
NUM_MEDICINE = 2000
NUM_ACCESSORY = 1500

# Dịch vụ tại chi nhánh
NUM_BRANCH_SERVICE = 30         # 10 chi nhánh * 3 dịch vụ = max 30

# Liên kết vaccine - gói / chi nhánh
NUM_VACCINE_PACKAGE_ITEM = 3000
NUM_VACCINE_BRANCH = 3000

# Điều động nhân sự
NUM_TRANSFER_HISTORY = 20000

# Thú cưng & đặt lịch
NUM_PET = 10000
NUM_BOOKING = 40000             # BẢNG LỚN 2

# Khám & tiêm
NUM_MEDICAL_EXAMINATION = 20000
NUM_MEDICAL_EXAMINATION_TYPE = 30000
NUM_INOCULATION = 20000
NUM_VACCINE_INOCULATION = 70000       # BẢNG LỚN 3 (log tiêm lẻ)

# Hoá đơn & chi tiết hoá đơn
NUM_INVOICE = 70000                   # BẢNG LỚN 4
NUM_PRODUCT_INVOICE_DETAIL = 30000
NUM_MEDICAL_EXAM_INVOICE_DETAIL = 20000
NUM_INOCULATION_SINGLE_DETAIL = 20000
NUM_INOCULATION_PACKAGE_DETAIL = 5000
NUM_INOCULATION_PACKAGE_SHOT = 1000   # BẢNG LỚN 5 (tiêm theo gói)

# Đánh giá dịch vụ
NUM_FEEDBACK = 7000                   # BẢNG LỚN 6
NUM_STAFF_FEEDBACK = 7000             # BẢNG LỚN 7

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
    ('B10', N'PetCare Branch - Thừa Thiên Huế', N'90 Hùng Vương, TP Huế, Thừa Thiên Huế', '0234123456', 'active', '08:00', '21:00');""")

# ---- Service (fixed) ----
add("""INSERT INTO Service
    (service_id, service_name, service_description)
VALUES
    ('SV01', N'Khám bệnh', N'Dịch vụ khám sức khỏe thú cưng'),
    ('SV02', N'Tiêm phòng', N'Dịch vụ tiêm vaccine'),
    ('SV03', N'Bán hàng', N'Dịch vụ mua bán phụ kiện');""")

# ---- Membership (fixed) ----
add("""INSERT INTO Membership
    (membership_id, membership_type, achieve_threshold_year, retain_threshold_year)
VALUES
    ('MS01', N'Basic', 0, 0),
    ('MS02', N'Friendly', 5000000, 3000000),
    ('MS03', N'VIP', 12000000, 8000000);""")

# ---- Species (fixed) ----
add("""INSERT INTO Species
    (species_id, species_name, species_description)
VALUES
    ('SP01', N'Chó', N'Loài chó nhà'),
    ('SP02', N'Mèo', N'Loài mèo nhà'),
    ('SP03', N'Thỏ', N'Thỏ cảnh'),
    ('SP04', N'Chim', N'Vẹt, Yến phụng'),
    ('SP05', N'Chuột', N'Hamster');""")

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

add('')

# ===================== EXTRA DIMENSION ROWS (optional) =====================

# Extra Role rows
next_role_index = 7
for _ in range(NUM_ROLE_EXTRA):
    rid = f"R{next_role_index:02d}"
    role_ids.append(rid)
    next_role_index += 1
    add(f"INSERT INTO Role (role_id, role_name, role_code, role_description) VALUES ('{rid}', {sql_str('Vai trò phụ')}, 'ROLE_{rid}', {sql_str('Role sinh thêm')});")

# Extra Branch rows
next_branch_index = 11
for _ in range(NUM_BRANCH_EXTRA):
    bid = f"B{next_branch_index:02d}"
    branch_ids.append(bid)
    next_branch_index += 1
    name = f"PetCare Branch {bid}"
    addr = f"{random.randint(1,999)} Đường Tự Sinh, Quận {random.randint(1,12)}, TP HCM"
    phone = rand_phone(11)
    add(f"INSERT INTO Branch (branch_id, branch_name, address, phone_number, branch_status, open_time, close_time) VALUES ('{bid}', {sql_str(name)}, {sql_str(addr)}, '{phone}', 'active', '08:00', '21:00');")

# Extra Service rows
next_sv_index = 4
for _ in range(NUM_SERVICE_EXTRA):
    sid = f"SV{next_sv_index:02d}"
    service_ids.append(sid)
    next_sv_index += 1
    name = f"Dịch vụ {sid}"
    des = f"Dịch vụ phụ {sid}"
    add(f"INSERT INTO Service (service_id, service_name, service_description) VALUES ('{sid}', {sql_str(name)}, {sql_str(des)});")

# Extra Membership rows
next_ms_index = 4
for _ in range(NUM_MEMBERSHIP_EXTRA):
    mid = f"MS{next_ms_index:02d}"
    membership_ids.append(mid)
    next_ms_index += 1
    mtype = f"Level {next_ms_index}"
    add(f"INSERT INTO Membership (membership_id, membership_type, achieve_threshold_year, retain_threshold_year) VALUES ('{mid}', {sql_str(mtype)}, {random.randint(0,15000000)}, {random.randint(0,10000000)});")

# Extra Species rows
next_sp_index = 6
for _ in range(NUM_SPECIES_EXTRA):
    sid = f"SP{next_sp_index:02d}"
    species_ids.append(sid)
    next_sp_index += 1
    name = f"Loài {sid}"
    add(f"INSERT INTO Species (species_id, species_name, species_description) VALUES ('{sid}', {sql_str(name)}, {sql_str('Loài bổ sung')});")

# Extra Disease rows
next_d_index = 11
for _ in range(NUM_DISEASE_EXTRA):
    did = f"D{next_d_index:02d}"
    disease_ids.append(did)
    next_d_index += 1
    name = f"Bệnh {did}"
    add(f"INSERT INTO Disease (disease_id, disease_name, disease_description) VALUES ('{did}', {sql_str(name)}, {sql_str('Bệnh bổ sung')});")

# Extra ExaminationType rows
next_et_index = 11
for _ in range(NUM_EXAMTYPE_EXTRA):
    eid = f"ET{next_et_index:02d}"
    examtype_ids.append(eid)
    next_et_index += 1
    name = f"Dịch vụ khám {eid}"
    code = f"CODE{next_et_index}"
    price = random.randint(50000, 1500000)
    add(f"INSERT INTO ExaminationType (exam_type_id, exam_type_name, exam_type_code, exam_price) VALUES ('{eid}', {sql_str(name)}, '{code}', {price});")

add('')

# ===================== ACCOUNT, CUSTOMER, STAFF =====================

if NUM_ACCOUNT < NUM_STAFF + NUM_CUSTOMER:
    raise ValueError("NUM_ACCOUNT must be >= NUM_STAFF + NUM_CUSTOMER")

accounts = []
staff_account_ids = []
staff_account_role = {}  # map account_id -> role_id cho Staff
customer_account_ids = []

customer_role = 'R06'

account_id_counter = 1

# 1) Staff accounts cho bác sĩ (role R03)
num_vet_staff = min(NUM_VETERINARIAN, NUM_STAFF)
num_other_staff = NUM_STAFF - num_vet_staff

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

# 2) Staff accounts cho các role khác (R02, R04, R05)
other_staff_roles = ['R02', 'R04', 'R05']
for _ in range(num_other_staff):
    gender = random.choice(['Nam', 'Nữ'])
    dob = rand_date(1975, 2000)
    password = 'hashedpwd'
    email = rand_email(account_id_counter)
    role_id = random.choice(other_staff_roles)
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

# 3) Customer accounts (role R06)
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

# 4) Remaining accounts (admin/extra, role random)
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

add('-- Account')
add('SET IDENTITY_INSERT Account ON;')
for acc in accounts:
    add(
        "INSERT INTO Account (account_id, email, citizen_id_card, gender, date_of_birth, password, role_id) VALUES (" +
        f"{acc['account_id']}, {sql_str(acc['email'])}, '{acc['citizen_id_card']}', {sql_str(acc['gender'])}, {format_date(acc['dob'])}, {sql_str(acc['password'])}, '{acc['role_id']}');"
    )
add('SET IDENTITY_INSERT Account OFF;')
add('')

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

add('-- Customer')
add('SET IDENTITY_INSERT Customer ON;')
for c in customers:
    add(
        "INSERT INTO Customer (customer_id, full_name, phone_number, account_id) VALUES (" +
        f"{c['customer_id']}, {sql_str(c['full_name'])}, '{c['phone_number']}', {c['account_id']});"
    )
add('SET IDENTITY_INSERT Customer OFF;')
add('')

# CustomerAccount (match Customer.account_id)
customer_accounts = [{'account_id': c['account_id'], 'loyalty': random.randint(0, 1000)} for c in customers]

add('-- CustomerAccount')
for ca in customer_accounts:
    add(
        f"INSERT INTO CustomerAccount (account_id, loyalty) VALUES ({ca['account_id']}, {ca['loyalty']});"
    )
add('')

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
for r in membership_history_rows:
    add(
        "INSERT INTO MembershipHistory (membership_id, account_id, year) VALUES (" +
        f"'{r['membership_id']}', {r['account_id']}, {format_date(r['year'])});"
    )
add('')

# ===================== STAFF & VETERINARIAN =====================

staff_list = []
staff_id_counter = 1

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
for s in staff_list:
    if s['staff_id'] == 1 or random.random() < 0.3:
        s['manage_id'] = 'NULL'
    else:
        manager_id = random.randint(1, s['staff_id'] - 1)
        s['manage_id'] = str(manager_id)

add('-- Staff')
add('SET IDENTITY_INSERT Staff ON;')
for s in staff_list:
    add(
        "INSERT INTO Staff (staff_id, full_name, start_date, salary, years_of_experience, phone_number, manage_id, account_id) VALUES (" +
        f"{s['staff_id']}, {sql_str(s['full_name'])}, {format_date(s['start_date'])}, {s['salary']}, {s['years_of_experience']}, '{s['phone_number']}', {s['manage_id']}, {s['account_id']});"
    )
add('SET IDENTITY_INSERT Staff OFF;')
add('')

# Veterinarian: chỉ chọn Staff có role VET (R03)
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
for v in vets:
    add(
        "INSERT INTO Veterinarian (vet_id, degree, specialty) VALUES (" +
        f"{v['vet_id']}, {sql_str(v['degree'])}, {sql_str(v['specialty'])});"
    )
add('')

# ===================== VACCINE, VACCINEPACKAGE, PRODUCT & SUBTABLES =====================

# Vaccine
vaccine_ids = list(range(1, NUM_VACCINE + 1))
add('-- Vaccine')
add('SET IDENTITY_INSERT Vaccine ON;')
for vid in vaccine_ids:
    name = f"Vaccine {vid}"
    origin = random.choice(["VN", "EU", "US", "JP", "KR"])
    entry_date = rand_date(2023, 2025)
    expiry_date = entry_date + datetime.timedelta(days=random.randint(180, 730))
    unit_price = random.randint(100000, 800000)
    dosage = random.choice(["1ml", "2ml", "0.5ml"])
    add(
        "INSERT INTO Vaccine (vaccine_id, vaccine_name, origin, entry_date, expiry_date, unit_price, vaccine_dosage) VALUES (" +
        f"{vid}, {sql_str(name)}, {sql_str(origin)}, {format_date(entry_date)}, {format_date(expiry_date)}, {unit_price}, {sql_str(dosage)});"
    )
add('SET IDENTITY_INSERT Vaccine OFF;')
add('')

# VaccinePackage
vaccine_package_ids = [f"PK{i:03d}" for i in range(1, NUM_VACCINE_PACKAGE + 1)]
add('-- VaccinePackage')
for vpid in vaccine_package_ids:
    name = f"Gói vắc xin {vpid}"
    discount = round(random.uniform(0.05, 0.3), 2)
    add(
        "INSERT INTO VaccinePackage (vaccine_package_id, vaccine_package_name, vaccine_package_discount) VALUES (" +
        f"'{vpid}', {sql_str(name)}, {discount});"
    )
add('')

# Product
product_ids = list(range(1, NUM_PRODUCT + 1))
product_types = ['food', 'medicine', 'accessory']
product_type_map = {}
add('-- Product')
add('SET IDENTITY_INSERT Product ON;')
for pid in product_ids:
    ptype = random.choice(product_types)
    product_type_map[pid] = ptype
    name = f"Sản phẩm {pid}"
    price = random.randint(50000, 2000000)
    add(
        "INSERT INTO Product (product_id, product_name, product_price, product_type) VALUES (" +
        f"{pid}, {sql_str(name)}, {price}, {sql_str(ptype)});"
    )
add('SET IDENTITY_INSERT Product OFF;')
add('')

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
            # Food.weight là FLOAT trong DB → dùng số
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
for r in food_rows:
    add(
        "INSERT INTO Food (product_id, min_age, max_age, species, breed, weight, entry_date, expiry_date) VALUES (" +
        f"{r['product_id']}, {r['min_age']}, {r['max_age']}, {sql_str(r['species'])}, {sql_str(r['breed'])}, {r['weight']}, {format_date(r['entry_date'])}, {format_date(r['expiry_date'])});"
    )
add('')

add('-- Medicine')
for r in medicine_rows:
    add(
        "INSERT INTO Medicine (product_id, min_age, max_age, species, breed, origin, entry_date, expiry_date) VALUES (" +
        f"{r['product_id']}, {r['min_age']}, {r['max_age']}, {sql_str(r['species'])}, {sql_str(r['breed'])}, {sql_str(r['origin'])}, {format_date(r['entry_date'])}, {format_date(r['expiry_date'])});"
    )
add('')

add('-- Accessory')
for r in accessory_rows:
    add(
        "INSERT INTO Accessory (product_id, material, color, size) VALUES (" +
        f"{r['product_id']}, {sql_str(r['material'])}, {sql_str(r['color'])}, {sql_str(r['size'])});"
    )
add('')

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
for r in branchservice_rows:
    add(
        f"INSERT INTO BranchService (branch_id, service_id) VALUES ('{r['branch_id']}', '{r['service_id']}');"
    )
add('')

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
for r in vaccinepackageitem_rows:
    add(
        f"INSERT INTO VaccinePackageItem (vaccine_id, vaccine_package_id) VALUES ({r['vaccine_id']}, '{r['vaccine_package_id']}');"
    )
add('')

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
for r in vaccinebranch_rows:
    add(
        f"INSERT INTO VaccineBranch (vaccine_id, branch_id, stock) VALUES ({r['vaccine_id']}, '{r['branch_id']}', {r['stock']});"
    )
add('')

# TransferHistory
transfer_rows = []
staff_ids = [s['staff_id'] for s in staff_list]
for _ in range(NUM_TRANSFER_HISTORY):
    sid = random.choice(staff_ids)
    bid = random.choice(branch_ids)
    start = rand_date(2019, 2024)
    end = start + datetime.timedelta(days=random.randint(30, 365))
    transfer_rows.append({'staff_id': sid, 'branch_id': bid, 'start_date': start, 'end_date': end})

add('-- TransferHistory')
for r in transfer_rows:
    add(
        "INSERT INTO TransferHistory (staff_id, branch_id, start_date, end_date) VALUES (" +
        f"{r['staff_id']}, '{r['branch_id']}', {format_date(r['start_date'])}, {format_date(r['end_date'])});"
    )
add('')

# --- SPLIT POINT 1: hết phần base (dim + account + staff + product + transfer) ---
split1 = len(sql_lines)

# ===================== PET, BOOKING, MEDICAL / INOCULATION =====================

# Pet
pet_ids = list(range(1, NUM_PET + 1))
add('-- Pet')
add('SET IDENTITY_INSERT Pet ON;')
for pid in pet_ids:
    name = f"Pet {pid}"
    species_id = random.choice(species_ids)
    breed = random.choice(['Ta', 'Alaska', 'Poodle', 'Mèo ta', 'Anh lông ngắn'])
    dob = rand_date(2015, 2024)
    gender = random.choice(['Đực','Cái'])
    health = random.choice(['Khỏe', 'Yếu', 'Trung bình'])
    cust_id = random.choice(customer_id_list)
    add(
        "INSERT INTO Pet (pet_id, pet_name, species_id, breed, date_of_birth, gender, health_condition, customer_id) VALUES (" +
        f"{pid}, {sql_str(name)}, '{species_id}', {sql_str(breed)}, {format_date(dob)}, {sql_str(gender)}, {sql_str(health)}, {cust_id});"
    )
add('SET IDENTITY_INSERT Pet OFF;')
add('')

# Booking
booking_ids = list(range(1, NUM_BOOKING + 1))
booking_records = []
exam_booking_ids = []
inoc_booking_ids = []

add('-- Booking')
add('SET IDENTITY_INSERT Booking ON;')
for bid in booking_ids:
    bdate = rand_date(2023, 2025)
    btime = rand_time()
    status = random.choice(['pending','confirmed','completed','cancelled'])
    btype = random.choice(['exam','inoculation'])
    pet_id = random.choice(pet_ids)
    branch_id = random.choice(branch_ids)
    booking_records.append({'booking_id': bid, 'type': btype})
    if btype == 'exam':
        exam_booking_ids.append(bid)
    else:
        inoc_booking_ids.append(bid)
    add(
        "INSERT INTO Booking (booking_id, booking_date, booking_time, booking_status, booking_type, pet_id, branch_id) VALUES (" +
        f"{bid}, {format_date(bdate)}, {btime}, {sql_str(status)}, {sql_str(btype)}, {pet_id}, '{branch_id}');"
    )
add('SET IDENTITY_INSERT Booking OFF;')
add('')

# MedicalExamination
med_exam_rows = []
target_me = min(NUM_MEDICAL_EXAMINATION, len(exam_booking_ids))
chosen_exam_bookings = random.sample(exam_booking_ids, target_me) if exam_booking_ids else []
for bk_id in chosen_exam_bookings:
    symptom = random.choice(['Ho', 'Sốt', 'Nôn mửa', 'Tiêu chảy', 'Biếng ăn'])
    next_app = rand_date(2024, 2025)
    level = random.choice(['nhẹ','vừa','nặng'])
    disease_id = random.choice(disease_ids)
    staff_id = random.choice(staff_ids)
    med_exam_rows.append({
        'booking_id': bk_id,
        'symptom_description': symptom,
        'next_appointment': next_app,
        'level': level,
        'disease_id': disease_id,
        'staff_id': staff_id
    })

add('-- MedicalExamination')
for r in med_exam_rows:
    add(
        "INSERT INTO MedicalExamination (booking_id, symptom_description, next_appointment, level, disease_id, staff_id) VALUES (" +
        f"{r['booking_id']}, {sql_str(r['symptom_description'])}, {format_date(r['next_appointment'])}, {sql_str(r['level'])}, '{r['disease_id']}', {r['staff_id']});"
    )
add('')

# MedicalExaminationType
met_rows = []
met_pairs = set()
target_met = min(NUM_MEDICAL_EXAMINATION_TYPE, len(med_exam_rows) * len(examtype_ids))
while len(met_rows) < target_met and med_exam_rows:
    me = random.choice(med_exam_rows)
    exam_type_id = random.choice(examtype_ids)
    key = (me['booking_id'], exam_type_id)
    if key in met_pairs:
        continue
    met_pairs.add(key)
    met_rows.append({'booking_id': me['booking_id'], 'exam_type_id': exam_type_id})

add('-- MedicalExaminationType')
for r in met_rows:
    add(
        f"INSERT INTO MedicalExaminationType (booking_id, exam_type_id) VALUES ({r['booking_id']}, '{r['exam_type_id']}');"
    )
add('')

# Inoculation
inoc_rows = []
target_inoc = min(NUM_INOCULATION, len(inoc_booking_ids))
chosen_inoc_bookings = random.sample(inoc_booking_ids, target_inoc) if inoc_booking_ids else []
for bk_id in chosen_inoc_bookings:
    staff_id = random.choice(staff_ids)
    inoc_rows.append({'booking_id': bk_id, 'staff_id': staff_id})

add('-- Inoculation')
for r in inoc_rows:
    add(
        f"INSERT INTO Inoculation (booking_id, staff_id) VALUES ({r['booking_id']}, {r['staff_id']});"
    )
add('')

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
for r in vi_rows:
    add(
        f"INSERT INTO VaccineInoculation (booking_id, vaccine_id) VALUES ({r['booking_id']}, {r['vaccine_id']});"
    )
add('')

# --- SPLIT POINT 2: hết phần pet + booking + medical + inoculation ---
split2 = len(sql_lines)

# ===================== INVOICE & DETAIL TABLES =====================

invoice_ids = list(range(1, NUM_INVOICE + 1))
invoice_records = []

add('-- Invoice')
add('SET IDENTITY_INSERT Invoice ON;')
for iid in invoice_ids:
    created_at = rand_datetime(2023, 2025)
    payment_method = random.choice(['cash','card'])
    invoice_status = random.choice(['paid','pending','cancelled'])
    total_price = random.randint(50000, 5000000)
    # LƯU Ý: nếu dùng 'package' cần sửa CHECK trong DDL
    invoice_type = random.choices(['exam','inoculation','product','package'], weights=[3,3,3,1])[0]
    customer_id = random.choice(customer_id_list)
    staff_id = random.choice(staff_ids)
    branch_id = random.choice(branch_ids)
    invoice_records.append({
        'invoice_id': iid,
        'type': invoice_type
    })
    add(
        "INSERT INTO Invoice (invoice_id, created_at, payment_method, invoice_status, total_price, invoice_type, customer_id, staff_id, branch_id) VALUES (" +
        f"{iid}, {format_datetime(created_at)}, {sql_str(payment_method)}, {sql_str(invoice_status)}, {total_price}, {sql_str(invoice_type)}, {customer_id}, {staff_id}, '{branch_id}');"
    )
add('SET IDENTITY_INSERT Invoice OFF;')
add('')

exam_invoice_ids = [r['invoice_id'] for r in invoice_records if r['type'] == 'exam']
inoc_invoice_ids = [r['invoice_id'] for r in invoice_records if r['type'] == 'inoculation']
product_invoice_ids = [r['invoice_id'] for r in invoice_records if r['type'] == 'product']
package_invoice_ids = [r['invoice_id'] for r in invoice_records if r['type'] == 'package']

# ProductInvoiceDetail
pid_rows = []
invoice_line_no = {iid: 0 for iid in invoice_ids}
for iid in product_invoice_ids:
    if len(pid_rows) >= NUM_PRODUCT_INVOICE_DETAIL:
        break
    lines = random.randint(1, 3)
    for _ in range(lines):
        if len(pid_rows) >= NUM_PRODUCT_INVOICE_DETAIL:
            break
        invoice_line_no[iid] += 1
        no = invoice_line_no[iid]
        prod = random.choice(product_ids)
        qty = random.randint(1, 5)
        pid_rows.append({'invoice_id': iid, 'no': no, 'product_id': prod, 'quantity': qty})

add('-- ProductInvoiceDetail')
for r in pid_rows:
    add(
        "INSERT INTO ProductInvoiceDetail (invoice_id, no, product_id, quantity) VALUES (" +
        f"{r['invoice_id']}, {r['no']}, {r['product_id']}, {r['quantity']});"
    )
add('')

# MedicalExaminationInvoiceDetail
meid_rows = []
for iid in exam_invoice_ids:
    if len(meid_rows) >= NUM_MEDICAL_EXAM_INVOICE_DETAIL:
        break
    lines = random.randint(1, 3)
    for _ in range(lines):
        if len(meid_rows) >= NUM_MEDICAL_EXAM_INVOICE_DETAIL:
            break
        invoice_line_no[iid] += 1
        no = invoice_line_no[iid]
        exam_type_id = random.choice(examtype_ids)
        meid_rows.append({'invoice_id': iid, 'no': no, 'exam_type_id': exam_type_id})

add('-- MedicalExaminationInvoiceDetail')
for r in meid_rows:
    add(
        "INSERT INTO MedicalExaminationInvoiceDetail (invoice_id, no, exam_type_id) VALUES (" +
        f"{r['invoice_id']}, {r['no']}, '{r['exam_type_id']}');"
    )
add('')

# InoculationSingleDetail
isd_rows = []
for iid in inoc_invoice_ids:
    if len(isd_rows) >= NUM_INOCULATION_SINGLE_DETAIL:
        break
    lines = random.randint(1, 3)
    for _ in range(lines):
        if len(isd_rows) >= NUM_INOCULATION_SINGLE_DETAIL:
            break
        invoice_line_no[iid] += 1
        no = invoice_line_no[iid]
        vid = random.choice(vaccine_ids)
        isd_rows.append({'invoice_id': iid, 'no': no, 'vaccine_id': vid})

add('-- InoculationSingleDetail')
for r in isd_rows:
    add(
        "INSERT INTO InoculationSingleDetail (invoice_id, no, vaccine_id) VALUES (" +
        f"{r['invoice_id']}, {r['no']}, {r['vaccine_id']});"
    )
add('')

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
for r in ipd_rows:
    add(
        "INSERT INTO InoculationPackageDetail (invoice_id, no, vaccine_package_id) VALUES (" +
        f"{r['invoice_id']}, {r['no']}, '{r['vaccine_package_id']}');"
    )
add('')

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
    ips_rows.append({
        'invoice_id': d['invoice_id'],
        'no': d['no'],
        'vaccine_package_id': d['vaccine_package_id'],
        'vaccine_id': vid,
        'pet_id': pet_id
    })

add('-- InoculationPackageShot')
for r in ips_rows:
    add(
        "INSERT INTO InoculationPackageShot (invoice_id, no, vaccine_package_id, vaccine_id, pet_id) VALUES (" +
        f"{r['invoice_id']}, {r['no']}, '{r['vaccine_package_id']}', {r['vaccine_id']}, {r['pet_id']});"
    )
add('')

# ===================== FEEDBACK & STAFFFEEDBACK =====================

feedback_ids = list(range(1, NUM_FEEDBACK + 1))
feedback_rows = []

add('-- Feedback')
add('SET IDENTITY_INSERT Feedback ON;')
for fid in feedback_ids:
    service_quality = random.randint(1, 5)
    overall_satisfaction = random.randint(1, 5)
    comment = random.choice([
        'Dịch vụ tốt', 'Bình thường', 'Cần cải thiện', 'Rất hài lòng', 'Không hài lòng'
    ])
    created_at = rand_datetime(2023, 2025)
    invoice_id = random.choice(invoice_ids)
    feedback_rows.append({'feedback_id': fid, 'invoice_id': invoice_id})
    add(
        "INSERT INTO Feedback (feedback_id, service_quality, overall_satisfaction, comment, created_at, invoice_id) VALUES (" +
        f"{fid}, {service_quality}, {overall_satisfaction}, {sql_str(comment)}, {format_datetime(created_at)}, {invoice_id});"
    )
add('SET IDENTITY_INSERT Feedback OFF;')
add('')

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
for r in sf_rows:
    add(
        "INSERT INTO StaffFeedback (feedback_id, staff_id, staff_attitude_score) VALUES (" +
        f"{r['feedback_id']}, {r['staff_id']}, {r['score']});"
    )
add('')

# ===================== OUTPUT =====================

# File 1: base (dimension + account + staff + vaccine/product + transfer)
with open("petcarex_seed_01_base.sql", "w", encoding="utf-8") as f:
    f.write("\n".join(sql_lines[:split1]))

# File 2: pet + booking + medical + inoculation
with open("petcarex_seed_02_booking_medical.sql", "w", encoding="utf-8") as f:
    f.write("USE PetCareX;\nGO\n\n")
    f.write("\n".join(sql_lines[split1:split2]))

# File 3: invoice + detail + feedback
with open("petcarex_seed_03_invoice_feedback.sql", "w", encoding="utf-8") as f:
    f.write("USE PetCareX;\nGO\n\n")
    f.write("\n".join(sql_lines[split2:]))
