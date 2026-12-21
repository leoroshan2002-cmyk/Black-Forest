
import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart3,
  ArrowLeft,
  Download,
  FileSpreadsheet,
  FileText,
  Search,
  ClipboardCheck,
  AlertTriangle,
  CheckCircle2,
  Package,
  TrendingUp,
  TrendingDown,
  Warehouse,
  CalendarDays,
} from "lucide-react";

const auditData = [
  {
    id: "AUD-00026",
    type: "Full Audit",
    warehouse: "Main Warehouse",
    date: "2026-11-29",
    auditor: "Kishore K",
    products: 42,
    matched: 37,
    shortage: 5,
    excess: 0,
    status: "Completed",
  },
  {
    id: "AUD-00025",
    type: "Cycle Count",
    warehouse: "Branch Warehouse",
    date: "2026-11-27",
    auditor: "Pavithra S",
    products: 28,
    matched: 28,
    shortage: 0,
    excess: 0,
    status: "Completed",
  },
  {
    id: "AUD-00024",
    type: "Spot Audit",
    warehouse: "Main Warehouse",
    date: "2026-11-25",
    auditor: "Leo R",
    products: 35,
    matched: 29,
    shortage: 0,
    excess: 6,
    status: "In Progress",
  },
  {
    id: "AUD-00023",
    type: "Full Audit",
    warehouse: "Cold Storage",
    date: "2026-11-20",
    auditor: "Kishore K",
    products: 50,
    matched: 42,
    shortage: 8,
    excess: 0,
    status: "Completed",
  },
  {
    id: "AUD-00022",
    type: "Cycle Count",
    warehouse: "Main Warehouse",
    date: "2026-11-15",
    auditor: "Pavithra S",
    products: 30,
    matched: 27,
    shortage: 2,
    excess: 1,
    status: "Completed",
  },
  {
    id: "AUD-00021",
    type: "Spot Audit",
    warehouse: "Branch Warehouse",
    date: "2026-11-10",
    auditor: "Leo R",
    products: 20,
    matched: 18,
    shortage: 2,
    excess: 0,
    status: "Completed",
  },
];

