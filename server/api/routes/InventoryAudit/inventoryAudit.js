const express = require("express");
const router = express.Router();
const { protect } = require("../../middleware/auth");
const { authorizeModule } = require("../../middleware/authorize");
const {
  getCounts,
  getCount,
  createCount,
  updateCount,
  deleteCount,
} = require("../../controller/InventoryMaintenance/inventoryMaintenance");

router.use(protect, authorizeModule("Inventory Audit"));
router.get("/counts", getCounts);
router.get("/counts/:id", getCount);
router.post("/counts", createCount);
router.put("/counts/:id", updateCount);
router.delete("/counts/:id", deleteCount);

module.exports = router;
