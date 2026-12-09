const express = require("express");
const router = express.Router();
const promotionsController = require("../../controllers/user.controller/promotions.controller");

// Lấy danh sách promotions đang khả dụng
router.get("/available", promotionsController.getAvailablePromotions);

// Validate promotion code
router.post("/validate", promotionsController.validatePromotionCode);

// Lấy promotions theo room type
router.get(
  "/room-type/:room_type_id",
  promotionsController.getPromotionsByRoomType
);

module.exports = router;
