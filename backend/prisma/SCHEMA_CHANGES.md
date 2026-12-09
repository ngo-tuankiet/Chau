# 📋 Tóm tắt các thay đổi Prisma Schema

## 🎯 Mục tiêu
Tối ưu hóa quan hệ database và bổ sung logic nghiệp vụ cho hệ thống quản lý khách sạn.

---

## ✅ CÁC THAY ĐỔI ĐÃ THỰC HIỆN

### 1️⃣ **Loại bỏ Index không cần thiết**
- ❌ Xóa tất cả `@@index` thủ công
- ✅ **Lý do**: Prisma tự động tạo index cho các foreign key
- ✅ **Lợi ích**: Giảm độ phức tạp schema, dễ bảo trì hơn

**Các bảng bị ảnh hưởng:**
- `booking_groups`
- `booking_services`
- `bookings`
- `user_promotions`
- `room_promotions`
- `room_type_images`
- `rooms`

---

### 2️⃣ **Thêm onDelete Behaviors cho tất cả Relations**

#### **Cascade (Xóa liên tục)**
Khi xóa parent, tự động xóa tất cả child records:

```prisma
booking_groups → bookings (onDelete: Cascade)
bookings → booking_services (onDelete: Cascade)
bookings → booking_history (onDelete: Cascade)
room_types → room_services (onDelete: Cascade)
room_types → room_type_images (onDelete: Cascade)
room_types → room_promotions (onDelete: Cascade)
rooms → room_hold (onDelete: Cascade)
users → booking_groups (onDelete: Cascade)
users → user_promotions (onDelete: Cascade)
promotions → user_promotions (onDelete: Cascade)
promotions → room_promotions (onDelete: Cascade)
orders → payment_transactions (onDelete: Cascade)
```

**✅ Lợi ích**: Tự động dọn dẹp dữ liệu khi xóa, đảm bảo data integrity

#### **Restrict (Ngăn chặn xóa)**
Không cho phép xóa nếu còn dữ liệu liên quan:

```prisma
rooms → room_types (onDelete: Restrict)
bookings → rooms (onDelete: Restrict)
booking_services → services (onDelete: Restrict)
room_services → services (onDelete: Restrict)
orders → users (onDelete: Restrict)
```

**✅ Lợi ích**: Bảo vệ dữ liệu quan trọng (room types, services, users có orders)

#### **SetNull (Set NULL khi xóa)**
Khi xóa parent, set foreign key thành NULL:

```prisma
bookings → users (onDelete: SetNull)
bookings → promotions (onDelete: SetNull)
bookings → booking_groups (onDelete: SetNull)
bookings → orders (onDelete: SetNull)
room_hold → users (onDelete: SetNull)
user_promotions → user_conditions (onDelete: SetNull)
booking_history → users (onDelete: SetNull)
```

**✅ Lợi ích**: Giữ lại booking history ngay cả khi user/promotion bị xóa

---

### 3️⃣ **Sửa model `promotions`**

#### ❌ Trước:
```prisma
promotion_type_id Int  // Foreign key không có bảng tham chiếu
@@index([promotion_type_id])
```

#### ✅ Sau:
```prisma
promotion_type promotion_type @default(percentage)
```

**Thêm enum mới:**
```prisma
enum promotion_type {
  percentage      // Giảm theo phần trăm (10%, 20%)
  fixed_amount    // Giảm số tiền cố định (100k, 500k)
  free_service    // Tặng dịch vụ miễn phí
}
```

**✅ Lợi ích**: 
- Không cần bảng `promotion_types` riêng
- Kiểm soát giá trị chặt chẽ hơn
- Dễ validate logic nghiệp vụ

---

### 4️⃣ **Sửa model `rooms`**

#### ❌ Trước:
```prisma
hold_expired_at DateTime? @db.DateTime(6)
hold_by         Int?
```

#### ✅ Sau:
```prisma
// Xóa 2 field trên, sử dụng bảng room_hold thay thế
```

**✅ Lợi ích**:
- Tránh trùng lặp logic hold phòng
- Dữ liệu hold được quản lý tập trung qua bảng `room_hold`
- Dễ tracking lịch sử hold

---

### 5️⃣ **Sửa model `room_hold`**

