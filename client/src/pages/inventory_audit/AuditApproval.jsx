
import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  CheckCircle2,
  Clock3,
  XCircle,
  Search,
  Eye,
  Check,
  X,
  ArrowLeft,
  ClipboardList,
  AlertTriangle,
  User,
  CalendarDays,
  Package,
  MessageSquare,
} from "lucide-react";

const initialApprovals = [
  {
    id: "APR-00026",
    auditId: "AUD-00026",
    warehouse: "Main Warehouse",
    auditType: "Full Audit",
    date: "29 Nov 2026",
    submittedBy: "Kishore K",
    discrepancy: -5,
    products: 42,
    status: "Pending",
    remarks: "Stock shortage identified during physical verification.",
  },
  {
    id: "APR-00025",
    auditId: "AUD-00025",
    warehouse: "Branch Warehouse",
    auditType: "Cycle Count",
    date: "27 Nov 2026",
    submittedBy: "Pavithra S",
    discrepancy: 0,
    products: 18,
    status: "Approved",
    remarks: "Physical stock matches system quantity.",
  },
  {
    id: "APR-00024",
    auditId: "AUD-00024",
    warehouse: "Main Warehouse",
    auditType: "Spot Audit",
    date: "25 Nov 2026",
    submittedBy: "Leo R",
    discrepancy: 12,
    products: 30,
    status: "Pending",
    remarks: "Excess stock identified. Requires verification.",
  },
  {
    id: "APR-00023",
    auditId: "AUD-00023",
    warehouse: "Cold Storage",
    auditType: "Full Audit",
    date: "20 Nov 2026",
    submittedBy: "Kishore K",
    discrepancy: -8,
    products: 55,
    status: "Rejected",
    remarks: "Reconciliation details require correction.",
  },
];

const statusStyles = {
  Pending: "bg-amber-50 text-amber-700 border-amber-200",
  Approved: "bg-green-50 text-green-700 border-green-200",
  Rejected: "bg-red-50 text-red-700 border-red-200",
};

