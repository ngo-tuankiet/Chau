const express = require("express");
const router = express.Router();
const reportsController = require("../../controllers/admin.controller/reports.controller");
// const { verifyToken, authorizeRoles } = require("../../middlewares/authMiddleware");

// Apply authentication middleware to all routes
// router.use(verifyToken);
// router.use(authorizeRoles(["admin"]));

// GET /api/admin/reports/revenue - Get revenue report
router.get("/revenue", reportsController.getRevenueReport);

module.exports = router;
