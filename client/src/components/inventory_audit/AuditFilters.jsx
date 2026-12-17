
import React from "react";
import {
  Search,
  RotateCcw,
  Filter,
} from "lucide-react";

const AuditFilters = ({
  search = "",
  setSearch,
  warehouseFilter = "All",
  setWarehouseFilter,
  statusFilter = "All",
  setStatusFilter,
  typeFilter = "All",
  setTypeFilter,
  startDate = "",
  setStartDate,
  endDate = "",
  setEndDate,
  warehouses = [],
  onClearFilters,
}) => {
  const inputClass =
    "h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-[#1e5fa5] focus:ring-2 focus:ring-blue-100";

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-[#1e5fa5]">
            <Filter size={19} />
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-800">
              Search & Filters
            </h3>
            <p className="text-xs text-slate-500">
              Find and filter inventory audit records
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClearFilters}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-[#1e5fa5] hover:bg-blue-50 hover:text-[#1e5fa5]"
        >
          <RotateCcw size={14} />
          Clear Filters
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-6">
        {/* Search */}
        <div className="relative sm:col-span-2 xl:col-span-2">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch?.(e.target.value)}
            placeholder="Search Audit ID, Warehouse, Auditor..."
            className={`${inputClass} pl-9`}
          />
        </div>

        {/* Warehouse */}
        <select
          value={warehouseFilter}
          onChange={(e) => setWarehouseFilter?.(e.target.value)}
          className={inputClass}
        >
          <option value="All">All Warehouses</option>
          {warehouses.map((warehouse) => (
            <option key={warehouse} value={warehouse}>{warehouse}</option>
          ))}
        </select>

        {/* Status */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter?.(e.target.value)}
          className={inputClass}
        >
          <option value="All">All Status</option>
          <option value="Completed">Completed</option>
          <option value="In Progress">In Progress</option>
          <option value="Pending">Pending</option>
        </select>

        {/* Audit Type */}
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter?.(e.target.value)}
          className={inputClass}
        >
          <option value="All">All Audit Types</option>
          <option value="Stock Count">Stock Count</option>
          <option value="Cycle Count">Cycle Count</option>
        </select>

        {/* Start Date */}
        <input
          type="date"
          value={startDate}
          onChange={(e) => setStartDate?.(e.target.value)}
          className={inputClass}
          title="From Date"
        />

        {/* End Date */}
        <input
          type="date"
          value={endDate}
          onChange={(e) => setEndDate?.(e.target.value)}
          className={inputClass}
          title="To Date"
        />
      </div>
    </div>
  );
};

export default AuditFilters;
