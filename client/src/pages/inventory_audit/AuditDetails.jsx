import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, ClipboardList, Loader2, Save } from "lucide-react";
import { inventoryAuditAPI } from "../../api";
import AuditStatusBadge from "../../components/inventory_audit/AuditStatusBadge";
import { getAuditError } from "./auditUtils";

const AuditDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [count, setCount] = useState(null);
  const [quantities, setQuantities] = useState({});
  const [assignedTo, setAssignedTo] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadCount = useCallback(async () => {
    try {
      const response = await inventoryAuditAPI.getCount(id);
      const savedCount = response.data.count;
      setCount(savedCount);
      setQuantities(Object.fromEntries(
        savedCount.items.map((item) => [
          item.product._id,
          item.countedQuantity == null ? "" : String(item.countedQuantity),
        ]),
      ));
      setAssignedTo(savedCount.assignedTo || "");
      setNotes(savedCount.notes || "");
      setError("");
    } catch (requestError) {
      setError(getAuditError(requestError));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadCount();
  }, [loadCount]);

  const save = async (status) => {
    if (!count) return;
    if (status === "Completed" && !window.confirm(
      "Complete this count? Warehouse stock will be reconciled and adjustment history will be recorded.",
    )) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await inventoryAuditAPI.updateCount(count._id, {
        status,
        assignedTo,
        notes,
        items: count.items.map((item) => ({
          product: item.product._id,
          countedQuantity: quantities[item.product._id] === ""
            ? null
            : Number(quantities[item.product._id]),
        })),
      });
      setCount(response.data.count);
      setQuantities(Object.fromEntries(
        response.data.count.items.map((item) => [
          item.product._id,
          item.countedQuantity == null ? "" : String(item.countedQuantity),
        ]),
      ));
      setNotice(status === "Completed"
        ? "Count completed. Warehouse stock and stock history have been reconciled."
        : "Count progress saved.");
    } catch (requestError) {
      setError(getAuditError(requestError));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-sm text-slate-500">Loading audit count…</div>;
  }

  if (!count) {
    return (
      <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
        <p role="alert" className="text-sm text-red-700">{error || "Audit count not found."}</p>
        <button type="button" onClick={() => navigate("/audit/list")} className="text-sm font-semibold text-[#1e5fa5]">
          Back to audit list
        </button>
      </div>
    );
  }

  const completed = count.status === "Completed";
  const variance = count.items.reduce((total, item) => {
    const quantity = quantities[item.product._id];
    return quantity === "" || quantity === undefined
      ? total
      : total + Number(quantity) - Number(item.expectedQuantity);
  }, 0);

  return (
    <div className="w-full min-w-0 space-y-5">
      <header>
        <button type="button" onClick={() => navigate("/audit/list")} className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-[#1e5fa5]">
          <ArrowLeft size={16} /> Back to Audit List
        </button>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <ClipboardList size={23} className="text-[#1e5fa5]" />
            <div>
              <h1 className="text-xl font-bold text-slate-800">{count.referenceNo}</h1>
              <p className="mt-1 text-sm text-slate-500">
                {count.type} · {count.warehouse?.name || "Unknown warehouse"} · {new Date(count.countDate).toLocaleDateString("en-IN")}
              </p>
            </div>
          </div>
          <AuditStatusBadge status={count.status} />
        </div>
      </header>

      {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {notice && <div role="status" className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{notice}</div>}

      <section className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm leading-6 text-slate-700">
        {completed
          ? "This count is a permanent audit record. Its quantities were applied to warehouse stock and any variance was written to stock history."
          : "Enter the physical quantity for each item. Save progress to resume later; completing the count applies the physical quantities to warehouse stock and logs any variance."}
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="font-bold text-slate-800">Physical count</h2>
            <p className="mt-1 text-xs text-slate-500">
              {count.items.filter((item) => item.countedQuantity != null).length} of {count.items.length} products recorded
            </p>
          </div>
          <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700">
            Current variance: {variance > 0 ? "+" : ""}{variance}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Product</th>
                <th className="px-5 py-3">SKU</th>
                <th className="px-5 py-3">Expected</th>
                <th className="px-5 py-3">Physical quantity</th>
                <th className="px-5 py-3">Variance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {count.items.map((item) => {
                const productId = item.product._id;
                const value = quantities[productId] ?? "";
                const itemVariance = value === "" ? null : Number(value) - Number(item.expectedQuantity);
                return (
                  <tr key={productId}>
                    <td className="px-5 py-4 font-medium text-slate-800">{item.product.name}</td>
                    <td className="px-5 py-4 text-slate-500">{item.product.sku || "—"}</td>
                    <td className="px-5 py-4 text-slate-700">{item.expectedQuantity}</td>
                    <td className="px-5 py-4">
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={value}
                        disabled={completed}
                        onChange={(event) => setQuantities((current) => ({
                          ...current,
                          [productId]: event.target.value,
                        }))}
                        aria-label={`Physical quantity for ${item.product.name}`}
                        className="h-10 w-36 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#1e5fa5] disabled:bg-slate-100"
                      />
                    </td>
                    <td className="px-5 py-4 font-semibold text-slate-700">
                      {itemVariance == null ? "—" : `${itemVariance > 0 ? "+" : ""}${itemVariance}`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-2">
        <label className="text-sm font-semibold text-slate-700">
          Assigned auditor
          <input disabled={completed} value={assignedTo} onChange={(event) => setAssignedTo(event.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 font-normal disabled:bg-slate-100" />
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Notes
          <textarea disabled={completed} rows={2} value={notes} onChange={(event) => setNotes(event.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-200 p-3 font-normal disabled:bg-slate-100" />
        </label>
      </section>

      {!completed && (
        <div className="flex flex-wrap justify-end gap-3">
          <button type="button" disabled={saving} onClick={() => save("In Progress")} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 disabled:opacity-50">
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            Save progress
          </button>
          <button type="button" disabled={saving || count.items.some((item) => quantities[item.product._id] === "" || quantities[item.product._id] === undefined)} onClick={() => save("Completed")} className="inline-flex items-center gap-2 rounded-lg bg-[#1e5fa5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#174b85] disabled:cursor-not-allowed disabled:opacity-50">
            {saving ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
            Complete and reconcile
          </button>
        </div>
      )}
    </div>
  );
};

export default AuditDetails;
