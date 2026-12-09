const express = require("express");
const router = express.Router();
const bookingsController = require("../../controllers/user.controller/bookings.controller");
const { verifyTokenOptional, verifyToken } = require("../../middlewares/authMiddleware");

// GET /api/user/bookings - Lấy tất cả booking của user (optional auth)
router.get("/", verifyTokenOptional, bookingsController.getMyBookings);

// GET /api/user/bookings/:id - Lấy chi tiết booking (optional auth)
router.get("/:id", verifyTokenOptional, bookingsController.getMyBookingById);

// PATCH /api/user/bookings/:id/cancel - Hủy booking (cần auth)
router.patch("/:id/cancel", verifyToken, bookingsController.cancelMyBooking);

module.exports = router;
