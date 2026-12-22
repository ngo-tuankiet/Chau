const express = require("express");
const cors = require("cors");
const path = require("path");
const app = express();
const dotenv = require("dotenv");
const cron = require("node-cron");
const prisma = require("./config/prisma.config");
const { verifyToken, authorizeRoles } = require("./middlewares/authMiddleware");
const OrderModel = require("./models/order.model");
const RoomModel = require("./models/room.model");
const roomType = require("./routes/booking.router/roomType.route");
const roomTypeImage = require("./routes/booking.router/roomTypeImage.route");
const authRoutes = require("./routes/authRoutes");
const booking2Routes = require("./routes/booking.router/booking.route");
const Ausers = require("./routes/admin.router/users.route");
const Arooms = require("./routes/admin.router/rooms.route");
const Aroom_types = require("./routes/admin.router/room_types.route");
const Abookings = require("./routes/admin.router/bookings.route");
const Aservices = require("./routes/admin.router/services.route");
const Areports = require("./routes/admin.router/reports.route");
const Apromotions = require("./routes/admin.router/promotions.route");
const Ubookings = require("./routes/user.router/bookings.route");
const Upromotions = require("./routes/user.router/promotions.route");

app.use(
  cors({
    origin: ["http://localhost:3001", "http://localhost:3000"],
    credentials: true,
  })
);
app.use("/api/uploads", express.static(path.join(__dirname, "../uploads")));

// Skip JSON parsing for file upload routes
app.use((req, res, next) => {
  if (req.path.includes("/images") && req.method === "POST") {
    return next();
  }
  express.json()(req, res, next);
});

app.use(express.urlencoded({ extended: true }));
dotenv.config();
const PORT = process.env.PORT || 3000;

app.use("/api/room-types", roomType);
app.use("/api/room-type-images", roomTypeImage);
app.use("/api/auth", authRoutes);
app.use("/api/bookings2", booking2Routes);
app.use("/api/admin/users", Ausers);
app.use("/api/admin/rooms", Arooms);
app.use("/api/admin/room-types", Aroom_types);
app.use("/api/admin/bookings", Abookings);
app.use("/api/admin/services", Aservices);
app.use("/api/admin/reports", Areports);
app.use("/api/admin/promotions", Apromotions);
app.use("/api/user/bookings", Ubookings);
app.use("/api/user/promotions", Upromotions);

app.post("/api/contacts", async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ statusCode: 400, message: "Vui lòng điền đầy đủ họ tên, email và nội dung" });
    }
    const contact = await prisma.contacts.create({
      data: {
        name: String(name).trim(),
        email: String(email).trim(),
        phone: phone ? String(phone).trim() : null,
        subject: subject ? String(subject).trim() : "other",
        message: String(message).trim(),
        status: "unread",
      },
    });
    return res.status(201).json({ statusCode: 201, message: "Gửi tin nhắn thành công", data: contact });
  } catch (error) {
    return res.status(500).json({ statusCode: 500, message: error.message || "Lỗi server" });
  }
});

app.get("/api/admin/contacts", verifyToken, authorizeRoles("admin"), async (req, res) => {
  try {
    const contacts = await prisma.contacts.findMany({ orderBy: { created_at: "desc" } });
    return res.status(200).json({ statusCode: 200, message: "Lấy danh sách liên hệ thành công", data: contacts });
  } catch (error) {
    return res.status(500).json({ statusCode: 500, message: error.message || "Lỗi server" });
  }
});

app.patch("/api/admin/contacts/:id/status", verifyToken, authorizeRoles("admin"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;
    if (!["unread", "read", "replied"].includes(status)) {
      return res.status(400).json({ statusCode: 400, message: "Trạng thái không hợp lệ" });
    }
    const updated = await prisma.contacts.update({
      where: { contact_id: id },
      data: { status },
    });
    return res.status(200).json({ statusCode: 200, message: "Cập nhật trạng thái thành công", data: updated });
  } catch (error) {
    return res.status(500).json({ statusCode: 500, message: error.message || "Lỗi server" });
  }
});

app.delete("/api/admin/contacts/:id", verifyToken, authorizeRoles("admin"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    await prisma.contacts.delete({ where: { contact_id: id } });
    return res.status(200).json({ statusCode: 200, message: "Xóa liên hệ thành công" });
  } catch (error) {
    return res.status(500).json({ statusCode: 500, message: error.message || "Lỗi server" });
  }
});

const startServer = async () => {
  try {
    await prisma.$connect();
    await prisma.$executeRawUnsafe(
      "CREATE TABLE IF NOT EXISTS contacts (contact_id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL, email VARCHAR(100) NOT NULL, phone VARCHAR(20) NULL, subject VARCHAR(50) NOT NULL DEFAULT 'other', message TEXT NOT NULL, status VARCHAR(20) NOT NULL DEFAULT 'unread', created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP)"
    );
    console.log("Kết nối database thành công");

    app.listen(PORT, () => {
      console.log(`Server đang chạy trên cổng ${PORT}`);
    });

    cron.schedule("* * * * *", async () => {
      try {
        const expiredOrders = await OrderModel.findExpiredBankTransfer();
        if (expiredOrders.length > 0) {
          const orderIds = expiredOrders.map((o) => o.order_id);
          await OrderModel.updateCancelByIds(orderIds);
          await prisma.bookings.updateMany({
            where: {
              order_id: { in: orderIds },
              booking_status: "pending",
            },
            data: { booking_status: "cancelled" },
          });
        }
        await RoomModel.clearExpiredHold();
      } catch (err) {
        console.error("Lỗi cron:", err);
      }
    });
  } catch (error) {
    console.error(" Khởi động server thất bại: ", error);
    process.exit(1);
  }
};

startServer().then(() => {});
