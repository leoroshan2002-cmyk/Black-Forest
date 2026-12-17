

require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const path = require("path");

require("dotenv").config({ path: path.resolve(__dirname, ".env") });

const app = express();
 
// Middleware

app.use(cors());

app.use(express.json());
 
// API Routes

app.use("/api/auth", require("./api/routes/Auth/auth"));

app.use("/api/users", require("./api/routes/Users/users"));

app.use("/api/products", require("./api/routes/Products/product"));

app.use("/api/upload", require("./api/routes/Upload/upload"));

app.use("/api/customers", require("./api/routes/Customers/customer"));

app.use("/api/orders", require("./api/routes/Orders/order"));

app.use("/api/suppliers", require("./api/routes/Suppliers/supplier"));

app.use("/api/dashboard", require("./api/routes/Dashboard/dashboard"));

app.use("/api/warehouses", require("./api/routes/Warehouses/warehouse"));

app.use("/api/purchases", require("./api/routes/Purchases/purchase"));
 
app.use(

  "/api/stock-history",

  require("./api/routes/StockHistory/stockHistory")

);
 
app.use(

  "/api/stock-transfers",

  require("./api/routes/StockTransfers/stockTransfer")

);
 
app.use(

  "/api/stock-entries",

  require("./api/routes/StockEntries/stockEntry")

);
 
app.use(

  "/api/inventory-maintenance",

  require("./api/routes/InventoryMaintenance/inventoryMaintenance")

);

app.use(

  "/api/inventory-audit",

  require("./api/routes/InventoryAudit/inventoryAudit")

);
 
app.use(

  "/api/analytics",

  require("./api/routes/Analytics/analytics")

);
 
// Default route

app.get("/", (req, res) => {

  res.json({

    message: "Inventory API is running",

  });

});
 
// Start server only after MongoDB connects

const PORT = process.env.PORT || 5000;
const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};
startServer();
