const Product = require("../../models/Product");
const Customer = require("../../models/Customer");
const Order = require("../../models/Order");
const Supplier = require("../../models/Supplier");
const Purchase = require("../../models/Purchase");
const User = require("../../models/User");
const StockTransfer = require("../../models/StockTransfer");
const InventoryCount = require("../../models/InventoryCount");

const getDashboard = async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments();
    const totalCustomers = await Customer.countDocuments();
    const totalSuppliers = await Supplier.countDocuments();
    const totalOrders = await Order.countDocuments();

    const lowStockProducts = await Product.countDocuments({
      $expr: {
        $and: [
          { $gt: ['$currentStock', 0] },
          { $lte: ['$currentStock', '$reorderLevel'] }
        ]
      }
    });
    const outOfStock = await Product.countDocuments({ currentStock: { $lte: 0 } });

    const ordersResult = await Order.aggregate([
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$total' },
          avgOrderValue: { $avg: '$total' }
        }
      }
    ]);

    const revenue = ordersResult.length > 0 ? ordersResult[0].totalRevenue : 0;
    const avgOrder = ordersResult.length > 0 ? ordersResult[0].avgOrderValue : 0;

    const last30Days = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const recentOrders = await Order.aggregate([
      { $match: { createdAt: { $gte: last30Days } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          sales: { $sum: '$total' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const topProducts = await Order.aggregate([
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.name',
          quantity: { $sum: '$items.quantity' },
          revenue: { $sum: '$items.total' }
        }
      },
      { $sort: { quantity: -1 } },
      { $limit: 5 }
    ]);

    const ordersByStatus = await Order.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 }, value: { $sum: '$total' } } }
    ]);

    const statusMap = {};
    ordersByStatus.forEach(s => {
      statusMap[s._id] = { count: s.count, value: s.value };
    });

    const recentOrdersList = await Order.find()
      .populate('customer', 'name')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      success: true,
      stats: {
        totalProducts,
        totalCustomers,
        totalSuppliers,
        totalOrders,
        lowStockProducts,
        outOfStock,
        revenue,
        avgOrderValue: avgOrder
      },
      chartData: {
        salesChart: recentOrders,
        topProducts,
        ordersByStatus: statusMap
      },
      recentOrders: recentOrdersList
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getManagerDashboard = async (req, res) => {
  const requestedDays = req.query.days === undefined ? 30 : Number(req.query.days);
  if (![7, 30, 90].includes(requestedDays)) {
    return res.status(400).json({
      success: false,
      message: "days must be one of 7, 30, or 90.",
    });
  }

  const endDate = new Date();
  endDate.setUTCHours(23, 59, 59, 999);
  const startDate = new Date(endDate);
  startDate.setUTCDate(startDate.getUTCDate() - requestedDays + 1);
  startDate.setUTCHours(0, 0, 0, 0);

  try {
    const dateFilter = { $gte: startDate, $lte: endDate };
    const stockQuantity = { $ifNull: ["$currentStock", { $ifNull: ["$stock", 0] }] };
    const reorderQuantity = { $ifNull: ["$reorderLevel", { $ifNull: ["$minStock", 0] }] };

    const [
      salesResult,
      purchasesResult,
      inventoryResult,
      inventoryValueResult,
      activeEmployees,
      pendingPurchaseApprovals,
      pendingTransferApprovals,
      inProgressCounts,
      inProgressTransfers,
      countStatuses,
      orders,
      purchases,
    ] = await Promise.all([
      Order.aggregate([
        { $match: { createdAt: dateFilter, status: { $ne: "Cancelled" } } },
        { $group: { _id: null, total: { $sum: "$total" } } },
      ]),
      Purchase.aggregate([
        { $match: { orderDate: dateFilter, status: { $ne: "Cancelled" } } },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } },
      ]),
      Product.aggregate([
        {
          $project: {
            stock: stockQuantity,
            reorderLevel: reorderQuantity,
          },
        },
        {
          $group: {
            _id: null,
            inStock: {
              $sum: { $cond: [{ $gt: ["$stock", "$reorderLevel"] }, 1, 0] },
            },
            lowStock: {
              $sum: {
                $cond: [
                  { $and: [{ $gt: ["$stock", 0] }, { $lte: ["$stock", "$reorderLevel"] }] },
                  1,
                  0,
                ],
              },
            },
            outOfStock: { $sum: { $cond: [{ $lte: ["$stock", 0] }, 1, 0] } },
          },
        },
      ]),
      Product.aggregate([
        {
          $group: {
            _id: null,
            total: {
              $sum: {
                $multiply: [
                  stockQuantity,
                  { $ifNull: ["$sellingPrice", { $ifNull: ["$price", 0] }] },
                ],
              },
            },
          },
        },
      ]),
      User.countDocuments({ status: "Active" }),
      Purchase.countDocuments({ status: "Pending" }),
      StockTransfer.countDocuments({ status: "Pending" }),
      InventoryCount.countDocuments({
        status: "In Progress",
        createdAt: dateFilter,
      }),
      StockTransfer.countDocuments({
        status: { $in: ["Approved", "In_Transit", "Partially_Received"] },
        createdAt: dateFilter,
      }),
      InventoryCount.aggregate([
        { $match: { createdAt: dateFilter } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      Order.find({ createdAt: dateFilter })
        .select("orderNumber total status createdAt")
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
      Purchase.find({ orderDate: dateFilter })
        .select("purchaseOrderNumber totalAmount status orderDate")
        .sort({ orderDate: -1 })
        .limit(10)
        .lean(),
    ]);

    const inventoryStatus = inventoryResult[0] || {
      inStock: 0,
      lowStock: 0,
      outOfStock: 0,
    };
    const countStatusMap = Object.fromEntries(
      countStatuses.map(({ _id, count }) => [_id, count]),
    );
    const totalCounts = Object.values(countStatusMap).reduce(
      (total, count) => total + count,
      0,
    );
    const completedCounts = countStatusMap.Completed || 0;
    const alerts = [];

    if (inventoryStatus.outOfStock > 0) {
      alerts.push({
        type: "warning",
        text: `${inventoryStatus.outOfStock} product${inventoryStatus.outOfStock === 1 ? "" : "s"} out of stock.`,
      });
    }
    if (inventoryStatus.lowStock > 0) {
      alerts.push({
        type: "warning",
        text: `${inventoryStatus.lowStock} product${inventoryStatus.lowStock === 1 ? "" : "s"} at or below reorder level.`,
      });
    }
    if (pendingPurchaseApprovals > 0) {
      alerts.push({
        type: "warning",
        text: `${pendingPurchaseApprovals} purchase order${pendingPurchaseApprovals === 1 ? "" : "s"} awaiting approval.`,
      });
    }
    if (pendingTransferApprovals > 0) {
      alerts.push({
        type: "warning",
        text: `${pendingTransferApprovals} stock transfer${pendingTransferApprovals === 1 ? "" : "s"} awaiting approval.`,
      });
    }
    if (alerts.length === 0) {
      alerts.push({ type: "info", text: "No outstanding manager alerts." });
    }

    const transactions = [
      ...orders.map((order) => ({
        date: order.createdAt,
        type: "Sale",
        reference: order.orderNumber,
        amount: order.total,
        status: order.status,
      })),
      ...purchases.map((purchase) => ({
        date: purchase.orderDate,
        type: "Purchase",
        reference: purchase.purchaseOrderNumber,
        amount: purchase.totalAmount,
        status: purchase.status,
      })),
    ]
      .sort((left, right) => new Date(right.date) - new Date(left.date))
      .slice(0, 10);

    return res.json({
      success: true,
      data: {
        stats: {
          sales: salesResult[0]?.total || 0,
          inventoryValue: inventoryValueResult[0]?.total || 0,
          purchases: purchasesResult[0]?.total || 0,
          activeEmployees,
        },
        inventoryStatus,
        approvals: {
          purchaseOrders: pendingPurchaseApprovals,
          stockTransfers: pendingTransferApprovals,
          stockCounts: (countStatusMap.Pending || 0) + (countStatusMap["In Progress"] || 0),
        },
        team: {
          activeEmployees,
          tasksInProgress: inProgressCounts + inProgressTransfers,
          stockCountCompletion: totalCounts
            ? Math.round((completedCounts / totalCounts) * 100)
            : 0,
        },
        alerts,
        transactions,
      },
    });
  } catch (error) {
    console.error("Manager dashboard query failed:", error);
    return res.status(500).json({
      success: false,
      message: "The manager dashboard could not read data from the database.",
    });
  }
};

module.exports = { getDashboard, getManagerDashboard };
