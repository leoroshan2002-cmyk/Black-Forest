import { useCallback, useEffect, useMemo, useState } from "react";
import Adjustment from "./Adjustment";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock3,
  History,
  Layers,
  Package,
  Plus,
  ScanLine,
  Search,
  SlidersHorizontal,
  Trash2,
  TrendingDown,
  TrendingUp,
  X,
} from "lucide-react";
import {
  inventoryMaintenanceAPI,
  productAPI,
  warehouseAPI,
} from "../../api";

const tabs = [
  { id: "adjustments", label: "Adjustments", icon: SlidersHorizontal },
  { id: "stock-count", label: "Stock Count", icon: ClipboardList },
  { id: "cycle-count", label: "Cycle Count", icon: ScanLine },
  { id: "adjustment-history", label: "Adjustment History", icon: History },
];

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-700 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100 placeholder:text-slate-400";

const localDate = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const errorMessage = (error) =>
  error.response?.data?.message || error.message || "Request failed.";

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";

const formatCurrency = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

function StatCard({ icon: Icon, label, value, note, tone = "purple" }) {
  const tones = {
    purple: "bg-violet-50 text-violet-700",
    green: "bg-emerald-50 text-emerald-600",
    red: "bg-rose-50 text-rose-600",
    blue: "bg-blue-50 text-blue-700",
  };
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm">
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tones[tone]}`}>
        <Icon size={21} />
      </div>
      <div className="min-w-0">
        <p className="truncate text-[11px] font-semibold text-slate-500">{label}</p>
        <p className="mt-1 truncate text-[22px] font-extrabold leading-none tracking-tight text-slate-900">
          {value}
        </p>
        <p className="mt-1 text-[10px] text-slate-500">{note}</p>
      </div>
    </div>
  );
}

function Status({ value }) {
  const completed = value === "Completed" || value === "Applied";
  const style = completed
    ? "bg-emerald-50 text-emerald-700"
    : value === "Pending"
      ? "bg-amber-50 text-amber-700"
      : "bg-blue-50 text-blue-700";
  const Icon = completed ? CheckCircle2 : Clock3;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold ${style}`}>
      <Icon size={11} />
      {value}
    </span>
  );
}

function Modal({ title, onClose, children, wide = false }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className={`max-h-[92vh] w-full ${wide ? "max-w-3xl" : "max-w-xl"} overflow-y-auto rounded-2xl bg-white shadow-2xl`}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h3 className="text-base font-extrabold text-slate-900">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </motion.div>
    </div>
  );
}

