
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ClipboardList, CheckCircle2, Clock3, AlertTriangle,
  Search, Plus, Eye, X, CalendarDays, Warehouse,
  ArrowUpRight, RefreshCw, Filter
} from "lucide-react";

const initialAudits = [
  {
    id: "AUD-00026",
    type: "Full Audit",
    warehouse: "Main Warehouse",
    date: "14 Dec 2026",
    auditor: "Kishore",
    initials: "KI",
    products: 120,
    variance: -5,
    status: "In Progress",
  },
  {
    id: "AUD-00025",
    type: "Cycle Count",
    warehouse: "Chennai Warehouse",
    date: "12 Dec 2026",
    auditor: "Harshini",
    initials: "HA",
    products: 45,
    variance: 0,
    status: "Completed",
  },
  {
    id: "AUD-00024",
    type: "Full Audit",
    warehouse: "Coimbatore Warehouse",
    date: "10 Dec 2026",
    auditor: "Sundar",
    initials: "SU",
    products: 180,
    variance: 12,
    status: "Discrepancy",
  },
  {
    id: "AUD-00023",
    type: "Spot Audit",
    warehouse: "Main Warehouse",
    date: "08 Dec 2026",
    auditor: "Kishore",
    initials: "KI",
    products: 25,
    variance: -3,
    status: "Completed",
  },
];

const statusStyle = {
  Completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  "In Progress": "bg-blue-50 text-blue-700 border-blue-200",
  Discrepancy: "bg-rose-50 text-rose-700 border-rose-200",
  Pending: "bg-amber-50 text-amber-700 border-amber-200",
};

