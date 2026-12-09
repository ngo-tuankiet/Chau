# Hệ thống Quản lý Khách sạn (DATN)

Dự án gồm 2 phần chạy localhost:
- `backend/`: Node.js + Express + Prisma + MySQL (cổng mặc định `3000`)
- `frontend/`: Nuxt 3 + Tailwind CSS + Pinia (cổng mặc định `3001`)

---

## 1. Yêu cầu môi trường
- Node.js (khuyến nghị v18+ hoặc v20+)
- MySQL Server 8.0+

---

## 2. Cài đặt Database (MySQL)

### Cách A: Import từ file dump SQL (nếu dùng dữ liệu đầy đủ của nhóm)
1. Tạo database trống trong MySQL:
   ```sql
   CREATE DATABASE IF NOT EXISTS hotel_management_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
2. Import file `database/hotel_management_system.sql`:
   ```bash
   mysql -u root -p hotel_management_system < database/hotel_management_system.sql
   ```

### Cách B: Tạo mới bằng Prisma + dữ liệu mẫu (`seed.js`)
Xem chi tiết trong [backend/prisma/SETUP_DATABASE.md](backend/prisma/SETUP_DATABASE.md):
```bash
cd backend
npm install
npm run db:generate
npm run db:push
npm run db:seed
```

---

## 3. Cấu hình và chạy Backend (`http://localhost:3000`)

```bash
cd backend
npm install
cp .env.example .env
```
Sau đó mở `backend/.env` điền thông tin MySQL (`DATABASE_URL`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, ...) và các key cần thiết (`JWT_SECRET`, Gmail, PayOS).

Chạy backend ở chế độ dev:
```bash
npm run db:generate
npm run dev
```

---

## 4. Cấu hình và chạy Frontend (`http://localhost:3001`)

Mở terminal mới:
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Truy cập: `http://localhost:3001`
