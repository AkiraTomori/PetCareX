# PetCareX

PetCareX là hệ thống quản lý phòng khám thú cưng, gồm:
- Kênh client: đăng ký/đăng nhập, đặt lịch khám, đặt lịch tiêm, mua sản phẩm, quản lý hồ sơ cá nhân và thú cưng.
- Kênh admin: quản lý lịch hẹn, chi nhánh, nhân sự, vaccine, sản phẩm, khách hàng, hóa đơn, doanh thu và thống kê vận hành.

Ứng dụng được xây dựng theo mô hình Node.js + Express + SQL Server, giao diện render bằng Pug.

## 1. Công nghệ sử dụng

- Backend: Node.js, Express
- View engine: Pug
- Database: Microsoft SQL Server
- Database driver: mssql
- Authentication: JWT + cookie-parser
- Password hashing: bcryptjs
- Date handling: moment
- Dev tool: nodemon
- Environment config: dotenv

## 2. Chức năng chính

### Client
- Đăng ký/đăng nhập/đăng xuất tài khoản.
- Đặt lịch khám bệnh.
- Đặt lịch tiêm phòng (mũi lẻ hoặc theo gói).
- Mua sản phẩm.
- Quản lý hồ sơ người dùng và thú cưng.

### Admin
- Dashboard tổng quan.
- Quản lý booking và hồ sơ khám bệnh.
- Quản lý chi nhánh, dịch vụ, nhân sự, vaccine, sản phẩm.
- Quản lý hóa đơn, doanh thu, hiệu suất nhân viên, thống kê khách hàng.
- Quản trị tài khoản nhân sự và thiết lập hệ thống.

## 3. Cấu trúc dự án

```text
PetCareX/
├─ config/                 # Cấu hình DB, biến dùng chung
├─ controllers/            # Xử lý nghiệp vụ cho admin/client
├─ middleware/             # Xác thực JWT, user context, kiểm tra trạng thái dịch vụ
├─ models/                 # Truy cập DB (chủ yếu qua stored procedures)
├─ routes/                 # Định tuyến admin/client
├─ scripts/                # SQL khởi tạo schema, dữ liệu, procedure, trigger, index
├─ views/                  # Giao diện Pug cho admin/client
├─ public/                 # CSS/JS/images tĩnh
├─ docker-compose.yml      # SQL Server container
├─ index.js                # Entry point server Express
└─ generate_petcarex.py    # Script sinh dữ liệu mẫu lớn
```

## 4. Yêu cầu hệ thống

- Node.js >= 18
- npm >= 9
- SQL Server 2019+ (khuyến nghị dùng SQL Server 2022 qua Docker)
- Docker Desktop (nếu chạy DB bằng container)

## 5. Cấu hình môi trường

Tạo file `.env` ở thư mục gốc:

```env
DB_USER=sa
DB_PASSWORD=yourStrong(!)Password
DB_SERVER=localhost
DB_PORT=1433
DB_DATABASE=PetCareX
JWT_SECRET=your_super_secret_key
```

Lưu ý:
- Nếu dùng `docker-compose.yml` mặc định, `DB_PASSWORD` phải trùng `SA_PASSWORD`.
- Ứng dụng đang chạy mặc định ở cổng `5000`.

## 6. Khởi tạo database

Bạn có thể chọn 1 trong 2 cách seed dữ liệu sau (không chạy chồng cả hai bộ dữ liệu).

### Cách A: Dữ liệu nền trong thư mục scripts

Thứ tự chạy SQL khuyến nghị:
1. `scripts/init.sql`
2. `scripts/data.sql`
3. Toàn bộ file trong `scripts/store_procedure/`
4. `scripts/trigger/trigger.sql`
5. `scripts/index/index.sql` (tối ưu hiệu năng, có thể chạy sau)

### Cách B: Dữ liệu mẫu lớn (3 file seed)

Thứ tự chạy SQL khuyến nghị:
1. `scripts/init.sql`
2. `petcarex_seed_01_base.sql`
3. `petcarex_seed_02_booking_medical.sql`
4. `petcarex_seed_03_invoice_feedback.sql`
5. Toàn bộ file trong `scripts/store_procedure/`
6. `scripts/trigger/trigger.sql`
7. `scripts/index/index.sql` (tùy chọn)

## 7. Chạy dự án local

### Bước 1: Cài dependencies

```bash
npm install
```

### Bước 2: Khởi động SQL Server bằng Docker (nếu cần)

```bash
docker compose up -d
```

### Bước 3: Chạy ứng dụng

```bash
npm start
```

Ứng dụng sẽ chạy tại:
- Client: `http://localhost:5000/`
- Admin: `http://localhost:5000/admin`

## 8. Routing chính

- Client routes mount tại `/`
	- Ví dụ: `/account/login`, `/service`, `/profile`
- Admin routes mount tại `/{pathAdmin}` với `pathAdmin = admin`
	- Ví dụ: `/admin/dashboard`, `/admin/booking`, `/admin/manage-product`

Đa số route admin yêu cầu xác thực token và role khác `CUSTOMER`.

## 9. Scripts npm

- `npm start`: chạy `nodemon index.js --ext js,pug,json`
- `npm test`: placeholder mặc định, chưa có test thực thi

## 10. Ghi chú vận hành

- Lớp model gọi nhiều stored procedure; thiếu procedure sẽ gây lỗi runtime.
- Trigger xử lý tự động cập nhật loyalty, tồn kho, tổng tiền hóa đơn sau khi trạng thái hóa đơn thay đổi.
- Nếu cần dữ liệu benchmark lớn, dùng `generate_petcarex.py` để tạo script seed.