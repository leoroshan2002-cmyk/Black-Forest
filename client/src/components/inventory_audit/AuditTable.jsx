
import React from "react";
import {
  Eye,
  ClipboardList,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
} from "lucide-react";

import AuditStatusBadge from "./AuditStatusBadge";

const AuditTable = ({
  audits = [],
  currentPage = 1,
  totalPages = 1,
  recordsPerPage = 5,
  totalRecords,
  onPageChange,
  onViewAudit,
  onViewReconciliation,
  onViewApproval,
}) => {
  const total = totalRecords ?? audits.length;
  const page = Math.max(1, Math.min(currentPage, totalPages));
  const start = total === 0 ? 0 : (page - 1) * recordsPerPage + 1;
  const end = Math.min(page * recordsPerPage, total);

  const getDiscrepancy = (value) => {
    if (value < 0) {
      return {
        Icon: ArrowDownRight,
        text: `${value} Qty`,
        style: "bg-red-50 text-red-700",
      };
    }

    if (value > 0) {
      return {
        Icon: ArrowUpRight,
        text: `+${value} Qty`,
        style: "bg-green-50 text-green-700",
      };
    }

    return {
      Icon: Minus,
      text: "0 Qty",
      style: "bg-slate-100 text-slate-600",
    };
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
        <div>
          <h2 className="text-base font-bold text-slate-800">
            Inventory Audit Records
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Review audit activity and stock discrepancies
          </p>
        </div>

        <span className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-[#8f3908]">
          {total} Records
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[1050px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              <th className="px-5 py-3.5">#</th>
              <th className="px-5 py-3.5">Audit ID</th>
              <th className="px-5 py-3.5">Audit Type</th>
              <th className="px-5 py-3.5">Warehouse</th>
              <th className="px-5 py-3.5">Audit Date</th>
              <th className="px-5 py-3.5">Audited By</th>
              <th className="px-5 py-3.5">Variance</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-center">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {audits.length > 0 ? (
              audits.map((audit, index) => {
                const discrepancy = getDiscrepancy(
                  Number(audit.discrepancy || 0)
                );

                const Icon = discrepancy.Icon;

                return (
                  <tr
                    key={audit._id || audit.id || index}
                    className="transition hover:bg-blue-50/50"
                  >
                    <td className="px-5 py-4 text-xs font-medium text-slate-500">
                      {String((page - 1) * recordsPerPage + index + 1).padStart(2, "0")}
                    </td>

                    <td className="px-5 py-4">
                      <span className="font-semibold text-[#8f3908]">
                        {audit.id || audit.auditId || "N/A"}
                      </span>
                    </td>

                    <td className="px-5 py-4 font-medium text-slate-700">
                      {audit.type || audit.auditType || "N/A"}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {audit.warehouse || "N/A"}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                      {audit.date || "N/A"}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-[#8f3908]">
                          {audit.initials ||
                            (audit.auditedBy || "NA")
                              .split(" ")
                              .map((word) => word[0])
                              .join("")
                              .slice(0, 2)
                              .toUpperCase()}
                        </div>

                        <span className="font-medium text-slate-700">
                          {audit.auditedBy || "Unassigned"}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold ${discrepancy.style}`}>
                        <Icon size={14} />
                        {discrepancy.text}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <AuditStatusBadge status={audit.status || "Pending"} />
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          title="View Audit"
                          onClick={() => onViewAudit?.(audit)}
                          className="rounded-md p-2 text-slate-500 hover:bg-blue-50 hover:text-[#8f3908]"
                        >
                          <Eye size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="9" className="px-5 py-16 text-center">
                  <ClipboardList
                    size={32}
                    className="mx-auto mb-3 text-slate-300"
                  />
                  <p className="font-semibold text-slate-700">
                    No Audit Records Found
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Try changing your filters or create a new audit.
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row">
        <p className="text-xs text-slate-500">
          Showing <span className="font-semibold text-slate-800">{start}–{end}</span>
          {" "}of <span className="font-semibold text-slate-800">{total}</span> records
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange?.(page - 1)}
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
          >
            <ChevronLeft size={17} />
          </button>

          <span className="rounded-lg bg-[#8f3908] px-3.5 py-2 text-xs font-semibold text-white">
            {page} / {Math.max(1, totalPages)}
          </span>

          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange?.(page + 1)}
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuditTable;
