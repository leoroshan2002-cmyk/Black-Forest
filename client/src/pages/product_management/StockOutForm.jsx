import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import CakeImage from "../../components/common/CakeImage";
import {
  CalendarDays,
  Clock3,
  FileText,
  MapPin,
  Package,
  Pencil,
  Plus,
  Save,
  Search,
  ShoppingBasket,
  Trash2,
  User,
} from "lucide-react";

const cakeCatalog = [
  { id: "black-forest", name: "Black Forest Cake", stock: 15 },
  { id: "red-velvet", name: "Red Velvet Cake", stock: 12 },
  { id: "white-forest", name: "White Forest Cake", stock: 10 },
  { id: "chocolate-truffle", name: "Chocolate Truffle Cake", stock: 8 },
  { id: "fruit-cake", name: "Fruit Cake", stock: 10 },
];

const initialItems = [
  { id: 1, productId: "black-forest", quantity: "5.00", unit: "Kg", remarks: "Sales" },
  { id: 2, productId: "red-velvet", quantity: "3.00", unit: "Kg", remarks: "Sales" },
  { id: 3, productId: "white-forest", quantity: "2.00", unit: "Kg", remarks: "Sales" },
  { id: 4, productId: "chocolate-truffle", quantity: "2.00", unit: "Kg", remarks: "Sales" },
  { id: 5, productId: "fruit-cake", quantity: "1.00", unit: "Kg", remarks: "Sales" },
];

const recentSales = [
  { order: "SO-0247", productId: "black-forest", date: "06 Dec 2026", quantity: "- 3.00 Kg" },
  { order: "SO-0246", productId: "red-velvet", date: "06 Dec 2026", quantity: "- 2.00 Kg" },
  { order: "SO-0245", productId: "white-forest", date: "05 Dec 2026", quantity: "- 1.00 Kg" },
];

const Section = ({ title, icon: Icon, children, className = "" }) => (
  <section
    className={`rounded-2xl border border-bakery-border/80 bg-white/90 p-3.5 shadow-[0_3px_12px_rgba(74,31,13,0.08)] md:p-4 ${className}`}
  >
    <h2 className="mb-3 flex items-center gap-2 font-serif text-[17px] font-bold tracking-tight text-bakery-burgundy">
      <Icon size={19} className="text-bakery-cocoa" />
      {title}
    </h2>
    {children}
  </section>
);

const Field = ({ label, name, required, children }) => (
  <div className="min-w-0">
    <label htmlFor={name} className="mb-1.5 block text-[12px] font-semibold text-stone-800">
      {label} {required && <span className="text-red-600">*</span>}
    </label>
    {children}
  </div>
);

const inputClass =
  "h-[38px] w-full rounded-lg border border-bakery-border bg-white px-3 text-[13px] font-medium text-stone-800 outline-none transition placeholder:font-normal placeholder:text-stone-500 focus:border-bakery-cocoa focus:ring-2 focus:ring-bakery-cocoa/15";

const getCake = (productId) =>
  cakeCatalog.find((cake) => cake.id === productId) || cakeCatalog[0];

