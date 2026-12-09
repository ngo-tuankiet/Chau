const express = require("express");
const router = express.Router();
const userController = require("../../controllers/admin.controller/users.controller");
const { room_type_images } = require("../../config/prisma.config");
router.delete("/:id",userController.deleteUser);
router.put("/:id",userController.updateUser);
router.get("/:id", userController.getUserById);
router.get("/", userController.getAllUser);
router.post("/",userController.createUser);
module.exports= router;

