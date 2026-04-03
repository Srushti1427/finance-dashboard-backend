const router = require("express").Router();
const auth = require("../middleware/auth");
const role = require("../middleware/role");
const controller = require("../controllers/recordController");

// All routes require authentication
router.use(auth);

// Get records with filtering and pagination (all authenticated users)
router.get("/", controller.getRecords);

// Get a specific record by ID
router.get("/:id", controller.getRecordById);

// Dashboard summary (all authenticated users)
router.get("/summary/dashboard", controller.getDashboardSummary);

// Summary by date range (all authenticated users)
router.get("/summary/range", controller.getSummaryByDateRange);

// Create record (analyst and admin only)
router.post("/", role("analyst", "admin"), controller.createRecord);

// Update record (analyst and admin only, with ownership check)
router.put("/:id", role("analyst", "admin"), controller.updateRecord);

// Delete record (analyst and admin only, with ownership check)
router.delete("/:id", role("analyst", "admin"), controller.deleteRecord);

module.exports = router;