export default function InventoryMaintenance() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = tabs.some((tab) => tab.id === searchParams.get("tab"))
    ? searchParams.get("tab")
    : "adjustments";
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [counts, setCounts] = useState([]);
  const [adjustmentData, setAdjustmentData] = useState({
    adjustments: [],
    total: 0,
    page: 1,
    pages: 1,
    summary: {},
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [modal, setModal] = useState("");
  const [selectedCount, setSelectedCount] = useState(null);
  const [countedQuantities, setCountedQuantities] = useState({});
  const [saving, setSaving] = useState(false);
  const [adjustmentPage, setAdjustmentPage] = useState(1);
  const [filters, setFilters] = useState({
    search: "",
    type: "",
    startDate: "",
    endDate: "",
  });
  const [adjustmentForm, setAdjustmentForm] = useState({
    product: "",
    warehouse: "",
    type: "Increase",
    quantity: "",
    reason: "",
  });
  const [countForm, setCountForm] = useState({
    warehouse: "",
    product: "",
    countDate: localDate(),
    nextCountDate: localDate(),
    frequency: "Weekly",
    assignedTo: "",
    notes: "",
  });

  const loadReferenceData = useCallback(async () => {
    try {
      const [productResponse, warehouseResponse] = await Promise.all([
        productAPI.getAll({ limit: 100, status: "active" }),
        warehouseAPI.getAll({ status: "Active" }),
      ]);
      const firstPageProducts = productResponse.data.products || [];
      const remainingPages = await Promise.all(
        Array.from(
          { length: Math.max(0, (productResponse.data.pages || 1) - 1) },
          (_, index) =>
            productAPI.getAll({ limit: 100, page: index + 2, status: "active" }),
        ),
      );
      setProducts([
        ...firstPageProducts,
        ...remainingPages.flatMap((response) => response.data.products || []),
      ]);
      setWarehouses(warehouseResponse.data.warehouses || []);
    } catch (requestError) {
      setError(errorMessage(requestError));
    }
  }, []);

  const loadCounts = useCallback(async () => {
    try {
      const response = await inventoryMaintenanceAPI.getCounts();
      setCounts(response.data.counts || []);
    } catch (requestError) {
      setError(errorMessage(requestError));
    }
  }, []);

  const loadAdjustments = useCallback(async () => {
    try {
      const response = await inventoryMaintenanceAPI.getAdjustments({
        ...filters,
        page: adjustmentPage,
        limit: 20,
      });
      setAdjustmentData(response.data);
    } catch (requestError) {
      setError(errorMessage(requestError));
    }
  }, [adjustmentPage, filters]);

  useEffect(() => {
    setLoading(true);
    Promise.all([loadReferenceData(), loadCounts()]).finally(() =>
      setLoading(false),
    );
  }, [loadReferenceData, loadCounts]);

  useEffect(() => {
    loadAdjustments();
  }, [loadAdjustments]);

  const activeCounts = useMemo(
    () =>
      counts.filter((count) =>
        activeTab === "stock-count"
          ? count.type === "Stock Count"
          : count.type === "Cycle Count",
      ),
    [activeTab, counts],
  );

  const changeTab = (id) => {
    setSearchParams(id === "adjustments" ? {} : { tab: id });
    setNotice("");
  };

  const submitAdjustment = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const response = await inventoryMaintenanceAPI.createAdjustment({
        ...adjustmentForm,
        quantity: Number(adjustmentForm.quantity),
      });
      setNotice(
        `${response.data.adjustment.reference} was applied and stock history was updated.`,
      );
      setAdjustmentForm({
        product: "",
        warehouse: "",
        type: "Increase",
        quantity: "",
        reason: "",
      });
      setModal("");
      setAdjustmentPage(1);
      await loadAdjustments();
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setSaving(false);
    }
  };

  const submitCount = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload =
        activeTab === "stock-count"
          ? {
              type: "Stock Count",
              warehouse: countForm.warehouse,
              countDate: countForm.countDate,
              assignedTo: countForm.assignedTo,
              notes: countForm.notes,
            }
          : {
              type: "Cycle Count",
              warehouse: countForm.warehouse,
              product: countForm.product,
              countDate: countForm.countDate,
              nextCountDate: countForm.nextCountDate,
              frequency: countForm.frequency,
              assignedTo: countForm.assignedTo,
              notes: countForm.notes,
            };
      const response = await inventoryMaintenanceAPI.createCount(payload);
      setNotice(`${response.data.count.referenceNo} was created.`);
      setModal("");
      setCountForm({
        warehouse: "",
        product: "",
        countDate: localDate(),
        nextCountDate: localDate(),
        frequency: "Weekly",
        assignedTo: "",
        notes: "",
      });
      await loadCounts();
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setSaving(false);
    }
  };

  const openCount = (count) => {
    setSelectedCount(count);
    setCountedQuantities(
      Object.fromEntries(
        count.items.map((item) => [
          item.product._id,
          item.countedQuantity ?? "",
        ]),
      ),
    );
    setModal("count-details");
  };

  const saveCount = async (status) => {
    if (!selectedCount) return;
    setSaving(true);
    setError("");
    try {
      const response = await inventoryMaintenanceAPI.updateCount(
        selectedCount._id,
        {
          status,
          assignedTo: selectedCount.assignedTo,
          notes: selectedCount.notes,
          items: selectedCount.items.map((item) => ({
            product: item.product._id,
            countedQuantity:
              countedQuantities[item.product._id] === ""
                ? null
                : Number(countedQuantities[item.product._id]),
          })),
        },
      );
      setNotice(
        status === "Completed"
          ? `${response.data.count.referenceNo} was completed and inventory was reconciled.`
          : `${response.data.count.referenceNo} was saved.`,
      );
      setModal("");
      setSelectedCount(null);
      await Promise.all([loadCounts(), loadAdjustments()]);
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setSaving(false);
    }
  };

  const removeCount = async (count) => {
    if (!window.confirm(`Delete ${count.referenceNo}?`)) return;
    setError("");
    try {
      await inventoryMaintenanceAPI.deleteCount(count._id);
      setNotice(`${count.referenceNo} was deleted.`);
      await loadCounts();
    } catch (requestError) {
      setError(errorMessage(requestError));
    }
  };

  const summary = adjustmentData.summary || {};
  const adjustments = adjustmentData.adjustments || [];
  const countStats = {
    total: activeCounts.length,
    completed: activeCounts.filter((count) => count.status === "Completed").length,
    outstanding: activeCounts.filter((count) => count.status !== "Completed").length,
  };
  const selectedProduct = products.find(
    (product) => product._id === adjustmentForm.product,
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold tracking-tight text-slate-900">
            Inventory Maintenance
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Manage live stock counts, cycle counts, and inventory adjustments
          </p>
        </div>
        <span className="rounded-lg bg-violet-50 px-3 py-2 text-[11px] font-bold text-violet-700">
          Inventory Control
        </span>
      </div>

      <div className="flex gap-2 overflow-x-auto border-b border-slate-200 pb-2">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => changeTab(id)}
            className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold transition ${
              activeTab === id
                ? "bg-violet-700 text-white shadow-md shadow-violet-200"
                : "border border-slate-200 bg-white text-slate-600 hover:border-violet-200 hover:text-violet-700"
            }`}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>

      {error && (
        <div className="flex items-start justify-between gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
          <p>{error}</p>
          <button onClick={() => setError("")} aria-label="Dismiss error">
            <X size={14} />
          </button>
        </div>
      )}
      {notice && (
        <div className="flex items-start justify-between gap-3 rounded-lg border border-emerald-100 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
          <p>{notice}</p>
          <button onClick={() => setNotice("")} aria-label="Dismiss message">
            <X size={14} />
          </button>
        </div>
      )}

      {(activeTab === "adjustments" || activeTab === "adjustment-history") && (
        <>
          {activeTab === "adjustments" && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                icon={Package}
                label="Total Adjustments"
                value={summary.total || 0}
                note="This month"
              />
              <StatCard
                icon={TrendingUp}
                label="Increases (Add Stock)"
                value={summary.increases || 0}
                note="This month"
                tone="green"
              />
              <StatCard
                icon={TrendingDown}
                label="Decreases (Remove Stock)"
                value={summary.decreases || 0}
                note="This month"
                tone="red"
              />
              <StatCard
                icon={Layers}
                label="Value Impact"
                value={formatCurrency(summary.valueImpact)}
                note="This month"
                tone="blue"
              />
            </div>
          )}

          <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm xl:flex-row xl:items-center">
            <div className="relative min-w-0 flex-1">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={filters.search}
                onChange={(event) => {
                  setAdjustmentPage(1);
                  setFilters({ ...filters, search: event.target.value });
                }}
                placeholder="Search reference, product, or reason..."
                className={`${inputClass} pl-9`}
              />
            </div>
            <select
              value={filters.type}
              onChange={(event) => {
                setAdjustmentPage(1);
                setFilters({ ...filters, type: event.target.value });
              }}
              className={`${inputClass} xl:w-36`}
              aria-label="Filter by adjustment type"
            >
              <option value="">All types</option>
              <option value="Increase">Increase</option>
              <option value="Decrease">Decrease</option>
            </select>
            <input
              type="date"
              value={filters.startDate}
              onChange={(event) => {
                setAdjustmentPage(1);
                setFilters({ ...filters, startDate: event.target.value });
              }}
              className={`${inputClass} xl:w-40`}
              aria-label="Start date"
            />
            <input
              type="date"
              value={filters.endDate}
              onChange={(event) => {
                setAdjustmentPage(1);
                setFilters({ ...filters, endDate: event.target.value });
              }}
              className={`${inputClass} xl:w-40`}
              aria-label="End date"
            />
            {activeTab === "adjustments" && (
              <button
                onClick={() => setModal("adjustment")}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-violet-700 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-violet-200 transition hover:bg-violet-800"
              >
                <Plus size={15} />
                Create Adjustment
              </button>
            )}
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left">
                <thead className="bg-slate-50">
                  <tr>
                    {[
                      "Reference No.",
                      "Date",
                      "Type",
                      "Product",
                      "Warehouse",
                      "Quantity Change",
                      "Reason",
                      "Value (₹)",
                      "Status",
                    ].map((heading) => (
                      <th
                        key={heading}
                        className="px-3 py-3 text-[10px] font-extrabold uppercase tracking-wide text-slate-600"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {adjustments.map((item) => {
                    const increase = item.quantityChange > 0;
                    return (
                      <tr key={item._id} className="transition hover:bg-violet-50/30">
                        <td className="px-3 py-3 text-[11px] font-extrabold text-violet-700">
                          {item.reference || "—"}
                        </td>
                        <td className="px-3 py-3 text-[11px] text-slate-600">
                          {formatDate(item.createdAt)}
                        </td>
                        <td className="px-3 py-3">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold ${
                              increase
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-rose-50 text-rose-700"
                            }`}
                          >
                            {increase ? (
                              <ArrowUpRight size={12} />
                            ) : (
                              <ArrowDownRight size={12} />
                            )}
                            {increase ? "Increase" : "Decrease"}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-[11px] font-bold text-slate-800">
                          {item.product?.name || "Product removed"}
                          {item.product?.sku && (
                            <span className="mt-0.5 block text-[10px] font-medium text-slate-400">
                              SKU: {item.product.sku}
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-3 text-[11px] text-slate-600">
                          {item.warehouse?.name || "—"}
                        </td>
                        <td
                          className={`px-3 py-3 text-[11px] font-extrabold ${
                            increase ? "text-emerald-700" : "text-rose-600"
                          }`}
                        >
                          {increase ? "+" : ""}
                          {item.quantityChange} {item.product?.unit || ""}
                        </td>
                        <td className="max-w-48 px-3 py-3 text-[11px] text-slate-600">
                          {item.notes || "—"}
                        </td>
                        <td className="px-3 py-3 text-[11px] font-semibold text-slate-700">
                          {formatCurrency(Math.abs(item.totalValue))}
                        </td>
                        <td className="px-3 py-3">
                          <Status value="Applied" />
                        </td>
                      </tr>
                    );
                  })}
                  {!loading && adjustments.length === 0 && (
                    <tr>
                      <td colSpan="9" className="px-4 py-12 text-center text-xs text-slate-500">
                        No saved adjustments match your filters.
                      </td>
                    </tr>
                  )}
                  {loading && (
                    <tr>
                      <td colSpan="9" className="px-4 py-12 text-center text-xs text-slate-500">
                        Loading inventory records...
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3">
              <p className="text-[11px] text-slate-500">
                {adjustmentData.total || 0} adjustment records
              </p>
              <div className="flex items-center gap-1">
                <button
                  disabled={adjustmentPage <= 1}
                  onClick={() => setAdjustmentPage((page) => page - 1)}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 disabled:opacity-40"
                  aria-label="Previous page"
                >
                  <ChevronLeft size={14} />
                </button>
                <span className="px-3 text-xs font-bold text-violet-700">
                  {adjustmentPage} / {adjustmentData.pages || 1}
                </span>
                <button
                  disabled={adjustmentPage >= (adjustmentData.pages || 1)}
                  onClick={() => setAdjustmentPage((page) => page + 1)}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 disabled:opacity-40"
                  aria-label="Next page"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {(activeTab === "stock-count" || activeTab === "cycle-count") && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                {activeTab === "stock-count" ? "Stock Counts" : "Cycle Counts"}
              </h3>
              <p className="mt-1 text-[11px] text-slate-500">
                {activeTab === "stock-count"
                  ? "Compare counted quantities with live warehouse stock."
                  : "Schedule recurring counts for individual products."}
              </p>
            </div>
            <button
              onClick={() => setModal("count-create")}
              className="inline-flex items-center gap-2 rounded-lg bg-violet-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-violet-800"
            >
              <Plus size={14} />
              {activeTab === "stock-count" ? "Start Stock Count" : "Create Cycle Count"}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <StatCard icon={ClipboardList} label="Total Plans" value={countStats.total} note="Saved count sessions" />
            <StatCard icon={CheckCircle2} label="Completed" value={countStats.completed} note="Reconciled with inventory" tone="green" />
            <StatCard icon={Clock3} label="Open Counts" value={countStats.outstanding} note="Pending or in progress" tone="blue" />
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left">
                <thead className="bg-slate-50">
                  <tr>
                    {[
                      "Reference No.",
                      activeTab === "cycle-count" ? "Next Count Date" : "Count Date",
                      "Warehouse",
                      activeTab === "stock-count" ? "Products" : "Product / Frequency",
                      "Counted",
                      "Variance",
                      "Status",
                      "Actions",
                    ].map((heading) => (
                      <th key={heading} className="px-4 py-3 text-[10px] font-extrabold uppercase tracking-wide text-slate-600">
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeCounts.map((count) => {
                    const counted = count.items.filter(
                      (item) => item.countedQuantity !== null,
                    ).length;
                    const variance = count.items.reduce(
                      (total, item) =>
                        total +
                        (item.countedQuantity === null
                          ? 0
                          : item.countedQuantity - item.expectedQuantity),
                      0,
                    );
                    return (
                      <tr key={count._id} className="hover:bg-violet-50/30">
                        <td className="px-4 py-3 text-xs font-extrabold text-violet-700">
                          {count.referenceNo}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600">
                          {formatDate(
                            activeTab === "cycle-count"
                              ? count.nextCountDate || count.countDate
                              : count.countDate,
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-700">
                          {count.warehouse?.name || "Warehouse removed"}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-700">
                          {activeTab === "stock-count"
                            ? `${count.items.length} products`
                            : `${count.items[0]?.product?.name || "Product removed"} · ${count.frequency}`}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-700">
                          {counted} / {count.items.length}
                        </td>
                        <td className={`px-4 py-3 text-xs font-bold ${variance < 0 ? "text-rose-600" : variance > 0 ? "text-emerald-700" : "text-slate-500"}`}>
                          {variance > 0 ? "+" : ""}
                          {variance}
                        </td>
                        <td className="px-4 py-3">
                          <Status value={count.status} />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => openCount(count)}
                              className="text-[11px] font-bold text-violet-700 hover:underline"
                            >
                              {count.status === "Completed" ? "View" : "Count"}
                            </button>
                            {count.status !== "Completed" && (
                              <button
                                onClick={() => removeCount(count)}
                                className="text-rose-500 hover:text-rose-700"
                                title="Delete count"
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {!loading && activeCounts.length === 0 && (
                    <tr>
                      <td colSpan="8" className="px-4 py-12 text-center text-xs text-slate-500">
                        No count sessions have been created.
                      </td>
                    </tr>
                  )}
                  {loading && (
                    <tr>
                      <td colSpan="8" className="px-4 py-12 text-center text-xs text-slate-500">
                        Loading count sessions...
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {modal === "adjustment" && (
        <Modal title="Create Stock Adjustment" onClose={() => setModal("")} wide>
          <form onSubmit={submitAdjustment} className="space-y-4 p-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-[11px] font-bold text-slate-600">
                Product
                <select
                  required
                  value={adjustmentForm.product}
                  onChange={(event) =>
                    setAdjustmentForm({ ...adjustmentForm, product: event.target.value })
                  }
                  className={`${inputClass} mt-1.5`}
                >
                  <option value="">Select a product</option>
                  {products.map((product) => (
                    <option key={product._id} value={product._id}>
                      {product.name} {product.sku ? `(${product.sku})` : ""}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-[11px] font-bold text-slate-600">
                Warehouse
                <select
                  required
                  value={adjustmentForm.warehouse}
                  onChange={(event) =>
                    setAdjustmentForm({ ...adjustmentForm, warehouse: event.target.value })
                  }
                  className={`${inputClass} mt-1.5`}
                >
                  <option value="">Select a warehouse</option>
                  {warehouses.map((warehouse) => (
                    <option key={warehouse._id} value={warehouse._id}>
                      {warehouse.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-[11px] font-bold text-slate-600">
                Adjustment Type
                <select
                  value={adjustmentForm.type}
                  onChange={(event) =>
                    setAdjustmentForm({ ...adjustmentForm, type: event.target.value })
                  }
                  className={`${inputClass} mt-1.5`}
                >
                  <option>Increase</option>
                  <option>Decrease</option>
                </select>
              </label>
              <label className="text-[11px] font-bold text-slate-600">
                Quantity {selectedProduct?.unit ? `(${selectedProduct.unit})` : ""}
                <input
                  required
                  type="number"
                  min="0.001"
                  step="any"
                  value={adjustmentForm.quantity}
                  onChange={(event) =>
                    setAdjustmentForm({ ...adjustmentForm, quantity: event.target.value })
                  }
                  className={`${inputClass} mt-1.5`}
                />
              </label>
              <label className="text-[11px] font-bold text-slate-600 sm:col-span-2">
                Reason
                <input
                  required
                  value={adjustmentForm.reason}
                  onChange={(event) =>
                    setAdjustmentForm({ ...adjustmentForm, reason: event.target.value })
                  }
                  className={`${inputClass} mt-1.5`}
                  placeholder="Explain why this stock adjustment is needed"
                />
              </label>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
              <button type="button" onClick={() => setModal("")} className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600">
                Cancel
              </button>
              <button disabled={saving} type="submit" className="rounded-lg bg-violet-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-violet-800 disabled:opacity-60">
                {saving ? "Saving..." : "Apply Adjustment"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {modal === "count-create" && (
        <Modal
          title={activeTab === "stock-count" ? "Start Stock Count" : "Create Cycle Count"}
          onClose={() => setModal("")}
        >
          <form onSubmit={submitCount} className="space-y-4 p-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-[11px] font-bold text-slate-600 sm:col-span-2">
                Warehouse
                <select
                  required
                  value={countForm.warehouse}
                  onChange={(event) =>
                    setCountForm({ ...countForm, warehouse: event.target.value })
                  }
                  className={`${inputClass} mt-1.5`}
                >
                  <option value="">Select a warehouse</option>
                  {warehouses.map((warehouse) => (
                    <option key={warehouse._id} value={warehouse._id}>
                      {warehouse.name}
                    </option>
                  ))}
                </select>
              </label>
              {activeTab === "cycle-count" && (
                <>
                  <label className="text-[11px] font-bold text-slate-600 sm:col-span-2">
                    Product
                    <select
                      required
                      value={countForm.product}
                      onChange={(event) =>
                        setCountForm({ ...countForm, product: event.target.value })
                      }
                      className={`${inputClass} mt-1.5`}
                    >
                      <option value="">Select a product</option>
                      {products.map((product) => (
                        <option key={product._id} value={product._id}>
                          {product.name} {product.sku ? `(${product.sku})` : ""}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="text-[11px] font-bold text-slate-600">
                    Frequency
                    <select
                      value={countForm.frequency}
                      onChange={(event) =>
                        setCountForm({ ...countForm, frequency: event.target.value })
                      }
                      className={`${inputClass} mt-1.5`}
                    >
                      {["Weekly", "Monthly", "Quarterly", "Custom"].map((frequency) => (
                        <option key={frequency}>{frequency}</option>
                      ))}
                    </select>
                  </label>
                  <label className="text-[11px] font-bold text-slate-600">
                    Next Count Date
                    <input
                      required
                      type="date"
                      value={countForm.nextCountDate}
                      onChange={(event) =>
                        setCountForm({ ...countForm, nextCountDate: event.target.value })
                      }
                      className={`${inputClass} mt-1.5`}
                    />
                  </label>
                </>
              )}
              <label className="text-[11px] font-bold text-slate-600">
                Count Date
                <input
                  required
                  type="date"
                  value={countForm.countDate}
                  onChange={(event) =>
                    setCountForm({ ...countForm, countDate: event.target.value })
                  }
                  className={`${inputClass} mt-1.5`}
                />
              </label>
              <label className="text-[11px] font-bold text-slate-600">
                Assigned To
                <input
                  value={countForm.assignedTo}
                  onChange={(event) =>
                    setCountForm({ ...countForm, assignedTo: event.target.value })
                  }
                  className={`${inputClass} mt-1.5`}
                  placeholder="Optional"
                />
              </label>
              <label className="text-[11px] font-bold text-slate-600 sm:col-span-2">
                Notes
                <textarea
                  rows="2"
                  value={countForm.notes}
                  onChange={(event) =>
                    setCountForm({ ...countForm, notes: event.target.value })
                  }
                  className={`${inputClass} mt-1.5`}
                />
              </label>
            </div>
            <p className="rounded-lg bg-blue-50 p-3 text-[11px] leading-5 text-blue-800">
              {activeTab === "stock-count"
                ? "Products and expected quantities are loaded from this warehouse's current stock."
                : "The cycle count will use the selected product's live warehouse quantity."}
            </p>
            <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
              <button type="button" onClick={() => setModal("")} className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600">
                Cancel
              </button>
              <button disabled={saving} type="submit" className="rounded-lg bg-violet-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-violet-800 disabled:opacity-60">
                {saving ? "Saving..." : "Create Count"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {modal === "count-details" && selectedCount && (
        <Modal
          title={`${selectedCount.referenceNo} · ${selectedCount.type}`}
          onClose={() => setModal("")}
          wide
        >
          <div className="space-y-4 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-600">
                {selectedCount.warehouse?.name} · {formatDate(selectedCount.countDate)}
              </span>
              <Status value={selectedCount.status} />
            </div>
            {selectedCount.assignedTo && (
              <p className="text-xs text-slate-500">Assigned to: {selectedCount.assignedTo}</p>
            )}
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full min-w-[560px] text-left">
                <thead className="bg-slate-50">
                  <tr>
                    {["Product", "SKU", "System Quantity", "Counted Quantity"].map((heading) => (
                      <th key={heading} className="px-3 py-3 text-[10px] font-extrabold uppercase text-slate-600">
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {selectedCount.items.map((item) => (
                    <tr key={item.product._id}>
                      <td className="px-3 py-3 text-xs font-bold text-slate-800">
                        {item.product.name}
                      </td>
                      <td className="px-3 py-3 text-xs text-slate-500">
                        {item.product.sku || "—"}
                      </td>
                      <td className="px-3 py-3 text-xs text-slate-700">
                        {item.expectedQuantity} {item.product.unit || ""}
                      </td>
                      <td className="px-3 py-3">
                        {selectedCount.status === "Completed" ? (
                          <span className="text-xs font-bold text-slate-800">
                            {item.countedQuantity} {item.product.unit || ""}
                          </span>
                        ) : (
                          <input
                            type="number"
                            min="0"
                            step="any"
                            value={countedQuantities[item.product._id] ?? ""}
                            onChange={(event) =>
                              setCountedQuantities({
                                ...countedQuantities,
                                [item.product._id]: event.target.value,
                              })
                            }
                            className={`${inputClass} max-w-40`}
                            aria-label={`Counted quantity for ${item.product.name}`}
                          />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {selectedCount.status !== "Completed" && (
              <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  disabled={saving}
                  onClick={() => saveCount("In Progress")}
                  className="rounded-lg border border-blue-200 px-4 py-2.5 text-xs font-bold text-blue-700 disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Progress"}
                </button>
                <button
                  disabled={
                    saving ||
                    selectedCount.items.some(
                      (item) =>
                        countedQuantities[item.product._id] === "" ||
                        countedQuantities[item.product._id] === undefined,
                    )
                  }
                  onClick={() => saveCount("Completed")}
                  className="rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50"
                >
                  Complete & Reconcile Stock
                </button>
              </div>
            )}
          </div>
        </Modal>
      )}
    </motion.div>
  );
}
