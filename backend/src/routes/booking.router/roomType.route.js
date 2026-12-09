const express = require("express");
const router = express.Router();
const RoomTypeController = require("../../controllers/booking.controller/roomType.controller");
const { verifyToken } = require("../../middlewares/authMiddleware");
const {
  uploadMultiple,
  handleUploadError,
  deleteFile,
} = require("../../middlewares/multer.middleware"); 

router.get("/", RoomTypeController.seach);

// Room Type Images APIs (phải đặt trước /:id để tránh conflict)
router.get("/:roomTypeId/images", RoomTypeController.getImages);
router.post("/:roomTypeId/images",
  verifyToken,
  (req, res, next) => {
    console.log('Before multer - Content-Type:', req.headers['content-type']);
    uploadMultiple(req, res, (err) => {
      if (err) {
        console.log('Multer error:', err);
        return handleUploadError(err, req, res, next);
      }
      console.log('After multer - Files:', req.files ? req.files.length : 'none');
      next();
    });
  },
  RoomTypeController.uploadImages
);
router.put("/:roomTypeId/images/set-primary", verifyToken, RoomTypeController.setPrimaryImage);

router.get("/:id", RoomTypeController.getById);

module.exports = router;
    