function StatCard({ title, value, subtitle, icon: Icon, color }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h2 className="mt-2 text-3xl font-bold text-slate-800">{value}</h2>
          <p className="mt-1 text-xs text-slate-400">{subtitle}</p>
        </div>
        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${color}`}>
          <Icon size={23} />
        </div>
      </div>
    </div>
  );
}

export default function InventoryAudit() {
  const navigate = useNavigate();

  const [audits, setAudits] = useState(initialAudits);
  const [activeTab, setActiveTab] = useState("All");
  const [search, setSearch] = useState("");
  const [warehouse, setWarehouse] = useState("All");
  const [type, setType] = useState("All");
  const [selectedAudit, setSelectedAudit] = useState(null);

  const completed = audits.filter(a => a.status === "Completed").length;
  const progress = audits.filter(a => a.status === "In Progress").length;
  const discrepancies = audits.filter(a => a.status === "Discrepancy").length;

  const filtered = useMemo(() => {
    return audits.filter(a => {
      const matchesSearch =
        `${a.id} ${a.warehouse} ${a.auditor} ${a.type}`
          .toLowerCase().includes(search.toLowerCase());

      const matchesTab =
        activeTab === "All" ||
        (activeTab === "In Progress" && a.status === "In Progress") ||
        (activeTab === "Completed" && a.status === "Completed") ||
        (activeTab === "Discrepancy" && a.status === "Discrepancy");

      const matchesWarehouse =
        warehouse === "All" || a.warehouse === warehouse;

      const matchesType = type === "All" || a.type === type;

      return matchesSearch && matchesTab && matchesWarehouse && matchesType;
    });
  }, [audits, activeTab, search, warehouse, type]);

  const tabs = [
    { label: "All", count: audits.length },
    { label: "In Progress", count: progress },
    { label: "Completed", count: completed },
    { label: "Discrepancy", count: discrepancies },
  ];

  const createAudit = () => navigate("/physical-audit/new");

  const updateStatus = (id, status) => {
    setAudits(prev =>
      prev.map(a => a.id === id ? { ...a, status } : a)
    );
    setSelectedAudit(null);
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-blue-50 p-2 text-[#8f3908]">
              <ClipboardList size={22} />
            </div>
            <h1 className="text-2xl font-bold text-slate-800">
              Inventory Audit
            </h1>
          </div>
          <p className="mt-2 text-sm text-slate-500">
            Verify physical stock and reconcile it with system records.
          </p>
        </div>

        <button
          onClick={createAudit}
          className="flex items-center justify-center gap-2 rounded-lg bg-[#8f3908] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#174b85]"
        >
          <Plus size={18} /> Create New Audit
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Audits" value={audits.length}
          subtitle="All audit records" icon={ClipboardList}
          color="bg-blue-50 text-blue-700" />
        <StatCard title="Completed" value={completed}
          subtitle="Successfully completed" icon={CheckCircle2}
          color="bg-emerald-50 text-emerald-700" />
        <StatCard title="In Progress" value={progress}
          subtitle="Currently running" icon={Clock3}
          color="bg-amber-50 text-amber-700" />
        <StatCard title="Discrepancies" value={discrepancies}
          subtitle="Require attention" icon={AlertTriangle}
          color="bg-rose-50 text-rose-700" />
      </div>

      {/* Audit List */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="font-bold text-slate-800">Audit Records</h2>
            <p className="mt-1 text-xs text-slate-500">
              Manage and monitor your inventory audits
            </p>
          </div>
          <span className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-[#8f3908]">
            {filtered.length} Records
          </span>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-100 px-5 pt-4">
          {tabs.map(tab => (
            <button
              key={tab.label}
              onClick={() => setActiveTab(tab.label)}
              className={`rounded-t-lg border-b-2 px-4 py-3 text-sm font-medium transition ${
                activeTab === tab.label
                  ? "border-[#8f3908] text-[#8f3908]"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              {tab.label}
              <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs">
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-3 p-5 lg:flex-row">
          <div className="relative flex-1">
            <Search size={17} className="absolute left-3 top-3 text-slate-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search audit ID, warehouse or auditor..."
              className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#8f3908]"
            />
          </div>

          <select value={warehouse} onChange={e => setWarehouse(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-[#8f3908]">
            <option value="All">All Warehouses</option>
            {[...new Set(audits.map(a => a.warehouse))].map(w =>
              <option key={w} value={w}>{w}</option>
            )}
          </select>

          <select value={type} onChange={e => setType(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-[#8f3908]">
            <option value="All">All Audit Types</option>
            <option>Full Audit</option>
            <option>Cycle Count</option>
            <option>Spot Audit</option>
          </select>

          <button
            onClick={() => {
              setSearch("");
              setWarehouse("All");
              setType("All");
              setActiveTab("All");
            }}
            className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw size={15} /> Reset
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                {["Audit ID", "Audit Type", "Warehouse", "Audit Date", "Auditor", "Products", "Variance", "Status", "Action"].map(h =>
                  <th key={h} className="px-5 py-4 font-semibold">{h}</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(a => (
                <tr key={a.id} className="transition hover:bg-blue-50/40">
                  <td className="px-5 py-4 font-semibold text-[#8f3908]">{a.id}</td>
                  <td className="px-5 py-4 text-slate-700">{a.type}</td>
                  <td className="px-5 py-4 text-slate-600">{a.warehouse}</td>
                  <td className="whitespace-nowrap px-5 py-4 text-slate-600">{a.date}</td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-[#8f3908]">{a.initials}</span>
                      <span className="text-slate-700">{a.auditor}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-slate-600">{a.products}</td>
                  <td className={`px-5 py-4 font-semibold ${a.variance < 0 ? "text-rose-600" : a.variance > 0 ? "text-emerald-600" : "text-slate-500"}`}>
                    {a.variance > 0 ? "+" : ""}{a.variance}
                  </td>
                  <td className="px-5 py-4">
                    <span className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold ${statusStyle[a.status]}`}>
                      {a.status}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <button onClick={() => setSelectedAudit(a)}
                      className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-[#8f3908]"
                      title="View audit">
                      <Eye size={17} />
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan="9" className="px-5 py-12 text-center text-slate-500">
                    No audit records found. Try changing your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-5 py-4 text-xs text-slate-500">
          <span>Showing {filtered.length} of {audits.length} audit records</span>
          <span>Sample frontend data</span>
        </div>
      </div>

      {/* Recent discrepancy section */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-slate-800">Recent Discrepancies</h2>
            <p className="mt-1 text-xs text-slate-500">Audits requiring stock verification</p>
          </div>
          <AlertTriangle className="text-rose-500" size={21} />
        </div>

        {audits.filter(a => a.status === "Discrepancy").length === 0 ? (
          <p className="py-4 text-sm text-slate-500">No pending discrepancies.</p>
        ) : audits.filter(a => a.status === "Discrepancy").map(a => (
          <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 py-3">
            <div>
              <p className="text-sm font-semibold text-slate-800">{a.id} · {a.warehouse}</p>
              <p className="mt-1 text-xs text-slate-500">{a.type} · {a.date}</p>
            </div>
            <span className="rounded-lg bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700">
              {a.variance > 0 ? "+" : ""}{a.variance} Qty
            </span>
            <button onClick={() => setSelectedAudit(a)}
              className="text-sm font-semibold text-[#8f3908] hover:underline">
              Review
            </button>
          </div>
        ))}
      </div>

      {/* Audit detail modal */}
      {selectedAudit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase text-[#8f3908]">Audit Details</p>
                <h2 className="mt-1 text-xl font-bold text-slate-800">{selectedAudit.id}</h2>
              </div>
              <button onClick={() => setSelectedAudit(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100">
                <X size={20} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[
                ["Audit Type", selectedAudit.type],
                ["Warehouse", selectedAudit.warehouse],
                ["Audit Date", selectedAudit.date],
                ["Auditor", selectedAudit.auditor],
                ["Products", selectedAudit.products],
                ["Variance", selectedAudit.variance],
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">{label}</p>
                  <p className="mt-1 text-sm font-semibold text-slate-800">{value}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between">
              <span className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${statusStyle[selectedAudit.status]}`}>
                {selectedAudit.status}
              </span>
              <div className="flex gap-2">
                {selectedAudit.status !== "Completed" && (
                  <button onClick={() => updateStatus(selectedAudit.id, "Completed")}
                    className="rounded-lg bg-[#8f3908] px-4 py-2 text-sm font-semibold text-white hover:bg-[#174b85]">
                    Mark Completed
                  </button>
                )}
                <button onClick={() => setSelectedAudit(null)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600">
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
