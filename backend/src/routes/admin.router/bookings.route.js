const express = require("express");
const router = express.Router();
const bookingsController = require("../../controllers/admin.controller/bookings.controller");
const bookingServicesController = require("../../controllers/admin.controller/booking_services.controller");
// const { verifyToken, authorizeRoles } = require("../../middlewares/authMiddleware");

// Apply authentication middleware to all routes
// router.use(verifyToken);
// router.use(authorizeRoles(["admin"]));

// GET /api/admin/bookings - Get all bookings (with optional status filter)
router.get("/", bookingsController.getAllBookings);

// GET /api/admin/bookings/stats - Get booking statistics
router.get("/stats", bookingsController.getBookingStats);

// GET /api/admin/bookings/:id - Get booking by ID
router.get("/:id", bookingsController.getBookingById);

// PATCH /api/admin/bookings/:id/status - Update booking status
router.patch("/:id/status", bookingsController.updateBookingStatus);

// PATCH /api/admin/bookings/:id/payment-status - Update payment status
router.patch("/:id/payment-status", bookingsController.updatePaymentStatus);

// POST /api/admin/bookings/:id/add-service - Add service to booking
router.post("/:id/add-service", bookingServicesController.addServiceToBooking);

// GET /api/admin/bookings/:id/services - Get booking services
router.get("/:id/services", bookingServicesController.getBookingServices);

// GET /api/admin/bookings/:id/checkout-calculation - Calculate checkout
router.get("/:id/checkout-calculation", bookingServicesController.calculateCheckout);

// POST /api/admin/bookings/:id/checkout - Confirm checkout
router.post("/:id/checkout", bookingServicesController.confirmCheckout);

module.exports = router;
