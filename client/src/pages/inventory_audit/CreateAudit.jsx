import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ClipboardList, Loader2, Package, Save } from "lucide-react";
import { inventoryAuditAPI, productAPI, warehouseAPI } from "../../api";
import { getAuditError } from "./auditUtils";

const localDate = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const inputClass =
  "mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-[#1e5fa5] focus:ring-2 focus:ring-blue-100";

const CreateAudit = () => {
  const navigate = useNavigate();
  const [warehouses, setWarehouses] = useState([]);
  const [products, setProducts] = useState([]);
  const [loadingReferences, setLoadingReferences] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    type: "Stock Count",
    warehouse: "",
    product: "",
    countDate: localDate(),
    nextCountDate: "",
    frequency: "Weekly",
    assignedTo: "",
    notes: "",
  });

  useEffect(() => {
    const loadReferences = async () => {
      try {
        const [warehouseResponse, productResponse] = await Promise.all([
          warehouseAPI.getAll({ status: "Active" }),
          productAPI.getAll({ limit: 100, status: "active" }),
        ]);
        const firstPageProducts = productResponse.data.products || [];
        const remainingPages = await Promise.all(
          Array.from(
            { length: Math.max(0, (productResponse.data.pages || 1) - 1) },
            (_, index) => productAPI.getAll({
              limit: 100,
              page: index + 2,
              status: "active",
            }),
          ),
        );
        setWarehouses(warehouseResponse.data.warehouses || []);
        setProducts([
          ...firstPageProducts,
          ...remainingPages.flatMap((response) => response.data.products || []),
        ]);
      } catch (requestError) {
        setError(getAuditError(requestError));
      } finally {
        setLoadingReferences(false);
      }
    };
    loadReferences();
  }, []);

  const update = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = {
        type: form.type,
        warehouse: form.warehouse,
        countDate: form.countDate,
        assignedTo: form.assignedTo,
        notes: form.notes,
      };
      if (form.type === "Cycle Count") {
        payload.product = form.product;
        payload.frequency = form.frequency;
        payload.nextCountDate = form.nextCountDate || undefined;
      }
      const response = await inventoryAuditAPI.createCount(payload);
      navigate(`/audit/${response.data.count._id}`);
    } catch (requestError) {
      setError(getAuditError(requestError));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl space-y-5">
      <header>
        <button
          type="button"
          onClick={() => navigate("/audit")}
          className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-[#1e5fa5]"
        >
          <ArrowLeft size={16} /> Back to Audit Dashboard
        </button>
        <div className="flex items-center gap-2">
          <ClipboardList size={23} className="text-[#1e5fa5]" />
          <h1 className="text-xl font-bold text-slate-800">Create Inventory Count</h1>
        </div>
        <p className="mt-1 text-sm text-slate-500">
          The expected quantities are read from current warehouse stock and saved as an audit snapshot.
        </p>
      </header>

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {!loadingReferences && !error && warehouses.length === 0 && (
        <div role="alert" className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          No active warehouses are available. Add or activate a warehouse before creating a count.
        </div>
      )}
      {!loadingReferences && !error && form.type === "Cycle Count" && products.length === 0 && (
        <div role="alert" className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          No active products are available for a cycle count.
        </div>
      )}

      <form onSubmit={submit} className="space-y-5">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-bold text-slate-800">Count setup</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold text-slate-700">
              Count type
              <select value={form.type} onChange={update("type")} className={inputClass}>
                <option value="Stock Count">Full warehouse stock count</option>
                <option value="Cycle Count">Single-product cycle count</option>
              </select>
            </label>

            <label className="text-sm font-semibold text-slate-700">
              Warehouse
              <select
                required
                value={form.warehouse}
                onChange={update("warehouse")}
                className={inputClass}
                disabled={loadingReferences}
              >
                <option value="">Select a warehouse</option>
                {warehouses.map((warehouse) => (
                  <option key={warehouse._id} value={warehouse._id}>{warehouse.name}</option>
                ))}
              </select>
            </label>

            {form.type === "Cycle Count" && (
              <>
                <label className="text-sm font-semibold text-slate-700">
                  Product
                  <select
                    required
                    value={form.product}
                    onChange={update("product")}
                    className={inputClass}
                    disabled={loadingReferences}
                  >
                    <option value="">Select a product</option>
                    {products.map((product) => (
                      <option key={product._id} value={product._id}>
                        {product.name} {product.sku ? `(${product.sku})` : ""}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-sm font-semibold text-slate-700">
                  Frequency
                  <select value={form.frequency} onChange={update("frequency")} className={inputClass}>
                    <option>Weekly</option>
                    <option>Monthly</option>
                    <option>Quarterly</option>
                    <option>Custom</option>
                  </select>
                </label>
                <label className="text-sm font-semibold text-slate-700">
                  Next count date
                  <input type="date" min={form.countDate} value={form.nextCountDate} onChange={update("nextCountDate")} className={inputClass} />
                </label>
              </>
            )}

            <label className="text-sm font-semibold text-slate-700">
              Count date
              <input required type="date" value={form.countDate} onChange={update("countDate")} className={inputClass} />
            </label>
            <label className="text-sm font-semibold text-slate-700">
              Assigned auditor
              <input value={form.assignedTo} onChange={update("assignedTo")} className={inputClass} placeholder="Optional" />
            </label>
          </div>
          <label className="mt-4 block text-sm font-semibold text-slate-700">
            Notes / counting instructions
            <textarea
              rows={3}
              value={form.notes}
              onChange={update("notes")}
              className="mt-1.5 w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-[#1e5fa5] focus:ring-2 focus:ring-blue-100"
              placeholder="Add notes for the count..."
            />
          </label>
        </section>

        <section className="flex gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4">
          <Package size={20} className="mt-0.5 shrink-0 text-[#1e5fa5]" />
          <p className="text-sm leading-6 text-slate-700">
            Creating the count does not change stock. It saves the expected quantity now; physical quantities are entered on the next screen. Completing the count reconciles stock and records any variance.
          </p>
        </section>

        <div className="flex justify-end gap-3">
          <button type="button" onClick={() => navigate("/audit")} className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600">
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || loadingReferences || warehouses.length === 0 || (form.type === "Cycle Count" && products.length === 0)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1e5fa5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#174b85] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            {saving ? "Creating..." : "Create Count"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateAudit;
