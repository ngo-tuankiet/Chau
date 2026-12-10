const express = require("express");
const router = express.Router();
const promotionsController = require("../../controllers/admin.controller/promotions.controller");
const { verifyToken, authorizeRoles } = require("../../middlewares/authMiddleware");

router.use(verifyToken);
router.use(authorizeRoles("admin"));

// Lấy danh sách tất cả promotions
router.get("/", promotionsController.getAllPromotions);

// Lấy chi tiết một promotion
router.get("/:id", promotionsController.getPromotionById);

// Tạo promotion mới
router.post("/", promotionsController.createPromotion);

// Cập nhật promotion
router.put("/:id", promotionsController.updatePromotion);

// Xóa promotion
router.delete("/:id", promotionsController.deletePromotion);

// Toggle trạng thái active
router.patch("/:id/toggle-status", promotionsController.togglePromotionStatus);

module.exports = router;