#### ❌ Trước:
```prisma
room_id        Int?      // Nullable
check_in_date  DateTime? // Nullable
check_out_date DateTime? // Nullable
expired_at     DateTime? // Nullable
```

#### ✅ Sau:
```prisma
room_id        Int       // Required
check_in_date  DateTime  // Required
check_out_date DateTime  // Required
expired_at     DateTime  // Required
created_at     DateTime? @default(now())
```

**✅ Lợi ích**:
- Đảm bảo data integrity (không có hold phòng thiếu thông tin)
- Thêm `created_at` để tracking
- Tránh lỗi runtime khi access các field này

---

### 6️⃣ **Thêm Unique Constraint cho `room_services`**

#### ✅ Sau:
```prisma
@@unique([room_type_id, service_id])
```

**✅ Lợi ích**:
- Tránh thêm trùng service cho cùng 1 room type
- Đảm bảo mỗi service chỉ xuất hiện 1 lần cho mỗi room type

---

### 7️⃣ **Xóa map names không cần thiết**

#### ❌ Trước:
```prisma
@@unique([room_type_id, promotion_id], map: "unique_room_promotion")
@@index([promotion_id], map: "promotion_id")
```

#### ✅ Sau:
```prisma
@@unique([room_type_id, promotion_id])
// Không có index thừa
```

**✅ Lợi ích**: Schema sạch hơn, dễ đọc hơn

---

## ➕ THÊM 2 BẢNG MỚI CHO LOGIC NGHIỆP VỤ

### 8️⃣ **Bảng `booking_history`** - Audit Trail

```prisma
model booking_history {
  history_id     Int                      @id @default(autoincrement())
  booking_id     Int
  old_status     bookings_booking_status?
  new_status     bookings_booking_status
  changed_by     Int?
  change_reason  String?                  @db.Text
  created_at     DateTime                 @default(now())

  booking         bookings @relation(...)
  changed_by_user users?   @relation(...)
}
```

**✅ Chức năng:**
- Lưu lịch sử mỗi lần thay đổi trạng thái booking
- Tracking ai là người thay đổi
- Ghi lý do thay đổi (nếu có)

**✅ Use cases:**
- Admin xem ai đã cancel/confirm booking
- Audit log để kiểm tra sai sót
- Báo cáo thống kê về luồng booking

**✅ Ví dụ dữ liệu:**
| booking_id | old_status | new_status | changed_by | change_reason |
|------------|------------|------------|------------|---------------|
| 1 | null | pending | 5 | Customer đặt phòng |
| 1 | pending | confirmed | 2 | Admin xác nhận |
| 1 | confirmed | cancelled | 5 | Khách hủy vì lý do cá nhân |

---

### 9️⃣ **Bảng `payment_transactions`** - Lịch sử thanh toán

```prisma
model payment_transactions {
  transaction_id     Int                         @id @default(autoincrement())
  order_id           Int
  transaction_code   String                      @unique
  amount             Decimal                     @db.Decimal(10, 2)
  payment_method     orders_payment_method
  transaction_status payment_transaction_status  @default(pending)
  payment_gateway    String?                     // PayOS, VNPay, Momo
  gateway_response   String?                     @db.Text
  paid_at            DateTime?
  created_at         DateTime                    @default(now())

  order orders @relation(...)
}
```

**✅ Chức năng:**
- Lưu từng lần giao dịch thanh toán
- Hỗ trợ partial payment (thanh toán từng phần)
- Lưu response từ payment gateway

**✅ Use cases:**
- Khách thanh toán 50% trước, 50% sau → 2 transactions
- Thanh toán thất bại → retry → tạo transaction mới
- Refund tiền → tạo transaction với status "refunded"
- Debug lỗi payment gateway (check gateway_response)

**✅ Ví dụ dữ liệu:**
| order_id | transaction_code | amount | status | payment_gateway | paid_at |
|----------|------------------|--------|--------|-----------------|---------|
| 1 | TXN001 | 500000 | success | PayOS | 2025-01-10 10:30 |
| 1 | TXN002 | 500000 | pending | PayOS | null |
| 2 | TXN003 | 1000000 | failed | VNPay | null |
| 2 | TXN004 | 1000000 | success | VNPay | 2025-01-10 11:00 |

