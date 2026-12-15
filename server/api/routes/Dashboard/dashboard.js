const express = require("express");
const router = express.Router();
const { protect } = require("../../middleware/auth");
const { authorizeModule } = require("../../middleware/authorize");
const {
  getDashboard,
  getManagerDashboard,
} = require("../../controller/Dashboard/dashboard");
const { getBillingDashboard } = require("../../controller/Orders/order");

router.use(protect, authorizeModule("Dashboard"));
router.get("/", getDashboard);
router.get("/manager", getManagerDashboard);
router.get("/billing", getBillingDashboard);

module.exports = router;