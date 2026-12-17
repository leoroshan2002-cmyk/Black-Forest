import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, ClipboardList, PackageCheck, Plus, ScanLine } from "lucide-react";
import { inventoryAuditAPI } from "../../api";
import AuditStats from "../../components/inventory_audit/AuditStats";
import AuditTable from "../../components/inventory_audit/AuditTable";
import { getAuditError, toAuditRecord } from "./auditUtils";

const InventoryAudit = () => {
  const navigate = useNavigate();
  const [audits, setAudits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  const recentAudits = audits.slice(0, 5);

  return (
    <div className="w-full min-w-0 space-y-5">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <ClipboardList size={23} className="text-[#1e5fa5]" />
            <h1 className="text-xl font-bold text-slate-800">Inventory Audit</h1>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Verify physical stock, record counted quantities, then reconcile the warehouse.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/audit/create")}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1e5fa5] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#174b85]"
        >
          <Plus size={17} />
          Create Count
        </button>
      </header>

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
          <button type="button" onClick={loadAudits} className="ml-3 font-semibold underline">
            Retry
          </button>
        </div>
      )}

      <AuditStats audits={audits} />

      <section className="rounded-xl border border-blue-200 bg-blue-50 p-5">
        <h2 className="font-bold text-slate-800">Audit workflow</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div className="flex gap-3">
            <ClipboardList size={20} className="mt-0.5 shrink-0 text-[#1e5fa5]" />
            <div>
              <p className="text-sm font-semibold text-slate-800">1. Create a count</p>
              <p className="mt-1 text-xs leading-5 text-slate-600">
                Choose a warehouse for a full stock count or a product for a cycle count. Expected stock is saved from the database.
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <ScanLine size={20} className="mt-0.5 shrink-0 text-[#1e5fa5]" />
            <div>
              <p className="text-sm font-semibold text-slate-800">2. Enter physical quantities</p>
              <p className="mt-1 text-xs leading-5 text-slate-600">
                Save partial work as In Progress. Counts remain in the database and can be resumed later.
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <PackageCheck size={20} className="mt-0.5 shrink-0 text-[#1e5fa5]" />
            <div>
              <p className="text-sm font-semibold text-slate-800">3. Complete and reconcile</p>
              <p className="mt-1 text-xs leading-5 text-slate-600">
                Completion requires every item to be counted, applies the count to warehouse stock, and records variance in stock history.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-bold text-slate-800">Recent counts</h2>
          <button
            type="button"
            onClick={() => navigate("/audit/list")}
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#1e5fa5] hover:underline"
          >
            View all <ArrowRight size={15} />
          </button>
        </div>
        {loading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Loading saved audits…
          </div>
        ) : (
          <AuditTable
            audits={recentAudits}
            currentPage={1}
            totalPages={1}
            recordsPerPage={5}
            totalRecords={recentAudits.length}
            onPageChange={() => {}}
            onViewAudit={(audit) => navigate(`/audit/${audit._id}`)}
          />
        )}
      </section>
    </div>
  );
};

export default InventoryAudit;
