const express = require("express");
const router = express.Router();
const roomTypeController = require("../../controllers/admin.controller/room_type.controller");
const {uploadMultiple, handleUploadError} =  require ("../../middlewares/multer.middleware");
const { verifyToken, authorizeRoles } = require("../../middlewares/authMiddleware");

router.use(verifyToken);
router.use(authorizeRoles("admin"));
router.get("/", roomTypeController.getAllRoomTypes);
router.get("/:id", roomTypeController.getAllRoomTypeById);
router.get("/name/:name", roomTypeController.getRoomTypeByName);


router.post(
  "/",
  uploadMultiple,
  handleUploadError,
  roomTypeController.createRoomType
);
router.patch(
  "/:id",
  uploadMultiple,
  handleUploadError,
  roomTypeController.updateRoomType
);
router.patch("/:id/deactivate", roomTypeController.deactivateRoomType);
router.delete("/:id", roomTypeController.deleteRoomType);

module.exports = router;
