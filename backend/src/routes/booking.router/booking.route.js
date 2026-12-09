const express = require("express");
const router = express.Router();

const RoomTypePreview = require("../../controllers/booking.controller/roomTypePreview.controller");
const { verifyToken } = require("../../middlewares/authMiddleware");
const RoomHold = require ("../../controllers/booking.controller/bookingHold.controller");
const RoomService = require("../../controllers/roomService.controller");
const RoomTypeConfirm = require("../../controllers/booking.controller/roomTypeConfirm.controller");
router.get("/room-types/:room_type_id/services", RoomService.getAdditionalServices); 
router.post("/preview", RoomTypePreview.previewRoomType);
router.post("/hold", RoomHold.holdRooms);
router.post("/confirm",verifyToken,RoomTypeConfirm.confirm);
module.exports = router;
 