const router = require("express").Router();
const auth = require("../middleware/auth");
const role = require("../middleware/role");
const userController = require("../controllers/userController");

// All user routes require authentication
router.use(auth);

// Get current user info (any authenticated user)
router.get("/profile", userController.getUserById);

// Admin only routes
router.get("/", role("admin"), userController.getAllUsers);
router.get("/:id", role("admin"), userController.getUserById);
router.post("/", role("admin"), userController.createUser);
router.put("/:id", role("admin"), userController.updateUser);
router.delete("/:id", role("admin"), userController.deleteUser);

// Any authenticated user can change their own password (or admin can change others)
router.put("/:id/password", userController.changePassword);

module.exports = router;