export default function StockOutForm() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [editingItem, setEditingItem] = useState(null);
  const [items, setItems] = useState(initialItems);
  const [form, setForm] = useState({
    reason: "Sales",
    salesOrderNo: "SO-0248",
    documentDate: "2026-12-07",
    customer: "Walk-in Customer",
    invoiceNo: "",
    notes: "",
  });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const updateItem = (id, field, value) => {
    setItems((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      )
    );
  };

  const addItem = () => {
    const matchingCake = cakeCatalog.find((cake) =>
      cake.name.toLowerCase().includes(search.trim().toLowerCase())
    );
    const cake = matchingCake || cakeCatalog[0];
    setItems((previous) => [
      ...previous,
      {
        id: Date.now(),
        productId: cake.id,
        quantity: "1.00",
        unit: "Kg",
        remarks: "Sales",
      },
    ]);
    setSearch("");
  };

  const removeItem = (id) => {
    setItems((previous) => previous.filter((item) => item.id !== id));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      alert("Stock Out entry created successfully!");
      navigate("/product-history");
    }, 800);
  };

  const visibleItems = items.filter((item) =>
    getCake(item.productId).name.toLowerCase().includes(search.trim().toLowerCase())
  );
  const totalQuantity = items.reduce(
    (total, item) => total + (Number(item.quantity) || 0),
    0
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="mx-auto max-w-[1320px]"
    >
      <form onSubmit={handleSubmit} className="space-y-3">
        <Section title="Stock Out Details" icon={FileText}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <Field label="Stock Out Type" name="reason" required>
              <select id="reason" name="reason" value={form.reason} onChange={handleChange} className={inputClass} required>
                <option value="Sales">Sales</option>
                <option value="Customer Dispatch">Customer Dispatch</option>
                <option value="Internal Use">Internal Use</option>
                <option value="Damage">Damage</option>
                <option value="Other">Other</option>
              </select>
            </Field>
            <Field label="Sales/Order No." name="salesOrderNo" required>
              <input id="salesOrderNo" name="salesOrderNo" value={form.salesOrderNo} onChange={handleChange} className={inputClass} required />
            </Field>
            <Field label="Date" name="documentDate" required>
              <div className="relative">
                <CalendarDays size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-bakery-cocoa" />
                <input id="documentDate" type="date" name="documentDate" value={form.documentDate} onChange={handleChange} className={`${inputClass} pl-9`} required />
              </div>
            </Field>
            <Field label="Customer" name="customer">
              <div className="relative">
                <User size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-bakery-cocoa" />
                <input id="customer" name="customer" value={form.customer} onChange={handleChange} className={`${inputClass} pl-9`} />
              </div>
            </Field>
            <Field label="Reference (Optional)" name="invoiceNo">
              <input id="invoiceNo" name="invoiceNo" value={form.invoiceNo} onChange={handleChange} placeholder="e.g., Billing No., Note" className={inputClass} />
            </Field>
          </div>
        </Section>

        <div className="grid grid-cols-1 items-start gap-3 xl:grid-cols-[minmax(0,2.1fr)_minmax(280px,0.85fr)]">
          <Section title="Add Cake Items" icon={ShoppingBasket}>
            <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
              <div className="flex h-[38px] min-w-0 flex-1 items-center gap-2 rounded-full border border-bakery-border bg-white px-3 shadow-[0_2px_8px_rgba(74,31,13,0.08)] sm:max-w-[310px]">
                <Search size={16} className="shrink-0 text-bakery-burgundy" />
                <input
                  aria-label="Search cake items"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search cake item..."
                  className="w-full bg-transparent text-[12px] outline-none placeholder:text-stone-500"
                />
              </div>
              <button
                type="button"
                onClick={addItem}
                className="inline-flex h-[38px] items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-bakery-cocoa to-bakery-chocolate px-4 text-[13px] font-semibold text-white shadow-sm transition hover:brightness-105"
              >
                <Plus size={18} />
                Add Item
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[730px] border-collapse text-left">
                <thead>
                  <tr className="bg-bakery-peach text-[11px] font-bold text-bakery-burgundy">
                    <th className="rounded-l-lg px-3 py-2">#</th>
                    <th className="px-3 py-2">Cake Item</th>
                    <th className="px-3 py-2 text-center">Available Stock</th>
                    <th className="px-3 py-2 text-center">Quantity</th>
                    <th className="px-3 py-2">UOM</th>
                    <th className="px-3 py-2">Remarks</th>
                    <th className="rounded-r-lg px-3 py-2 text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleItems.map((item, index) => {
                    const cake = getCake(item.productId);
                    return (
                      <tr key={item.id} className="border-b border-bakery-border/50 last:border-0">
                        <td className="px-3 py-2.5 text-[13px] font-semibold text-stone-800">
                          {items.findIndex((entry) => entry.id === item.id) + 1}
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="flex min-w-[145px] items-center gap-2">
                            <CakeImage productId={cake.id} className="h-10 w-12" />
                            {editingItem === item.id ? (
                              <select
                                aria-label="Select cake item"
                                value={item.productId}
                                onChange={(event) => updateItem(item.id, "productId", event.target.value)}
                                onBlur={() => setEditingItem(null)}
                                autoFocus
                                className="max-w-[155px] rounded-md border border-bakery-border bg-white px-2 py-1 text-[12px] text-stone-800 outline-none focus:border-bakery-cocoa"
                              >
                                {cakeCatalog.map((option) => (
                                  <option key={option.id} value={option.id}>{option.name}</option>
                                ))}
                              </select>
                            ) : (
                              <span className="text-[12px] font-medium text-stone-800">{cake.name}</span>
                            )}
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          <span className="inline-flex min-w-[64px] justify-center rounded-full bg-lime-100 px-3 py-1 text-[12px] font-bold text-stone-900">
                            {cake.stock} Kg
                          </span>
                        </td>
                        <td className="px-3 py-2.5">
                          <input
                            aria-label={`Quantity for ${cake.name}`}
                            type="number"
                            value={item.quantity}
                            min="0"
                            step="0.01"
                            onChange={(event) => updateItem(item.id, "quantity", event.target.value)}
                            className="h-[34px] w-[76px] rounded-lg border border-bakery-border px-2 text-center text-[12px] font-semibold text-stone-800 outline-none focus:border-bakery-cocoa focus:ring-2 focus:ring-bakery-cocoa/15"
                          />
                        </td>
                        <td className="px-3 py-2.5">
                          <select
                            aria-label={`Unit for ${cake.name}`}
                            value={item.unit}
                            onChange={(event) => updateItem(item.id, "unit", event.target.value)}
                            className="h-[34px] rounded-lg border border-bakery-border bg-white px-2 text-[12px] text-stone-800 outline-none focus:border-bakery-cocoa"
                          >
                            <option>Kg</option>
                            <option>Pc</option>
                          </select>
                        </td>
                        <td className="px-3 py-2.5">
                          <input
                            aria-label={`Remarks for ${cake.name}`}
                            value={item.remarks}
                            onChange={(event) => updateItem(item.id, "remarks", event.target.value)}
                            className="h-[34px] w-[92px] rounded-lg border border-bakery-border px-2 text-[12px] text-stone-700 outline-none focus:border-bakery-cocoa"
                          />
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingItem(editingItem === item.id ? null : item.id)}
                              title={`Edit ${cake.name}`}
                              className="rounded p-1 text-bakery-cocoa transition hover:bg-bakery-peach"
                            >
                              <Pencil size={17} />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeItem(item.id)}
                              title={`Remove ${cake.name}`}
                              className="rounded p-1 text-red-600 transition hover:bg-red-50"
                            >
                              <Trash2 size={17} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {visibleItems.length === 0 && (
                    <tr>
                      <td colSpan="7" className="px-3 py-8 text-center text-[12px] text-stone-500">
                        No cake items match your search.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Section>

          <div className="space-y-3">
            <Section title="Stock Out Summary" icon={Package}>
              <dl className="space-y-2 text-[13px]">
                <div className="flex items-center justify-between border-b border-bakery-border/60 pb-2">
                  <dt className="text-stone-700">Total Items</dt>
                  <dd className="font-bold text-stone-900">{items.length}</dd>
                </div>
                <div className="flex items-center justify-between border-b border-bakery-border/60 pb-2">
                  <dt className="text-stone-700">Total Quantity</dt>
                  <dd className="font-bold text-stone-900">{totalQuantity.toFixed(2)} Kg</dd>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-bakery-peach px-3 py-2">
                  <dt className="font-semibold text-bakery-burgundy">Stock Out Type</dt>
                  <dd className="rounded-full bg-[#f7c8c3] px-3 py-1 font-bold text-[#8e241c]">{form.reason}</dd>
                </div>
              </dl>
            </Section>

            <Section title="Recent Sales Stock Out" icon={Clock3}>
              <div className="divide-y divide-bakery-border/60">
                {recentSales.map((sale) => {
                  const cake = getCake(sale.productId);
                  return (
                    <div key={sale.order} className="flex items-center gap-2.5 py-2 first:pt-0 last:pb-0">
                      <CakeImage productId={cake.id} className="h-10 w-12" />
                      <div className="min-w-0 flex-1">
                        <p className="text-[12px] font-bold leading-tight text-stone-900">{sale.order}</p>
                        <p className="truncate text-[11px] text-stone-700">{cake.name}</p>
                        <p className="text-[11px] text-stone-600">{sale.date}</p>
                      </div>
                      <span className="shrink-0 rounded-full bg-red-100 px-2.5 py-1 text-[11px] font-bold text-red-800">
                        {sale.quantity}
                      </span>
                    </div>
                  );
                })}
              </div>
            </Section>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.65fr)]">
          <Section title="Notes (Optional)" icon={MapPin} className="h-full">
            <textarea
              id="notes"
              name="notes"
              value={form.notes}
              onChange={handleChange}
              rows={2}
              placeholder="Add notes (e.g., sales details, event, or delivery information)..."
              className="w-full resize-y rounded-xl border border-bakery-border bg-white px-3 py-2.5 text-[13px] text-stone-800 outline-none transition placeholder:text-stone-500 focus:border-bakery-cocoa focus:ring-2 focus:ring-bakery-cocoa/15"
            />
          </Section>
          <div className="flex items-center justify-end gap-2 rounded-2xl border border-bakery-border/80 bg-white/90 p-4 shadow-[0_3px_12px_rgba(74,31,13,0.08)]">
            <button
              type="button"
              onClick={() => navigate("/product-history")}
              className="h-10 rounded-lg border border-bakery-cocoa px-5 text-[13px] font-semibold text-bakery-burgundy transition hover:bg-bakery-peach"
            >
              Cancel
            </button>
            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-gradient-to-r from-bakery-cocoa to-bakery-chocolate px-5 text-[13px] font-semibold text-white shadow-[0_3px_10px_rgba(84,32,11,0.22)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={16} />
              {loading ? "Saving..." : "Save Stock Out"}
            </motion.button>
          </div>
        </div>
      </form>
    </motion.div>
  );
}
