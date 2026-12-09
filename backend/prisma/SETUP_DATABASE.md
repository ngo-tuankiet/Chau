# 🚀 Hướng dẫn tạo lại Database từ đầu

## Bước 1: Drop database cũ (nếu có)

**Mở MySQL và chạy:**
```sql
DROP DATABASE IF EXISTS hotel_management_system;
CREATE DATABASE hotel_management_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

**Hoặc dùng PowerShell:**
```powershell
mysql -u root -p -e "DROP DATABASE IF EXISTS hotel_management_system; CREATE DATABASE hotel_management_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

---

## Bước 2: Generate Prisma Client

```bash
cd backend
npm run db:generate
```

---

## Bước 3: Push schema lên database

```bash
npm run db:push
```

Lệnh này sẽ:
- ✅ Tạo tất cả tables
- ✅ Tạo indexes
- ✅ Tạo foreign keys
- ✅ Tạo enums

---

## Bước 4: Seed dữ liệu mẫu

```bash
npm run db:seed
```

Lệnh này sẽ tạo:
- ✅ 4 users (1 admin, 2 users, 1 guest)
- ✅ 4 room types (Standard, Deluxe, Suite, Family)
- ✅ 29 rooms
- ✅ 5 services
- ✅ 4 promotions
- ✅ 2 orders
- ✅ 3 bookings
- ✅ 8 room images
- ✅ Booking history
- ✅ Payment transactions

---

## ✨ Hoặc chạy 1 lệnh duy nhất

**Nếu muốn reset và seed lại từ đầu:**
```bash
npm run db:reset
```

⚠️ **Cảnh báo**: Lệnh này sẽ xóa toàn bộ dữ liệu!

---

## 🔍 Kiểm tra kết quả

**Mở Prisma Studio để xem dữ liệu:**
```bash
npm run db:studio
```

Browser sẽ mở tại: http://localhost:5555

---

## 🔑 Tài khoản test

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@hotel.com | 123456 |
| User | nguyenvana@gmail.com | 123456 |
| User | tranthib@gmail.com | 123456 |
| Guest | levanc@gmail.com | (không có password) |

---

## 📊 Dữ liệu mẫu chi tiết

### Room Types
1. **Standard** - 800k/đêm - 10 phòng (101-110)
2. **Deluxe** - 1.5M/đêm - 8 phòng (201-208)
3. **Suite** - 2.5M/đêm - 5 phòng (301-305)
4. **Family** - 2M/đêm - 6 phòng (401-406)

### Services
1. WiFi miễn phí - 0đ (included)
2. Bữa sáng buffet - 150k
3. Đưa đón sân bay - 500k
4. Spa & Massage - 350k
5. Giặt là - 100k

### Promotions
1. **NEWCUSTOMER** - Giảm 10% cho khách mới
2. **SUMMER2025** - Giảm 500k cho đơn > 3M
3. **VIP2025** - Giảm 15% cho VIP
4. **FREESPA** - Tặng Spa khi đặt Suite

### Bookings
1. User1 đặt Standard (101) - 01-03/12 - Confirmed
2. User2 đặt Deluxe (201) - 15-18/12 - Pending
3. Guest đặt Suite (301) - 20-22/12 - Pending (hold 20 phút)

---

## ❓ Troubleshooting

### Lỗi: "Can't connect to MySQL server"
```bash
# Kiểm tra MySQL đang chạy
mysql -u root -p -e "SELECT 1;"
```

### Lỗi: "Access denied for user 'root'"
Kiểm tra lại password trong file `.env`:
```
DATABASE_URL="mysql://root:YOUR_PASSWORD@127.0.0.1:3306/hotel_management_system"
```

### Lỗi: "Foreign key constraint fails"
```bash
# Xóa database và tạo lại từ đầu
mysql -u root -p -e "DROP DATABASE hotel_management_system; CREATE DATABASE hotel_management_system;"
npm run db:push
npm run db:seed
```

### Lỗi khi seed: "Unique constraint failed"
```bash
# Chạy seed lại từ đầu (seed.js tự động xóa dữ liệu cũ)
npm run db:seed
```

---

## 🎯 Next Steps

Sau khi seed xong:

1. ✅ Mở Prisma Studio kiểm tra dữ liệu
2. ✅ Start backend server: `npm run dev`
3. ✅ Test API với Postman hoặc frontend
4. ✅ Login với tài khoản admin/user để test

---

## 📝 Notes

- Dữ liệu seed được thiết kế để test đầy đủ các chức năng
- Có đủ các trường hợp: confirmed, pending, cancelled bookings
- Có cả guest booking (không cần login)
- Payment transactions hỗ trợ test partial payment
- Booking history tracking tất cả thay đổi trạng thái

Chúc bạn code vui vẻ! 🎉
