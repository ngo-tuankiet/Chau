const express = require("express");
const cors = require("cors");
const path = require("path");
const app = express();
const dotenv = require("dotenv");
const cron = require("node-cron");
const prisma = require("./config/prisma.config");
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

const startServer = async () => {
  try {
    await prisma.$connect();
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
