const express = require("express");
const router = express.Router();
const servicesController = require("../../controllers/admin.controller/services.controller");
// const { verifyToken, authorizeRoles } = require("../../middlewares/authMiddleware");

// Apply authentication middleware to all routes
// router.use(verifyToken);
// router.use(authorizeRoles(["admin"]));

// GET /api/admin/services - Get all services (with optional filters)
router.get("/", servicesController.getAllServices);

// POST /api/admin/services - Create new service
router.post("/", servicesController.createService);

// PUT /api/admin/services/:id - Update service
router.put("/:id", servicesController.updateService);

// DELETE /api/admin/services/:id - Delete service
router.delete("/:id", servicesController.deleteService);

// PATCH /api/admin/services/:id/toggle - Toggle service active status
router.patch("/:id/toggle", servicesController.toggleServiceStatus);

module.exports = router;
