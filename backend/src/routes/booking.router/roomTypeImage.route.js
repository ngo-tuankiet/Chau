const express = require("express");
const router = express.Router();
const RoomTypeController = require("../../controllers/booking.controller/roomType.controller");
const { verifyToken } = require("../../middlewares/authMiddleware");

// DELETE /api/room-type-images/:imageId
router.delete("/:imageId", verifyToken, RoomTypeController.deleteImage);

module.exports = router;