const formatDate = (date) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const AuditReports = () => {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [warehouseFilter, setWarehouseFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const filteredAudits = useMemo(() => {
    return auditData.filter((audit) => {
      const matchesSearch =
        audit.id.toLowerCase().includes(search.toLowerCase()) ||
        audit.auditor.toLowerCase().includes(search.toLowerCase()) ||
        audit.type.toLowerCase().includes(search.toLowerCase());

      const matchesWarehouse =
        warehouseFilter === "All" ||
        audit.warehouse === warehouseFilter;

      const matchesStatus =
        statusFilter === "All" || audit.status === statusFilter;

      const matchesStart = !startDate || audit.date >= startDate;
      const matchesEnd = !endDate || audit.date <= endDate;

      return (
        matchesSearch &&
        matchesWarehouse &&
        matchesStatus &&
        matchesStart &&
        matchesEnd
      );
    });
  }, [search, warehouseFilter, statusFilter, startDate, endDate]);

  const summary = useMemo(() => {
    return filteredAudits.reduce(
      (total, audit) => ({
        audits: total.audits + 1,
        products: total.products + audit.products,
        matched: total.matched + audit.matched,
        shortage: total.shortage + audit.shortage,
        excess: total.excess + audit.excess,
        completed:
          total.completed + (audit.status === "Completed" ? 1 : 0),
      }),
      {
        audits: 0,
        products: 0,
        matched: 0,
        shortage: 0,
        excess: 0,
        completed: 0,
      }
    );
  }, [filteredAudits]);

  const accuracy =
    summary.products > 0
      ? ((summary.matched / summary.products) * 100).toFixed(1)
      : "0.0";

  const warehouseSummary = useMemo(() => {
    const grouped = {};

    filteredAudits.forEach((audit) => {
      if (!grouped[audit.warehouse]) {
        grouped[audit.warehouse] = {
          warehouse: audit.warehouse,
          audits: 0,
          products: 0,
          matched: 0,
          shortage: 0,
          excess: 0,
        };
      }

      grouped[audit.warehouse].audits += 1;
      grouped[audit.warehouse].products += audit.products;
      grouped[audit.warehouse].matched += audit.matched;
      grouped[audit.warehouse].shortage += audit.shortage;
      grouped[audit.warehouse].excess += audit.excess;
    });

    return Object.values(grouped);
  }, [filteredAudits]);

  const exportCSV = () => {
    const headers = [
      "Audit ID",
      "Audit Type",
      "Warehouse",
      "Date",
      "Auditor",
      "Products",
      "Matched",
      "Shortage",
      "Excess",
      "Status",
    ];

    const rows = filteredAudits.map((audit) => [
      audit.id,
      audit.type,
      audit.warehouse,
      audit.date,
      audit.auditor,
      audit.products,
      audit.matched,
      audit.shortage,
      audit.excess,
      audit.status,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "inventory-audit-report.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const clearFilters = () => {
    setSearch("");
    setWarehouseFilter("All");
    setStatusFilter("All");
    setStartDate("");
    setEndDate("");
  };

  const statCards = [
    {
      label: "Total Audits",
      value: summary.audits,
      icon: ClipboardCheck,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Products Verified",
      value: summary.products,
      icon: Package,
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Stock Accuracy",
      value: `${accuracy}%`,
      icon: TrendingUp,
      color: "bg-green-50 text-green-600",
    },
    {
      label: "Completed Audits",
      value: summary.completed,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

  const inputClass =
    "h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-[#8f3908] focus:ring-2 focus:ring-blue-100";

  return (
    <div className="w-full min-w-0 space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <button
            type="button"
            onClick={() => navigate("/audit")}
            className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-[#8f3908]"
          >
            <ArrowLeft size={16} />
            Back to Audit Dashboard
          </button>

          <div className="flex items-center gap-2">
            <BarChart3 size={23} className="text-[#8f3908]" />
            <h1 className="text-xl font-bold text-slate-800">
              Audit Reports & Analytics
            </h1>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Review stock accuracy, audit performance and warehouse discrepancies.
          </p>
        </div>

        <button
          type="button"
          onClick={exportCSV}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#8f3908] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#174b85]"
        >
          <Download size={17} />
          Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-bold text-slate-800">Report Filters</h2>
          <button
            type="button"
            onClick={clearFilters}
            className="text-sm font-semibold text-[#8f3908] hover:underline"
          >
            Clear filters
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          <div className="relative">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search audit..."
              className={`${inputClass} pl-9`}
            />
          </div>

          <select
            value={warehouseFilter}
            onChange={(e) => setWarehouseFilter(e.target.value)}
            className={inputClass}
          >
            <option value="All">All Warehouses</option>
            <option value="Main Warehouse">Main Warehouse</option>
            <option value="Branch Warehouse">Branch Warehouse</option>
            <option value="Cold Storage">Cold Storage</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={inputClass}
          >
            <option value="All">All Statuses</option>
            <option value="Completed">Completed</option>
            <option value="In Progress">In Progress</option>
          </select>

          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className={inputClass}
            aria-label="Start date"
          />

          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className={inputClass}
            aria-label="End date"
          />
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {stat.label}
                  </p>
                  <h3 className="mt-2 text-2xl font-bold text-slate-900">
                    {stat.value}
                  </h3>
                </div>

                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.color}`}>
                  <Icon size={22} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Accuracy and Variance */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-slate-800">
                Overall Stock Accuracy
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Matched products compared to verified products
              </p>
            </div>
            <div className="rounded-lg bg-green-50 p-2 text-green-600">
              <TrendingUp size={20} />
            </div>
          </div>

          <div className="mt-6 flex items-end justify-between">
            <span className="text-4xl font-bold text-slate-900">
              {accuracy}%
            </span>
            <span className="text-sm text-slate-500">
              {summary.matched} / {summary.products} matched
            </span>
          </div>

          <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-[#8f3908] transition-all"
              style={{ width: `${accuracy}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-bold text-slate-800">
            Stock Variance Overview
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Total discrepancy units across filtered audits
          </p>

          <div className="mt-6 grid grid-cols-2 gap-4">
            <div className="rounded-lg bg-red-50 p-4">
              <div className="flex items-center gap-2 text-red-600">
                <TrendingDown size={18} />
                <span className="text-xs font-semibold">Shortage</span>
              </div>
              <p className="mt-2 text-2xl font-bold text-red-700">
                {summary.shortage}
              </p>
              <p className="text-xs text-red-600">Units</p>
            </div>

            <div className="rounded-lg bg-green-50 p-4">
              <div className="flex items-center gap-2 text-green-600">
                <TrendingUp size={18} />
                <span className="text-xs font-semibold">Excess</span>
              </div>
              <p className="mt-2 text-2xl font-bold text-green-700">
                {summary.excess}
              </p>
              <p className="text-xs text-green-600">Units</p>
            </div>
          </div>
        </div>
      </div>

      {/* Warehouse Summary */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-4">
          <Warehouse size={19} className="text-[#8f3908]" />
          <div>
            <h2 className="font-bold text-slate-800">
              Warehouse-wise Performance
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Comparison of audit results across warehouses
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-4">Warehouse</th>
                <th className="px-5 py-4">Audits</th>
                <th className="px-5 py-4">Products</th>
                <th className="px-5 py-4">Matched</th>
                <th className="px-5 py-4">Shortage</th>
                <th className="px-5 py-4">Excess</th>
                <th className="px-5 py-4">Accuracy</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {warehouseSummary.length > 0 ? (
                warehouseSummary.map((item) => {
                  const warehouseAccuracy =
                    item.products > 0
                      ? ((item.matched / item.products) * 100).toFixed(1)
                      : "0.0";

                  return (
                    <tr key={item.warehouse} className="hover:bg-slate-50">
                      <td className="px-5 py-4 font-semibold text-slate-800">
                        {item.warehouse}
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {item.audits}
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {item.products}
                      </td>
                      <td className="px-5 py-4 font-medium text-green-700">
                        {item.matched}
                      </td>
                      <td className="px-5 py-4 font-medium text-red-600">
                        {item.shortage}
                      </td>
                      <td className="px-5 py-4 font-medium text-amber-600">
                        {item.excess}
                      </td>
                      <td className="px-5 py-4">
                        <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-bold text-[#8f3908]">
                          {warehouseAccuracy}%
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="7" className="px-5 py-10 text-center text-sm text-slate-500">
                    No warehouse data found for the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Audit History */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-4">
          <FileSpreadsheet size={19} className="text-[#8f3908]" />
          <div>
            <h2 className="font-bold text-slate-800">
              Audit Report History
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Detailed audit records based on the selected filters
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-4">Audit ID</th>
                <th className="px-5 py-4">Type</th>
                <th className="px-5 py-4">Warehouse</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4">Auditor</th>
                <th className="px-5 py-4">Matched</th>
                <th className="px-5 py-4">Variance</th>
                <th className="px-5 py-4">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredAudits.length > 0 ? (
                filteredAudits.map((audit) => (
                  <tr key={audit.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4 font-bold text-[#8f3908]">
                      {audit.id}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {audit.type}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {audit.warehouse}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {formatDate(audit.date)}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {audit.auditor}
                    </td>
                    <td className="px-5 py-4 font-medium text-green-700">
                      {audit.matched}/{audit.products}
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-red-600">
                        -{audit.shortage}
                      </span>
                      <span className="mx-1 text-slate-300">/</span>
                      <span className="text-green-600">
                        +{audit.excess}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        audit.status === "Completed"
                          ? "bg-green-50 text-green-700"
                          : "bg-amber-50 text-amber-700"
                      }`}>
                        {audit.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="px-5 py-10 text-center text-sm text-slate-500">
                    No audit records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-200 px-5 py-3 text-xs text-slate-500">
          Showing {filteredAudits.length} of {auditData.length} audit records
        </div>
      </div>

      {/* Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4">
        <CalendarDays
          size={19}
          className="mt-0.5 shrink-0 text-[#8f3908]"
        />
        <div>
          <h3 className="text-sm font-bold text-slate-800">
            Report Data
          </h3>
          <p className="mt-1 text-xs leading-5 text-slate-600">
            These reports currently use demonstration audit records.
            Connect the audit API to display live records and approved
            stock adjustments.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuditReports;
