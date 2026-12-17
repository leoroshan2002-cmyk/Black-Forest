const mongoose = require("mongoose");
const InventoryCount = require("../../models/InventoryCount");
const Product = require("../../models/Product");
const Warehouse = require("../../models/Warehouse");
const WarehouseStock = require("../../models/WarehouseStock");
const StockHistory = require("../../models/StockHistory");

const populateCount = (query) =>
  query
    .populate("warehouse", "name location")
    .populate("items.product", "name sku unit purchasePrice currentStock");

const getAdjustments = async (req, res) => {
  try {
    const {
      search = "",
      type,
      startDate,
      endDate,
      page = 1,
      limit = 100,
    } = req.query;
    const query = { transactionType: "Adjustment" };

    if (type === "Increase") query.quantityChange = { $gt: 0 };
    if (type === "Decrease") query.quantityChange = { $lt: 0 };
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) {
        const to = new Date(endDate);
        to.setHours(23, 59, 59, 999);
        query.createdAt.$lte = to;
      }
    }

    if (search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const productIds = await Product.find({
        $or: [
          { name: { $regex: escaped, $options: "i" } },
          { sku: { $regex: escaped, $options: "i" } },
        ],
      }).distinct("_id");
      query.$or = [
        { reference: { $regex: escaped, $options: "i" } },
        { notes: { $regex: escaped, $options: "i" } },
        { product: { $in: productIds } },
      ];
    }

    const pageNumber = Math.max(1, Number.parseInt(page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, Number.parseInt(limit, 10) || 100));
    const [adjustments, total, summary] = await Promise.all([
      StockHistory.find(query)
        .populate("product", "name sku unit")
        .populate("warehouse", "name")
        .populate("performedBy", "name")
        .sort({ createdAt: -1 })
        .skip((pageNumber - 1) * pageSize)
        .limit(pageSize),
      StockHistory.countDocuments(query),
      StockHistory.aggregate([
        {
          $match: {
            transactionType: "Adjustment",
            createdAt: { $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) },
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            increases: {
              $sum: { $cond: [{ $gt: ["$quantityChange", 0] }, 1, 0] },
            },
            decreases: {
              $sum: { $cond: [{ $lt: ["$quantityChange", 0] }, 1, 0] },
            },
            valueImpact: { $sum: { $abs: { $ifNull: ["$totalValue", 0] } } },
          },
        },
      ]),
    ]);

    res.json({
      success: true,
      adjustments,
      total,
      page: pageNumber,
      pages: Math.max(1, Math.ceil(total / pageSize)),
      summary: summary[0] || { total: 0, increases: 0, decreases: 0, valueImpact: 0 },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createAdjustment = async (req, res) => {
  try {
    const { product: productId, warehouse: warehouseId, type, quantity, reason } = req.body;
    const amount = Number(quantity);

    if (
      !mongoose.isValidObjectId(productId) ||
      !mongoose.isValidObjectId(warehouseId) ||
      !["Increase", "Decrease"].includes(type) ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !String(reason || "").trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Select a product and warehouse, enter a positive quantity, and provide a reason.",
      });
    }

    const [product, warehouse] = await Promise.all([
      Product.findById(productId),
      Warehouse.findById(warehouseId),
    ]);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    if (!warehouse) {
      return res.status(404).json({ success: false, message: "Warehouse not found" });
    }

    const quantityChange = type === "Increase" ? amount : -amount;
    const stockFilter = {
      product: product._id,
      warehouse: warehouse._id,
    };
    const warehouseStock =
      quantityChange < 0
        ? await WarehouseStock.findOneAndUpdate(
            { ...stockFilter, quantity: { $gte: amount } },
            { $inc: { quantity: quantityChange } },
            { new: true },
          )
        : await WarehouseStock.findOneAndUpdate(
            stockFilter,
            {
              $inc: { quantity: quantityChange },
              $setOnInsert: { reorderLevel: product.reorderLevel || 0 },
            },
            { new: true, upsert: true, setDefaultsOnInsert: true },
          );
    if (!warehouseStock) {
      return res.status(400).json({
        success: false,
        message: "The decrease cannot exceed the available quantity in this warehouse.",
      });
    }

    const stockTotals = await WarehouseStock.aggregate([
      { $match: { product: product._id } },
      { $group: { _id: null, quantity: { $sum: "$quantity" } } },
    ]);
    const newStock = stockTotals[0]?.quantity || 0;
    const previousStock = newStock - quantityChange;
    product.currentStock = newStock;
    product.stock = newStock;
    await product.save();

    const history = await StockHistory.create({
      product: product._id,
      warehouse: warehouse._id,
      transactionType: "Adjustment",
      quantityChange,
      previousStock,
      newStock,
      unitPrice: product.purchasePrice || product.cost || 0,
      totalValue: quantityChange * (product.purchasePrice || product.cost || 0),
      reference: `ADJ-${new mongoose.Types.ObjectId().toString().slice(-8).toUpperCase()}`,
      notes: String(reason).trim(),
      performedBy: req.user?._id,
    });

    const adjustment = await StockHistory.findById(history._id)
      .populate("product", "name sku unit")
      .populate("warehouse", "name")
      .populate("performedBy", "name");
    res.status(201).json({ success: true, adjustment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getCounts = async (req, res) => {
  try {
    const query = {};
    if (req.query.type === "stock-count") query.type = "Stock Count";
    if (req.query.type === "cycle-count") query.type = "Cycle Count";
    if (["Pending", "In Progress", "Completed"].includes(req.query.status)) {
      query.status = req.query.status;
    }
    if (mongoose.isValidObjectId(req.query.warehouse)) {
      query.warehouse = req.query.warehouse;
    }
    if (req.query.startDate || req.query.endDate) {
      query.countDate = {};
      if (req.query.startDate) query.countDate.$gte = new Date(req.query.startDate);
      if (req.query.endDate) {
        const endDate = new Date(req.query.endDate);
        endDate.setHours(23, 59, 59, 999);
        query.countDate.$lte = endDate;
      }
    }
    const counts = await populateCount(InventoryCount.find(query).sort({ createdAt: -1 }));
    res.json({ success: true, counts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getCount = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid count ID." });
    }
    const count = await populateCount(InventoryCount.findById(req.params.id));
    if (!count) {
      return res.status(404).json({ success: false, message: "Count not found" });
    }
    res.json({ success: true, count });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createCount = async (req, res) => {
  try {
    const { type, warehouse: warehouseId, product: productId, countDate, nextCountDate, frequency, assignedTo, notes } = req.body;
    if (!["Stock Count", "Cycle Count"].includes(type) || !mongoose.isValidObjectId(warehouseId)) {
      return res.status(400).json({ success: false, message: "A valid count type and warehouse are required." });
    }

    const warehouse = await Warehouse.findById(warehouseId);
    if (!warehouse) {
      return res.status(404).json({ success: false, message: "Warehouse not found" });
    }

    let items;
    if (type === "Stock Count") {
      const warehouseStocks = await WarehouseStock.find({ warehouse: warehouse._id }).select("product quantity");
      items = warehouseStocks.map((stock) => ({
        product: stock.product,
        expectedQuantity: stock.quantity,
        countedQuantity: null,
      }));
      if (!items.length) {
        return res.status(400).json({ success: false, message: "This warehouse has no recorded product stock to count." });
      }
    } else {
      if (!mongoose.isValidObjectId(productId)) {
        return res.status(400).json({ success: false, message: "Select a product for the cycle count." });
      }
      const product = await Product.findById(productId);
      if (!product) {
        return res.status(404).json({ success: false, message: "Product not found" });
      }
      const warehouseStock = await WarehouseStock.findOne({
        product: product._id,
        warehouse: warehouse._id,
      });
      items = [{
        product: product._id,
        expectedQuantity: warehouseStock?.quantity || 0,
        countedQuantity: null,
      }];
    }

    if (!countDate || Number.isNaN(new Date(countDate).getTime())) {
      return res.status(400).json({ success: false, message: "A valid count date is required." });
    }
    if (type === "Cycle Count" && !["Weekly", "Monthly", "Quarterly", "Custom"].includes(frequency)) {
      return res.status(400).json({ success: false, message: "Select a valid cycle frequency." });
    }

    const prefix = type === "Stock Count" ? "SC" : "CC";
    const count = await InventoryCount.create({
      referenceNo: `${prefix}-${new mongoose.Types.ObjectId().toString().slice(-8).toUpperCase()}`,
      type,
      warehouse: warehouse._id,
      countDate,
      nextCountDate: type === "Cycle Count" ? nextCountDate : undefined,
      frequency: type === "Cycle Count" ? frequency : undefined,
      assignedTo: String(assignedTo || "").trim(),
      notes: String(notes || "").trim(),
      items,
      createdBy: req.user?._id,
    });
    res.status(201).json({ success: true, count: await populateCount(InventoryCount.findById(count._id)) });
  } catch (error) {
    const statusCode = ["ValidationError", "CastError"].includes(error.name)
      ? 400
      : 500;
    res.status(statusCode).json({ success: false, message: error.message });
  }
};

const updateCount = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid count ID." });
    }
    const count = await InventoryCount.findById(req.params.id);
    if (!count) {
      return res.status(404).json({ success: false, message: "Count not found" });
    }
    if (count.status === "Completed") {
      return res.status(400).json({ success: false, message: "Completed counts cannot be changed." });
    }

    const { items: submittedItems, status, assignedTo, notes } = req.body;
    if (!["In Progress", "Completed"].includes(status)) {
      return res.status(400).json({ success: false, message: "Choose In Progress or Completed." });
    }
    if (!Array.isArray(submittedItems) || submittedItems.length !== count.items.length) {
      return res.status(400).json({ success: false, message: "Counted quantities must be provided for every item." });
    }

    const submittedByProduct = new Map();
    for (const item of submittedItems) {
      const emptyQuantity =
        item.countedQuantity === null ||
        item.countedQuantity === undefined ||
        item.countedQuantity === "";
      const quantity = emptyQuantity ? null : Number(item.countedQuantity);
      if (
        !mongoose.isValidObjectId(item.product) ||
        (status === "Completed" &&
          (quantity === null || !Number.isFinite(quantity) || quantity < 0)) ||
        (quantity !== null && (!Number.isFinite(quantity) || quantity < 0)) ||
        submittedByProduct.has(String(item.product))
      ) {
        return res.status(400).json({ success: false, message: "Enter a valid non-negative quantity for each product." });
      }
      submittedByProduct.set(String(item.product), quantity);
    }
    if (count.items.some((item) => !submittedByProduct.has(String(item.product)))) {
      return res.status(400).json({ success: false, message: "The submitted items do not match this count." });
    }

    if (status === "Completed") {
      const products = await Product.find({
        _id: { $in: count.items.map((item) => item.product) },
      }).select("_id purchasePrice cost");
      if (products.length !== count.items.length) {
        return res.status(404).json({ success: false, message: "A product in this count no longer exists." });
      }
      const productsById = new Map(products.map((product) => [String(product._id), product]));

      for (const item of count.items) {
        const countedQuantity = submittedByProduct.get(String(item.product));
        const product = productsById.get(String(item.product));
        const warehouseStock = await WarehouseStock.findOne({
          product: item.product,
          warehouse: count.warehouse,
        });
        const previousWarehouseQuantity = warehouseStock?.quantity || 0;
        const quantityChange = countedQuantity - previousWarehouseQuantity;

        if (warehouseStock) {
          warehouseStock.quantity = countedQuantity;
          await warehouseStock.save();
        } else if (countedQuantity > 0) {
          await WarehouseStock.create({
            product: item.product,
            warehouse: count.warehouse,
            quantity: countedQuantity,
          });
        }

        const totals = await WarehouseStock.aggregate([
          { $match: { product: item.product } },
          { $group: { _id: null, quantity: { $sum: "$quantity" } } },
        ]);
        const newStock = totals[0]?.quantity || 0;
        const previousStock = newStock - quantityChange;
        product.currentStock = newStock;
        product.stock = newStock;
        await product.save();

        if (quantityChange !== 0) {
          await StockHistory.create({
            product: product._id,
            warehouse: count.warehouse,
            transactionType: "Adjustment",
            quantityChange,
            previousStock,
            newStock,
            unitPrice: product.purchasePrice || product.cost || 0,
            totalValue: quantityChange * (product.purchasePrice || product.cost || 0),
            reference: count.referenceNo,
            notes: `Stock count reconciliation (${count.referenceNo})`,
            performedBy: req.user?._id,
          });
        }

        item.countedQuantity = countedQuantity;
      }
      count.status = "Completed";
    } else {
      for (const item of count.items) {
        item.countedQuantity = submittedByProduct.get(String(item.product));
      }
      count.status = "In Progress";
    }
    if (assignedTo !== undefined) count.assignedTo = String(assignedTo).trim();
    if (notes !== undefined) count.notes = String(notes).trim();
    await count.save();
    res.json({ success: true, count: await populateCount(InventoryCount.findById(count._id)) });
  } catch (error) {
    const statusCode = ["ValidationError", "CastError"].includes(error.name)
      ? 400
      : 500;
    res.status(statusCode).json({ success: false, message: error.message });
  }
};

const deleteCount = async (req, res) => {
  try {
    const count = await InventoryCount.findById(req.params.id);
    if (!count) {
      return res.status(404).json({ success: false, message: "Count not found" });
    }
    if (count.status === "Completed") {
      return res.status(400).json({ success: false, message: "Completed counts are audit records and cannot be deleted." });
    }
    await count.deleteOne();
    res.json({ success: true, message: "Count deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAdjustments,
  createAdjustment,
  getCounts,
  getCount,
  createCount,
  updateCount,
  deleteCount,
};
