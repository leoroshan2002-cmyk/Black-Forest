
import { useState, useEffect, useCallback } from "react";
import {
  Plus, Search, Warehouse, MapPin, Users, Pencil,
  Trash2, Eye, X, RefreshCw, Building2
} from "lucide-react";
import { API_URL } from "../../api/config";

const emptyForm = {
  name: "",
  location: "",
  manager: "",
  contactNumber: "",
  email: "",
  capacity: "",
  status: "Active",
  type: "Main",
  address: {
    street: "",
    city: "",
    state: "",
    zipCode: "",
    country: "India",
  },
  operatingHours: { open: "", close: "" },
};

export default function WarehouseManagement() {
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [selectedWarehouse, setSelectedWarehouse] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const getToken = () => localStorage.getItem("token");

  const fetchWarehouses = useCallback(async () => {
    try {
      setLoading(true);
      const token = getToken();

      const res = await fetch(`${API_URL}/warehouses`, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load warehouses");

      setWarehouses(data.warehouses || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWarehouses();
  }, [fetchWarehouses]);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const updateAddress = (field, value) => {
    setForm((prev) => ({
      ...prev,
      address: { ...prev.address, [field]: value },
    }));
  };

  const openAddForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setError("");
    setShowForm(true);
  };

  const openEditForm = (warehouse) => {
    setForm({
      ...emptyForm,
      ...warehouse,
      address: { ...emptyForm.address, ...warehouse.address },
      operatingHours: {
        ...emptyForm.operatingHours,
        ...warehouse.operatingHours,
      },
      capacity: warehouse.capacity ?? "",
    });
    setEditingId(warehouse._id);
    setError("");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const token = getToken();
      const url = editingId
        ? `${API_URL}/warehouses/${editingId}`
        : `${API_URL}/warehouses`;

      const res = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          ...form,
          capacity: form.capacity === "" ? undefined : Number(form.capacity),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Unable to save warehouse");

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      await fetchWarehouses();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (warehouse) => {
    if (!window.confirm(`Delete "${warehouse.name}"?`)) return;

    try {
      const token = getToken();
      const res = await fetch(`${API_URL}/warehouses/${warehouse._id}`, {
        method: "DELETE",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Unable to delete warehouse");

      await fetchWarehouses();
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredWarehouses = warehouses.filter((w) => {
    const matchesSearch =
      w.name?.toLowerCase().includes(search.toLowerCase()) ||
      w.location?.toLowerCase().includes(search.toLowerCase()) ||
      w.manager?.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || w.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const activeCount = warehouses.filter((w) => w.status === "Active").length;
  const inactiveCount = warehouses.filter((w) => w.status !== "Active").length;

  const inputClass =
    "w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const Field = ({ label, children }) => (
    <div>
      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
        {label}
      </label>
      {children}
    </div>
  );

  return (
    <div className="max-w-[1400px] mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Warehouse Management</h2>
          <p className="text-sm text-slate-500 mt-1">
            Manage your warehouse locations and details
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchWarehouses}
            className="p-2.5 border rounded-lg bg-white hover:bg-slate-50">
            <RefreshCw size={17} />
          </button>
          <button onClick={openAddForm}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#8f3908] text-white text-sm font-semibold">
            <Plus size={16} /> Add Warehouse
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Stat title="Total Warehouses" value={warehouses.length} icon={Warehouse} />
        <Stat title="Active Warehouses" value={activeCount} icon={Building2} />
        <Stat title="Inactive / Maintenance" value={inactiveCount} icon={MapPin} />
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">
          {error}
          <button onClick={() => setError("")} className="ml-3 underline">Dismiss</button>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search warehouse, location or manager..."
              className={`${inputClass} pl-9`} />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            className={`${inputClass} sm:w-48`}>
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="Maintenance">Maintenance</option>
          </select>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-slate-500">Loading warehouses...</div>
        ) : filteredWarehouses.length === 0 ? (
          <div className="py-16 text-center">
            <Warehouse size={38} className="mx-auto text-slate-300 mb-3" />
            <p className="font-semibold text-slate-700">No warehouses found</p>
            <p className="text-sm text-slate-500 mt-1">
              Add your first warehouse to get started.
            </p>
            <button onClick={openAddForm}
              className="mt-4 px-4 py-2 rounded-lg bg-[#8f3908] text-white text-sm">
              Add Warehouse
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px]">
              <thead className="bg-slate-50">
                <tr>
                  {["Warehouse", "Location", "Manager", "Type", "Capacity", "Status", "Actions"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredWarehouses.map((w) => (
                  <tr key={w._id} className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="px-4 py-4">
                      <p className="font-semibold text-sm text-slate-800">{w.name}</p>
                      <p className="text-xs text-slate-400">{w.email || "No email"}</p>
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-600">{w.location}</td>
                    <td className="px-4 py-4 text-sm text-slate-600">{w.manager || "-"}</td>
                    <td className="px-4 py-4 text-sm text-slate-600">{w.type || "-"}</td>
                    <td className="px-4 py-4 text-sm text-slate-600">{w.capacity ?? "-"}</td>
                    <td className="px-4 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        w.status === "Active" ? "bg-emerald-50 text-emerald-700" :
                        w.status === "Inactive" ? "bg-slate-100 text-slate-600" :
                        "bg-amber-50 text-amber-700"
                      }`}>{w.status}</span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex gap-1">
                        <button title="View" onClick={() => setSelectedWarehouse(w)}
                          className="p-2 rounded-lg hover:bg-blue-50 text-blue-600"><Eye size={16} /></button>
                        <button title="Edit" onClick={() => openEditForm(w)}
                          className="p-2 rounded-lg hover:bg-amber-50 text-amber-600"><Pencil size={16} /></button>
                        <button title="Delete" onClick={() => handleDelete(w)}
                          className="p-2 rounded-lg hover:bg-red-50 text-red-600"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto">
          <form onSubmit={handleSubmit}
            className="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-bold">{editingId ? "Edit Warehouse" : "Add New Warehouse"}</h3>
                <p className="text-xs text-slate-500 mt-1">Enter warehouse information</p>
              </div>
              <button type="button" onClick={() => setShowForm(false)}><X /></button>
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Warehouse Name *">
                <input required value={form.name} onChange={(e) => updateField("name", e.target.value)} className={inputClass} placeholder="e.g. Chennai Main Warehouse" />
              </Field>
              <Field label="Location *">
                <input required value={form.location} onChange={(e) => updateField("location", e.target.value)} className={inputClass} placeholder="e.g. Chennai" />
              </Field>
              <Field label="Warehouse Type">
                <select value={form.type} onChange={(e) => updateField("type", e.target.value)} className={inputClass}>
                  <option value="Main">Main</option>
                  <option value="Regional">Regional</option>
                  <option value="Distribution">Distribution</option>
                  <option value="Storage">Storage</option>
                </select>
              </Field>
              <Field label="Status">
                <select value={form.status} onChange={(e) => updateField("status", e.target.value)} className={inputClass}>
                  <option>Active</option>
                  <option>Inactive</option>
                  <option>Maintenance</option>
                </select>
              </Field>
              <Field label="Manager Name">
                <input value={form.manager} onChange={(e) => updateField("manager", e.target.value)} className={inputClass} />
              </Field>
              <Field label="Contact Number">
                <input value={form.contactNumber} onChange={(e) => updateField("contactNumber", e.target.value)} className={inputClass} />
              </Field>
              <Field label="Email">
                <input type="email" value={form.email} onChange={(e) => updateField("email", e.target.value)} className={inputClass} />
              </Field>
              <Field label="Capacity (units)">
                <input type="number" min="0" value={form.capacity} onChange={(e) => updateField("capacity", e.target.value)} className={inputClass} />
              </Field>
            </div>

            <div>
              <h4 className="font-semibold text-sm mb-3">Address Details</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {["street", "city", "state", "zipCode", "country"].map((field) => (
                  <Field key={field} label={field === "zipCode" ? "PIN Code" : field.charAt(0).toUpperCase() + field.slice(1)}>
                    <input value={form.address[field] || ""} onChange={(e) => updateAddress(field, e.target.value)} className={inputClass} />
                  </Field>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-sm mb-3">Operating Hours</h4>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Opening Time">
                  <input type="time" value={form.operatingHours.open} onChange={(e) => setForm(p => ({...p, operatingHours: {...p.operatingHours, open: e.target.value}}))} className={inputClass} />
                </Field>
                <Field label="Closing Time">
                  <input type="time" value={form.operatingHours.close} onChange={(e) => setForm(p => ({...p, operatingHours: {...p.operatingHours, close: e.target.value}}))} className={inputClass} />
                </Field>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t">
              <button type="button" onClick={() => setShowForm(false)}
                className="px-4 py-2 rounded-lg border text-sm">Cancel</button>
              <button disabled={saving} type="submit"
                className="px-5 py-2 rounded-lg bg-[#8f3908] text-white text-sm font-semibold disabled:opacity-50">
                {saving ? "Saving..." : editingId ? "Update Warehouse" : "Save Warehouse"}
              </button>
            </div>
          </form>
        </div>
      )}

      {selectedWarehouse && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-lg">Warehouse Details</h3>
              <button onClick={() => setSelectedWarehouse(null)}><X /></button>
            </div>
            <h4 className="text-xl font-bold text-[#8f3908]">{selectedWarehouse.name}</h4>
            {[
              ["Location", selectedWarehouse.location],
              ["Manager", selectedWarehouse.manager],
              ["Contact", selectedWarehouse.contactNumber],
              ["Email", selectedWarehouse.email],
              ["Type", selectedWarehouse.type],
              ["Status", selectedWarehouse.status],
              ["Capacity", selectedWarehouse.capacity],
              ["Address", [
                selectedWarehouse.address?.street,
                selectedWarehouse.address?.city,
                selectedWarehouse.address?.state,
                selectedWarehouse.address?.zipCode,
                selectedWarehouse.address?.country,
              ].filter(Boolean).join(", ")],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 border-b pb-2 text-sm">
                <span className="text-slate-500">{label}</span>
                <span className="font-medium text-right">{value || "-"}</span>
              </div>
            ))}
            <button onClick={() => setSelectedWarehouse(null)}
              className="w-full py-2 rounded-lg bg-slate-100 text-sm font-semibold">Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ title, value, icon: Icon }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-3">
      <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
        <Icon size={20} />
      </div>
      <div>
        <p className="text-xs text-slate-500">{title}</p>
        <p className="text-xl font-bold text-slate-900">{value}</p>
      </div>
    </div>
  );
}