**✅ Enum mới:**
```prisma
enum payment_transaction_status {
  pending   // Đang chờ xử lý
  success   // Thành công
  failed    // Thất bại
  refunded  // Đã hoàn tiền
}
```

---

## 🔗 SƠ ĐỒ QUAN HỆ CHÍNH

### **User & Booking Flow:**
```
users (1) ─────> (n) bookings
  │                    │
  │                    ├──> (n) booking_services
  │                    ├──> (n) booking_history
  │                    └──> (1) rooms
  │
  ├─────> (n) booking_groups
  │              │
  │              └──> (n) bookings
  │
  ├─────> (n) orders
  │              │
  │              ├──> (n) bookings
  │              └──> (n) payment_transactions
  │
  └─────> (n) room_hold
```

### **Room Management:**
```
room_types (1) ─────> (n) rooms
     │                     │
     │                     ├──> (n) bookings
     │                     └──> (n) room_hold
     │
     ├──> (n) room_type_images
     ├──> (n) room_services (m-n với services)
     └──> (n) room_promotions (m-n với promotions)
```

### **Promotion System:**
```
promotions (n) <────> (n) users (qua user_promotions)
     │
     ├──> (n) room_promotions
     └──> (n) bookings
```

---

## 📊 THỐNG KÊ THAY ĐỔI

| Loại thay đổi | Số lượng |
|---------------|----------|
| Xóa @@index | 7 |
| Thêm onDelete | 23 |
| Sửa field type | 4 (promotions, room_hold) |
| Xóa field trùng | 2 (rooms) |
| Thêm unique constraint | 1 (room_services) |
| Thêm model mới | 2 (booking_history, payment_transactions) |
| Thêm enum mới | 2 (payment_transaction_status, promotion_type) |

---

## 🚀 HƯỚNG DẪN MIGRATE

### **Bước 1: Backup database**
```bash
mysqldump -u root -p hotel_db > backup_before_migrate.sql
```

### **Bước 2: Generate Prisma Client mới**
```bash
cd backend
npm run db:generate
```

### **Bước 3: Tạo migration**
```bash
npm run db:migrate -- --name "optimize_relations_and_add_audit_tables"
```

### **Bước 4: Kiểm tra migration**
- Review file migration trong `prisma/migrations/`
- Đảm bảo không mất dữ liệu quan trọng

### **Bước 5: Apply migration**
```bash
npm run db:push
```

### **Bước 6: Verify**
```bash
npm run db:studio
```
Kiểm tra:
- ✅ Các bảng mới đã được tạo
- ✅ Các constraint đã được thêm
- ✅ Dữ liệu cũ không bị mất

---

## ⚠️ LƯU Ý QUAN TRỌNG

### **1. Dữ liệu hiện tại trong bảng `promotions`**
- Field `promotion_type_id` (Int) sẽ bị xóa
- Cần migrate data sang enum `promotion_type`
- **Khuyến nghị**: Backup và map giá trị trước khi migrate

### **2. Dữ liệu trong bảng `rooms`**
- Field `hold_expired_at` và `hold_by` sẽ bị xóa
- Nếu có dữ liệu, cần migrate sang bảng `room_hold`

### **3. onDelete Cascade**
- Cẩn thận khi xóa `room_types` → sẽ xóa tất cả rooms liên quan
- Cẩn thận khi xóa `users` có `booking_groups` → cascade delete

### **4. Null fields trong `room_hold`**
- Field `room_id`, `check_in_date`, `check_out_date`, `expired_at` giờ bắt buộc
- Cần update hoặc xóa các records có NULL trước khi migrate

---

## 🎯 LỢI ÍCH TỔNG QUAN

✅ **Data Integrity**: onDelete behaviors đảm bảo không có orphan records  
✅ **Audit Trail**: Tracking đầy đủ thay đổi booking và thanh toán  
✅ **Flexibility**: Hỗ trợ partial payment, refund  
✅ **Maintainability**: Schema sạch hơn, dễ hiểu hơn  
✅ **Type Safety**: Enum thay vì magic numbers  
✅ **Performance**: Unique constraints ngăn duplicate queries  

---

## 📞 CONTACT

Nếu có vấn đề trong quá trình migrate, liên hệ team để được hỗ trợ.

**Ngày tạo**: 2025-11-13  
**Version**: 2.0  
**Status**: ✅ Ready for Migration
