# Hotel Management System Frontend

Frontend application cho hệ thống quản lý khách sạn, được xây dựng bằng Nuxt.js 3.

## 🚀 Bắt đầu

### Cài đặt dependencies

```bash
npm install
```

### Chạy development server

```bash
npm run dev
```

Server sẽ chạy tại: `http://localhost:3001`

### Build cho production

```bash
npm run build
```

### Preview production build

```bash
npm run preview
```

## 📁 Cấu trúc thư mục

```
frontend/
├── assets/          # CSS, images, fonts
├── components/      # Vue components
├── composables/     # Composables (useApi, useMockData)
├── layouts/         # Layout components (default, admin)
├── pages/           # Page components (auto-routing)
├── plugins/         # Nuxt plugins
├── public/          # Static files
├── stores/          # Pinia stores (auth, booking)
└── nuxt.config.ts   # Nuxt configuration
```

## 🎨 Tính năng

### User Features
- ✅ Trang chủ với hero banner
- ✅ Tìm kiếm và danh sách phòng
- ✅ Chi tiết phòng với gallery
- ✅ Đặt phòng (Preview → Confirm → Success)
- ✅ Đăng ký/Đăng nhập với OTP
- ✅ Dashboard người dùng
- ✅ Lịch sử đặt phòng

### Admin Features
- ✅ Dashboard với thống kê
- ✅ Quản lý Users (CRUD)
- ✅ Quản lý Room Types (CRUD)
- ✅ Quản lý Rooms (CRUD)
- ✅ Xem danh sách bookings

## 🔐 Tài khoản demo

### Admin
- Email: `admin@hotel.com`
- Password: `admin123`

### User
- Email: bất kỳ
- Password: bất kỳ (mock data)

## 🛠️ Công nghệ sử dụng

- **Nuxt.js 3** - Vue.js Framework
- **Tailwind CSS** - Styling
- **Pinia** - State Management
- **Nuxt Icon** - Icons
- **TypeScript** - Type Safety

## 📝 Mock Data

Hiện tại project đang sử dụng mock data (fake data) trong file `composables/useMockData.ts`. 

Để kết nối với backend thật, cập nhật file `.env`:

```env
API_BASE_URL=http://localhost:3000/api
```

Sau đó uncomment các API calls trong `composables/useApi.ts`.

## 🎯 Roadmap

- [ ] Kết nối với Backend API
- [ ] Xử lý upload ảnh
- [ ] Tích hợp PayOS payment
- [ ] Thêm filters nâng cao
- [ ] Thêm notifications
- [ ] Responsive mobile optimization
- [ ] PWA support

## 📧 Liên hệ

Nếu có vấn đề, vui lòng tạo issue trên GitHub.
