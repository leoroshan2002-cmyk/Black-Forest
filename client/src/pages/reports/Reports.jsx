import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  Boxes,
  CalendarDays,
  Download,
  Package,
  PackageCheck,
  RefreshCw,
  ShoppingCart,
  TrendingUp,
  Warehouse,
  Printer,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { analyticsAPI } from "../../api";

const COLORS = ["#8f3908", "#10b981", "#f59e0b", "#b85b20", "#ec4899", "#06b6d4"];

const currency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const number = (value) => new Intl.NumberFormat("en-IN").format(Number(value) || 0);

const dateInputValue = (date) => {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
};

const dateBoundaryToIso = (date, isEndOfDay = false) =>
  new Date(`${date}T${isEndOfDay ? "23:59:59.999" : "00:00:00"}`).toISOString();

const getErrorMessage = (error) => {
  if (error?.response?.status === 404) {
    return "Backend endpoint not found. Check the analytics route configuration.";
  }

  return (
    error?.response?.data?.message ||
    error?.message ||
    "Unable to load report data. Please check the server connection and try again."
  );
};

function StatCard({ title, value, helper, icon: Icon, tone = "blue" }) {
  const tones = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    violet: "bg-violet-50 text-violet-600",
  };

  return (
    <motion.div
      whileHover={{ y: -3 }}
      className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            {title}
          </p>
          <p className="mt-2 break-words text-2xl font-extrabold tracking-tight text-slate-900">
            {value}
          </p>
          <p className="mt-1 text-xs text-slate-500">{helper}</p>
        </div>
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tones[tone]}`}>
          <Icon size={19} />
        </div>
      </div>
    </motion.div>
  );
}

function Panel({ title, subtitle, children, className = "" }) {
  return (
    <section className={`min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm ${className}`}>
      <div className="mb-4">
        <h2 className="text-sm font-extrabold text-slate-900">{title}</h2>
        {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}

function EmptyChart({ message = "No records available for this period." }) {
  return (
    <div className="flex h-[250px] items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50 px-4 text-center text-sm text-slate-500">
      {message}
    </div>
  );
}

export default function Reports() {
  const today = useMemo(() => new Date(), []);
  const initialStart = useMemo(() => {
    const date = new Date();
    date.setDate(date.getDate() - 29);
    return dateInputValue(date);
  }, []);

  const [startDate, setStartDate] = useState(initialStart);
  const [endDate, setEndDate] = useState(dateInputValue(today));
  const [report, setReport] = useState({
    overview: null,
    movement: [],
    movementByType: [],
    lowStock: [],
    purchaseStats: [],
    topSuppliers: [],
    inventoryValue: {},
    valueByCategory: [],
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadReports = useCallback(async () => {
    if (startDate && endDate && startDate > endDate) {
      setError("Start date cannot be later than end date.");
      return;
    }

    setError("");
    setRefreshing(true);

    const params = {};
    if (startDate) params.startDate = dateBoundaryToIso(startDate);
    if (endDate) params.endDate = dateBoundaryToIso(endDate, true);

    try {
      const results = await Promise.allSettled([
        analyticsAPI.getStockOverview(),
        analyticsAPI.getStockMovement(params),
        analyticsAPI.getLowStockAlerts(),
        analyticsAPI.getPurchaseAnalytics(params),
        analyticsAPI.getInventoryValue(),
      ]);

      const [
        overviewResult,
        movementResult,
        lowStockResult,
        purchaseResult,
        valueResult,
      ] = results;
      const sectionResults = [
        ["Inventory overview", overviewResult],
        ["Stock movement", movementResult],
        ["Low stock", lowStockResult],
        ["Purchase analytics", purchaseResult],
        ["Inventory valuation", valueResult],
      ];
      const failures = sectionResults.filter(([, result]) => result.status === "rejected");

      if (failures.length === results.length) {
        throw new Error(
          failures
            .map(([section, result]) => `${section}: ${getErrorMessage(result.reason)}`)
            .join("; ")
        );
      }

      setReport((current) => ({
        ...current,
        overview:
          overviewResult.status === "fulfilled"
            ? overviewResult.value.data?.overview || null
            : current.overview,
        movement:
          movementResult.status === "fulfilled"
            ? movementResult.value.data?.movements || []
            : current.movement,
        movementByType:
          movementResult.status === "fulfilled"
            ? movementResult.value.data?.byTransactionType || []
            : current.movementByType,
        lowStock:
          lowStockResult.status === "fulfilled"
            ? lowStockResult.value.data?.products || []
            : current.lowStock,
        purchaseStats:
          purchaseResult.status === "fulfilled"
            ? purchaseResult.value.data?.purchaseStats || []
            : current.purchaseStats,
        topSuppliers:
          purchaseResult.status === "fulfilled"
            ? purchaseResult.value.data?.topSuppliers || []
            : current.topSuppliers,
        inventoryValue:
          valueResult.status === "fulfilled"
            ? valueResult.value.data?.inventoryValue || {}
            : current.inventoryValue,
        valueByCategory:
          valueResult.status === "fulfilled"
            ? valueResult.value.data?.valueByCategory || []
            : current.valueByCategory,
      }));

      if (failures.length) {
        const failedSections = failures
          .map(([section, result]) => `${section}: ${getErrorMessage(result.reason)}`)
          .join("; ");
        setError(`${failures.length} report section(s) failed. ${failedSections}.`);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const movementChart = useMemo(() => {
    const byDate = new Map();
    const typeSet = new Set();

    report.movement.forEach((item) => {
      const date = item?._id?.date;
      const type = String(item?._id?.type || "Other");
      if (!date) return;

      typeSet.add(type);
      if (!byDate.has(date)) byDate.set(date, { date });
      byDate.get(date)[type] =
        (byDate.get(date)[type] || 0) + Math.abs(Number(item.totalQuantity) || 0);
    });

    return {
      data: Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date)),
      types: Array.from(typeSet).slice(0, 5),
    };
  }, [report.movement]);

  const totalPurchaseSpend = report.purchaseStats.reduce(
    (sum, item) => sum + (Number(item.totalAmount) || 0),
    0
  );
  const totalPurchaseOrders = report.purchaseStats.reduce(
    (sum, item) => sum + (Number(item.count) || 0),
    0
  );
  const totalStockByCategory = report.overview?.stockByCategory || [];
  const warehouseData = report.overview?.stockByWarehouse || [];
  const categoryData = totalStockByCategory.map((item) => ({
    name: item._id || "Uncategorized",
    value: Number(item.totalValue) || 0,
    products: Number(item.productCount) || 0,
  }));
  const purchaseStatusData = report.purchaseStats.map((item) => ({
    name: item._id || "Other",
    orders: Number(item.count) || 0,
    amount: Number(item.totalAmount) || 0,
  }));

  const exportCsv = () => {
    const rows = [
      ["Black Forest Bakery & Cakes - Reports & Analytics"],
      ["Report period", startDate || "All time", endDate || "Today"],
      [],
      ["Inventory Overview"],
      ["Total Products", report.overview?.totalProducts ?? 0],
      ["Total Stock Units", report.overview?.totalStock ?? 0],
      ["Low Stock Products", report.overview?.lowStockProducts ?? 0],
      ["Out of Stock Products", report.overview?.outOfStockProducts ?? 0],
      ["Inventory Selling Value", report.inventoryValue?.totalSellingValue ?? 0],
      ["Inventory Cost Value", report.inventoryValue?.totalCostValue ?? 0],
      ["Potential Profit", report.inventoryValue?.potentialProfit ?? 0],
      [],
      ["Low Stock Products"],
      ["Product", "SKU", "Category", "Current Stock", "Reorder Level"],
      ...report.lowStock.map((item) => [
        item.name || "",
        item.sku || "",
        item.category || "",
        item.currentStock ?? 0,
        item.reorderLevel ?? 0,
      ]),
      [],
      ["Purchase Status"],
      ["Status", "Orders", "Amount"],
      ...purchaseStatusData.map((item) => [item.name, item.orders, item.amount]),
      [],
      ["Top Suppliers"],
      ["Supplier", "Orders", "Total Spent"],
      ...report.topSuppliers.map((item) => [
        item.name || "",
        item.orderCount ?? 0,
        item.totalSpent ?? 0,
      ]),
    ];

    const csv = rows
      .map((row) =>
        row
          .map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\r\n");
    const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `pearls-inventory-report-${dateInputValue(new Date())}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex min-h-[420px] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#8f3908] border-t-transparent" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-5 pb-6"
    >
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Reports &amp; Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Inventory, stock movement, and purchasing insights.
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-2 no-print">
          <label className="text-xs font-semibold text-slate-600">
            From
            <span className="mt-1 flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
              <CalendarDays size={15} className="text-slate-400" />
              <input
                type="date"
                value={startDate}
                max={endDate || undefined}
                onChange={(event) => setStartDate(event.target.value)}
                className="w-[125px] bg-transparent text-xs text-slate-700 outline-none"
              />
            </span>
          </label>
          <label className="text-xs font-semibold text-slate-600">
            To
            <span className="mt-1 flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
              <CalendarDays size={15} className="text-slate-400" />
              <input
                type="date"
                value={endDate}
                min={startDate || undefined}
                onChange={(event) => setEndDate(event.target.value)}
                className="w-[125px] bg-transparent text-xs text-slate-700 outline-none"
              />
            </span>
          </label>
          <button
            onClick={loadReports}
            disabled={refreshing}
            className="inline-flex h-[38px] items-center gap-2 rounded-lg bg-[#8f3908] px-4 text-xs font-bold text-white shadow-sm transition hover:bg-[#174d87] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
            Apply
          </button>
          <button
            onClick={exportCsv}
            className="inline-flex h-[38px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
          >
            <Download size={14} />
            Export CSV
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex h-[38px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
          >
            <Printer size={14} />
            Print / PDF
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <AlertTriangle size={17} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Products"
          value={number(report.overview?.totalProducts)}
          helper="Products registered"
          icon={Package}
          tone="blue"
        />
        <StatCard
          title="Total Stock Units"
          value={number(report.overview?.totalStock)}
          helper="Units across inventory"
          icon={Boxes}
          tone="green"
        />
        <StatCard
          title="Low Stock Items"
          value={number(report.overview?.lowStockProducts)}
          helper="At or below reorder level"
          icon={AlertTriangle}
          tone="amber"
        />
        <StatCard
          title="Out of Stock"
          value={number(report.overview?.outOfStockProducts)}
          helper="Products with zero stock"
          icon={PackageCheck}
          tone="violet"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Inventory Selling Value"
          value={currency(report.inventoryValue?.totalSellingValue)}
          helper="Current stock × selling price"
          icon={TrendingUp}
          tone="blue"
        />
        <StatCard
          title="Inventory Cost Value"
          value={currency(report.inventoryValue?.totalCostValue)}
          helper="Current stock × purchase price"
          icon={Warehouse}
          tone="green"
        />
        <StatCard
          title="Potential Profit"
          value={currency(report.inventoryValue?.potentialProfit)}
          helper="Selling value less cost value"
          icon={Activity}
          tone="violet"
        />
        <StatCard
          title="Purchase Spend"
          value={currency(totalPurchaseSpend)}
          helper={`${number(totalPurchaseOrders)} purchase orders in selected period`}
          icon={ShoppingCart}
          tone="amber"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-5">
        <Panel
          title="Stock Movement Trend"
          subtitle="Movement quantity grouped by transaction date and type"
          className="xl:col-span-3"
        >
          {movementChart.data.length ? (
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={movementChart.data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid stroke="#ead4c9" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(value) => value.slice(5)} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  {movementChart.types.map((type, index) => (
                    <Area
                      key={type}
                      type="monotone"
                      dataKey={type}
                      name={type}
                      stackId="movement"
                      stroke={COLORS[index % COLORS.length]}
                      fill={COLORS[index % COLORS.length]}
                      fillOpacity={0.16}
                      connectNulls
                    />
                  ))}
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyChart message="No stock movements found for the selected dates." />
          )}
        </Panel>

        <Panel
          title="Inventory Value by Category"
          subtitle="Current inventory selling value"
          className="xl:col-span-2"
        >
          {categoryData.length ? (
            <>
              <div className="h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={55}
                      outerRadius={82}
                      paddingAngle={3}
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`${entry.name}-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => currency(value)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2">
                {categoryData.slice(0, 5).map((item, index) => (
                  <div key={`${item.name}-${index}`} className="flex items-center justify-between gap-3 text-xs">
                    <span className="flex min-w-0 items-center gap-2 text-slate-600">
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                      <span className="truncate">{item.name}</span>
                    </span>
                    <span className="shrink-0 font-bold text-slate-800">{currency(item.value)}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <EmptyChart message="No category valuation data is available." />
          )}
        </Panel>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Panel
          title="Warehouse Stock Distribution"
          subtitle="Current quantity and product count by warehouse"
        >
          {warehouseData.length ? (
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={warehouseData} margin={{ top: 8, right: 8, left: -18, bottom: 8 }}>
                  <CartesianGrid stroke="#ead4c9" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="totalStock" name="Stock Units" fill="#8f3908" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="productCount" name="Product Records" fill="#10b981" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyChart message="No warehouse stock records are available." />
          )}
        </Panel>

        <Panel
          title="Purchase Order Status"
          subtitle="Order count and purchase amount by current status"
        >
          {purchaseStatusData.length ? (
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={purchaseStatusData} margin={{ top: 8, right: 72, left: -18, bottom: 8 }}>
                  <CartesianGrid stroke="#ead4c9" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                  <YAxis yAxisId="orders" tick={{ fontSize: 10 }} />
                  <YAxis
                    yAxisId="amount"
                    orientation="right"
                    tick={{ fontSize: 10 }}
                    tickFormatter={(value) => currency(value)}
                    width={68}
                  />
                  <Tooltip formatter={(value, name) => [name === "Purchase Amount" ? currency(value) : number(value), name]} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar yAxisId="orders" dataKey="orders" name="Orders" fill="#8f3908" radius={[5, 5, 0, 0]} />
                  <Bar yAxisId="amount" dataKey="amount" name="Purchase Amount" fill="#10b981" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyChart message="No purchase orders found for the selected dates." />
          )}
        </Panel>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Panel title="Low Stock Alerts" subtitle="Products at or below their configured reorder level">
          {report.lowStock.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    {["Product", "SKU", "Current Stock", "Reorder Level", "Status"].map((heading) => (
                      <th key={heading} className="px-3 py-2 text-[10px] font-bold uppercase tracking-wide text-slate-500">{heading}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {report.lowStock.slice(0, 8).map((product) => {
                    const critical = Number(product.currentStock) === 0;
                    return (
                      <tr key={product._id || product.sku || product.name} className="border-b border-slate-100 last:border-0">
                        <td className="px-3 py-3 text-xs font-semibold text-slate-800">{product.name || "—"}</td>
                        <td className="px-3 py-3 text-xs text-slate-500">{product.sku || "—"}</td>
                        <td className={`px-3 py-3 text-xs font-bold ${critical ? "text-red-600" : "text-amber-600"}`}>{number(product.currentStock)}</td>
                        <td className="px-3 py-3 text-xs text-slate-600">{number(product.reorderLevel)}</td>
                        <td className="px-3 py-3">
                          <span className={`rounded-full px-2 py-1 text-[10px] font-bold ${critical ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"}`}>
                            {critical ? "Out of stock" : "Low stock"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyChart message="There are no low-stock products right now." />
          )}
        </Panel>

        <Panel title="Top Suppliers" subtitle="Suppliers ranked by purchase value in the selected period">
          {report.topSuppliers.length ? (
            <div className="space-y-3">
              {report.topSuppliers.slice(0, 8).map((supplier, index) => (
                <div key={supplier._id || supplier.name || index} className="flex items-center gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xs font-extrabold text-blue-700">
                    {index + 1}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-slate-800">{supplier.name || "Unknown supplier"}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">{number(supplier.orderCount)} orders</p>
                  </div>
                  <p className="shrink-0 text-xs font-extrabold text-slate-900">{currency(supplier.totalSpent)}</p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyChart message="No supplier purchase data is available for this period." />
          )}
        </Panel>
      </div>

      <div className="rounded-lg border border-blue-100 bg-blue-50/70 px-4 py-3 text-xs leading-5 text-blue-800">
        <strong>Report note:</strong> Inventory value and stock distribution show the current inventory snapshot.
        Stock movement and purchase analytics use the selected date range.
      </div>
    </motion.div>
  );
}
