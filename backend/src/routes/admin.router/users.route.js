const express = require("express");
const router = express.Router();
const userController = require("../../controllers/admin.controller/users.controller");
const { verifyToken, authorizeRoles } = require("../../middlewares/authMiddleware");

router.use(verifyToken);
router.use(authorizeRoles("admin"));
router.delete("/:id",userController.deleteUser);
router.put("/:id",userController.updateUser);
router.get("/:id", userController.getUserById);
router.get("/", userController.getAllUser);
router.post("/",userController.createUser);
module.exports= router;

