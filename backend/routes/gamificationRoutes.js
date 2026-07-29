const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const {
  recordAction,
  dailyCheckIn,
  getGamificationStats,
} = require("../controllers/gamificationController");

// All routes are protected
router.use(protect);

router.post("/action", recordAction);
router.post("/checkin", dailyCheckIn);
router.get("/stats", getGamificationStats);

module.exports = router;