const ApprovalStatus = ({ status }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${
      statusStyles[status] || "bg-slate-100 text-slate-600 border-slate-200"
    }`}
  >
    {status === "Approved" ? (
      <CheckCircle2 size={13} />
    ) : status === "Rejected" ? (
      <XCircle size={13} />
    ) : (
      <Clock3 size={13} />
    )}
    {status}
  </span>
);

const AuditApproval = () => {
  const navigate = useNavigate();

  const [approvals, setApprovals] = useState(initialApprovals);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedAudit, setSelectedAudit] = useState(null);
  const [remarks, setRemarks] = useState("");

  const pendingCount = approvals.filter(
    (item) => item.status === "Pending"
  ).length;

  const approvedCount = approvals.filter(
    (item) => item.status === "Approved"
  ).length;

  const rejectedCount = approvals.filter(
    (item) => item.status === "Rejected"
  ).length;

  const filteredApprovals = useMemo(() => {
    return approvals.filter((item) => {
      const query = search.toLowerCase().trim();

      const matchesSearch =
        !query ||
        item.id.toLowerCase().includes(query) ||
        item.auditId.toLowerCase().includes(query) ||
        item.warehouse.toLowerCase().includes(query) ||
        item.submittedBy.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [approvals, search, statusFilter]);

  const handleApproval = (id, newStatus) => {
    const record = approvals.find((item) => item.id === id);

    if (!record || record.status !== "Pending") return;

    if (newStatus === "Rejected" && !remarks.trim()) {
      alert("Please enter a reason before rejecting this audit.");
      return;
    }

    setApprovals((previous) =>
      previous.map((item) =>
        item.id === id
          ? {
              ...item,
              status: newStatus,
              approvalRemarks: remarks.trim(),
              approvedAt: new Date().toLocaleDateString("en-IN"),
              approvedBy: "Current User",
            }
          : item
      )
    );

    setSelectedAudit(null);
    setRemarks("");
  };

  const stats = [
    {
      title: "Total Requests",
      value: approvals.length,
      icon: ClipboardList,
      color: "bg-blue-50 text-[#8f3908]",
    },
    {
      title: "Pending Approval",
      value: pendingCount,
      icon: Clock3,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "Approved",
      value: approvedCount,
      icon: CheckCircle2,
      color: "bg-green-50 text-green-600",
    },
    {
      title: "Rejected",
      value: rejectedCount,
      icon: XCircle,
      color: "bg-red-50 text-red-600",
    },
  ];

  return (
    <div className="w-full min-w-0 space-y-5">

      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck size={23} className="text-[#8f3908]" />
            <h1 className="text-xl font-bold text-slate-800">
              Audit Approval
            </h1>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Review discrepancies and authorize inventory adjustments.
          </p>
        </div>

        <button
          onClick={() => navigate("/audit")}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {stat.title}
                  </p>
                  <h2 className="mt-2 text-3xl font-bold text-slate-900">
                    {stat.value}
                  </h2>
                </div>

                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color}`}>
                  <Icon size={23} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Approval Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4">
        <ShieldCheck className="mt-0.5 shrink-0 text-[#8f3908]" size={21} />

        <div>
          <h3 className="text-sm font-bold text-slate-800">
            Authorized Stock Adjustment
          </h3>
          <p className="mt-1 text-xs leading-5 text-slate-600">
            Review the reconciliation results before approving. Physical
            counting must not directly modify system inventory. Only an
            authorized and recorded adjustment can update stock.
          </p>
        </div>
      </div>

      {/* Approval Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

        {/* Table Heading */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 px-5 py-4 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-base font-bold text-slate-800">
              Approval Requests
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Review and manage submitted audit requests.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search audit..."
                className="h-10 w-full rounded-lg border border-slate-200 pl-9 pr-3 text-sm outline-none focus:border-[#8f3908] sm:w-56"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#8f3908]"
            >
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left text-sm">

            <thead className="border-b border-slate-200 bg-slate-50">
              <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-5 py-4">Approval ID</th>
                <th className="px-5 py-4">Audit ID</th>
                <th className="px-5 py-4">Warehouse</th>
                <th className="px-5 py-4">Submitted By</th>
                <th className="px-5 py-4">Products</th>
                <th className="px-5 py-4">Discrepancy</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-center">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredApprovals.length > 0 ? (
                filteredApprovals.map((item) => (
                  <tr
                    key={item.id}
                    className="transition hover:bg-blue-50/40"
                  >
                    <td className="px-5 py-4 font-semibold text-[#8f3908]">
                      {item.id}
                    </td>

                    <td className="px-5 py-4 font-medium text-slate-700">
                      {item.auditId}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {item.warehouse}
                      <p className="mt-1 text-xs text-slate-400">
                        {item.auditType}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-slate-700">
                      {item.submittedBy}
                      <p className="mt-1 text-xs text-slate-400">
                        {item.date}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {item.products}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-md px-2.5 py-1.5 text-xs font-semibold ${
                          item.discrepancy < 0
                            ? "bg-red-50 text-red-700"
                            : item.discrepancy > 0
                            ? "bg-green-50 text-green-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {item.discrepancy > 0 ? "+" : ""}
                        {item.discrepancy} Qty
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <ApprovalStatus status={item.status} />
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedAudit(item);
                            setRemarks("");
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-[#8f3908] hover:bg-blue-50 hover:text-[#8f3908]"
                        >
                          <Eye size={15} />
                          Review
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="px-5 py-14 text-center">
                    <ClipboardList
                      size={32}
                      className="mx-auto mb-3 text-slate-300"
                    />
                    <p className="font-semibold text-slate-700">
                      No approval requests found
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Try changing your search or status filter.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-200 px-5 py-3">
          <p className="text-xs text-slate-500">
            Showing {filteredApprovals.length} approval requests
          </p>
        </div>
      </div>

      {/* Review Modal */}
      {selectedAudit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4">
          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">

            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  Review Audit Request
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {selectedAudit.id} · {selectedAudit.auditId}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedAudit(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="space-y-5 p-6">

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-slate-200 p-4">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Package size={15} />
                    Warehouse
                  </div>
                  <p className="mt-2 text-sm font-bold text-slate-800">
                    {selectedAudit.warehouse}
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 p-4">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <CalendarDays size={15} />
                    Audit Date
                  </div>
                  <p className="mt-2 text-sm font-bold text-slate-800">
                    {selectedAudit.date}
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 p-4">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <User size={15} />
                    Submitted By
                  </div>
                  <p className="mt-2 text-sm font-bold text-slate-800">
                    {selectedAudit.submittedBy}
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 p-4">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Package size={15} />
                    Products Verified
                  </div>
                  <p className="mt-2 text-sm font-bold text-slate-800">
                    {selectedAudit.products}
                  </p>
                </div>
              </div>

              {/* Discrepancy */}
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                <div className="flex items-center gap-2">
                  <AlertTriangle size={18} className="text-amber-600" />
                  <h3 className="text-sm font-bold text-slate-800">
                    Stock Discrepancy
                  </h3>
                </div>

                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {selectedAudit.discrepancy > 0 ? "+" : ""}
                  {selectedAudit.discrepancy} Qty
                </p>

                <p className="mt-1 text-xs text-slate-600">
                  {selectedAudit.remarks}
                </p>
              </div>

              {/* Existing Status */}
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-600">
                  Current Status
                </span>
                <ApprovalStatus status={selectedAudit.status} />
              </div>

              {/* Remarks */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <MessageSquare size={16} />
                  Approval Remarks
                </label>

                <textarea
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Enter approval or rejection remarks..."
                  rows={3}
                  disabled={selectedAudit.status !== "Pending"}
                  className="w-full resize-none rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-[#8f3908] disabled:bg-slate-50"
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
              <button
                type="button"
                onClick={() => setSelectedAudit(null)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100"
              >
                Close
              </button>

              {selectedAudit.status === "Pending" && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      handleApproval(selectedAudit.id, "Rejected")
                    }
                    className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
                  >
                    <X size={16} />
                    Reject
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleApproval(selectedAudit.id, "Approved")
                    }
                    className="inline-flex items-center gap-2 rounded-lg bg-[#8f3908] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#174b85]"
                  >
                    <Check size={16} />
                    Approve Audit
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuditApproval;
