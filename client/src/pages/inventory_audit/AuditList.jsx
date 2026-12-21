import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ClipboardList, Plus } from "lucide-react";
import { inventoryAuditAPI } from "../../api";
import AuditFilters from "../../components/inventory_audit/AuditFilters";
import AuditStats from "../../components/inventory_audit/AuditStats";
import AuditTable from "../../components/inventory_audit/AuditTable";
import { getAuditError, toAuditRecord } from "./auditUtils";

const pageSize = 10;

const AuditList = () => {
  const navigate = useNavigate();
  const [audits, setAudits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [warehouseFilter, setWarehouseFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const loadAudits = useCallback(async () => {
    try {
      const response = await inventoryAuditAPI.getCounts();
      setAudits((response.data.counts || []).map(toAuditRecord));
      setError("");
    } catch (requestError) {
      setError(getAuditError(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAudits();
  }, [loadAudits]);

  const filteredAudits = useMemo(() => {
    const query = search.trim().toLowerCase();
    return audits.filter((audit) =>
      (!query ||
        audit.id.toLowerCase().includes(query) ||
        audit.warehouse.toLowerCase().includes(query) ||
        audit.auditedBy.toLowerCase().includes(query)) &&
      (warehouseFilter === "All" || audit.warehouse === warehouseFilter) &&
      (statusFilter === "All" || audit.status === statusFilter) &&
      (typeFilter === "All" || audit.type === typeFilter) &&
      (!startDate || audit.dateValue >= startDate) &&
      (!endDate || audit.dateValue <= endDate),
    );
  }, [audits, search, warehouseFilter, statusFilter, typeFilter, startDate, endDate]);

  const totalPages = Math.max(1, Math.ceil(filteredAudits.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedAudits = filteredAudits.slice((safePage - 1) * pageSize, safePage * pageSize);
  const warehouses = [...new Set(audits.map((audit) => audit.warehouse))].sort();
  const updateFilter = (setter) => (value) => {
    setter(value);
    setCurrentPage(1);
  };
  const clearFilters = () => {
    setSearch("");
    setWarehouseFilter("All");
    setStatusFilter("All");
    setTypeFilter("All");
    setStartDate("");
    setEndDate("");
    setCurrentPage(1);
  };

  return (
    <div className="w-full min-w-0 space-y-5">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <ClipboardList size={23} className="text-[#8f3908]" />
            <h1 className="text-xl font-bold text-slate-800">Audit List</h1>
          </div>
          <p className="mt-1 text-sm text-slate-500">Saved warehouse and cycle counts from the database.</p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/audit/create")}
          className="inline-flex items-center gap-2 rounded-lg bg-[#8f3908] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#174b85]"
        >
          <Plus size={17} /> Create Count
        </button>
      </header>

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
          <button type="button" onClick={loadAudits} className="ml-3 font-semibold underline">Retry</button>
        </div>
      )}

      <AuditStats audits={audits} />
      <AuditFilters
        search={search}
        setSearch={updateFilter(setSearch)}
        warehouseFilter={warehouseFilter}
        setWarehouseFilter={updateFilter(setWarehouseFilter)}
        statusFilter={statusFilter}
        setStatusFilter={updateFilter(setStatusFilter)}
        typeFilter={typeFilter}
        setTypeFilter={updateFilter(setTypeFilter)}
        startDate={startDate}
        setStartDate={updateFilter(setStartDate)}
        endDate={endDate}
        setEndDate={updateFilter(setEndDate)}
        warehouses={warehouses}
        onClearFilters={clearFilters}
      />
      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading saved audits…
        </div>
      ) : (
        <AuditTable
          audits={paginatedAudits}
          currentPage={safePage}
          totalPages={totalPages}
          recordsPerPage={pageSize}
          totalRecords={filteredAudits.length}
          onPageChange={setCurrentPage}
          onViewAudit={(audit) => navigate(`/audit/${audit._id}`)}
        />
      )}
    </div>
  );
};

export default AuditList;
