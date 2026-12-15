
import { useMemo, useState } from "react";
import {
  Home,
  Package,
  FilePlus2,
  ClipboardCheck,
  ArrowUp,
  ArrowDown,
  Layers,
  UploadCloud,
  FileText,
  X,
  Send,
  Info,
  CalendarDays,
  Warehouse,
  Tag,
  Hash,
  ChevronDown,
  CheckCircle2,
} from "lucide-react";

const warehouses = [
  "Jeeva Nagar Warehouse",
  "Main Warehouse",
  "Chennai Warehouse",
  "Coimbatore Warehouse",
];

const products = [
  { name: "Milk (1 Ltr)", sku: "MLK001", stock: 100, unit: "Nos" },
  { name: "Sugar (1 Kg)", sku: "SGR001", stock: 250, unit: "Kg" },
  { name: "Rice (5 Kg)", sku: "RIC001", stock: 180, unit: "Bags" },
  { name: "Wheat Flour (1 Kg)", sku: "WHT001", stock: 120, unit: "Kg" },
];

const reasons = [
  "Stock Count Difference",
  "Damaged / Expired",
  "Breakage",
  "System Correction",
  "Opening Stock Correction",
  "Other",
];

const fieldClass =
  "mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const labelClass = "text-xs font-bold text-slate-700";

export default function CreateAdjustment({
  onCancel,
  onSubmit,
  requestedBy = "Kishore",
}) {
  const [warehouse, setWarehouse] = useState(warehouses[0]);
  const [productSku, setProductSku] = useState("MLK001");
  const [type, setType] = useState("Increase");
  const [quantity, setQuantity] = useState("20");
  const [reason, setReason] = useState("Stock Count Difference");
  const [reference, setReference] = useState("ADJ-2026-0005");
  const [notes, setNotes] = useState(
    "Physical stock count shows 20 more units than system stock. Adjusting to match actual stock."
  );
  const [attachment, setAttachment] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const selectedProduct = products.find(
    (product) => product.sku === productSku
  );

  const currentStock = selectedProduct?.stock || 0;
  const adjustmentQuantity = Math.max(0, Number(quantity) || 0);

  const newStock = useMemo(() => {
    return type === "Increase"
      ? currentStock + adjustmentQuantity
      : currentStock - adjustmentQuantity;
  }, [type, currentStock, adjustmentQuantity]);

  const today = new Date();

  const formattedDate = today.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const handleFile = (file) => {
    if (!file) return;

    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Only PDF, JPG and PNG files are supported.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("File size must be less than 10 MB.");
      return;
    }

    setError("");
    setAttachment(file);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!warehouse || !productSku || !reason || !quantity) {
      setError("Please complete all required fields.");
      return;
    }

    if (adjustmentQuantity <= 0) {
      setError("Adjustment quantity must be greater than zero.");
      return;
    }

    if (newStock < 0) {
      setError("Decrease quantity cannot exceed current stock.");
      return;
    }

    const adjustmentData = {
      warehouse,
      product: selectedProduct?.name,
      sku: productSku,
      type,
      currentStock,
      quantity: adjustmentQuantity,
      newStock,
      unit: selectedProduct?.unit,
      reason,
      reference,
      notes,
      attachment,
      status: "Pending",
    };

    try {
      setSubmitting(true);

      if (onSubmit) {
        await onSubmit(adjustmentData);
      } else {
        console.log("Adjustment request preview:", adjustmentData);
        alert("Frontend preview only. Connect the backend to save this request.");
      }
    } catch (err) {
      setError(err.message || "Unable to submit adjustment.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-full space-y-5 bg-slate-50/60 pb-8">

      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <Home size={14} />
        <span>Home</span>
        <span>/</span>
        <span>Inventory</span>
        <span>/</span>
        <span>Adjustments</span>
        <span>/</span>
        <span className="font-bold text-blue-700">
          Create Adjustment
        </span>
      </div>

      {/* Page Heading */}
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
          <Package size={25} />
        </div>

        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            Create Adjustment
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Request a stock increase or decrease for approval.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_310px]">

          {/* Adjustment Details */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

            <div className="mb-5 flex items-center gap-2.5 border-b border-slate-100 pb-4">
              <FilePlus2 size={21} className="text-blue-700" />
              <h2 className="text-base font-extrabold text-slate-900">
                Adjustment Details
              </h2>
            </div>

            {/* Warehouse and Product */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

              <label className={labelClass}>
                Warehouse <span className="text-red-500">*</span>

                <div className="relative">
                  <Warehouse
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <select
                    required
                    value={warehouse}
                    onChange={(e) => setWarehouse(e.target.value)}
                    className={`${fieldClass} appearance-none pl-9 pr-9`}
                  >
                    {warehouses.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>

                  <ChevronDown
                    size={15}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                </div>
              </label>

              <label className={labelClass}>
                Product <span className="text-red-500">*</span>

                <div className="relative">
                  <Package
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <select
                    required
                    value={productSku}
                    onChange={(e) => setProductSku(e.target.value)}
                    className={`${fieldClass} appearance-none pl-9 pr-9`}
                  >
                    {products.map((product) => (
                      <option key={product.sku} value={product.sku}>
                        {product.name} - SKU: {product.sku}
                      </option>
                    ))}
                  </select>

                  <ChevronDown
                    size={15}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                </div>
              </label>
            </div>

            {/* Adjustment Type */}
            <div className="mt-5">
              <p className={`${labelClass} mb-2`}>
                Adjustment Type <span className="text-red-500">*</span>
              </p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                <button
                  type="button"
                  onClick={() => setType("Increase")}
                  className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-left transition ${
                    type === "Increase"
                      ? "border-blue-300 bg-blue-50 text-blue-800 ring-1 ring-blue-100"
                      : "border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-blue-600">
                    {type === "Increase" && (
                      <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
                    )}
                  </span>

                  <ArrowUp size={19} className="text-emerald-600" />

                  <span className="text-xs font-bold">
                    Increase (Add Stock)
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setType("Decrease")}
                  className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-left transition ${
                    type === "Decrease"
                      ? "border-blue-300 bg-blue-50 text-blue-800 ring-1 ring-blue-100"
                      : "border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-slate-400">
                    {type === "Decrease" && (
                      <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
                    )}
                  </span>

                  <ArrowDown size={19} className="text-red-600" />

                  <span className="text-xs font-bold">
                    Decrease (Remove Stock)
                  </span>
                </button>
              </div>
            </div>

            {/* Stock Preview */}
            <div className="mt-5 grid grid-cols-1 items-center gap-3 sm:grid-cols-[1fr_1fr_auto_1fr]">

              <div className="rounded-xl bg-slate-100 p-4">
                <div className="flex items-center gap-2 text-blue-700">
                  <Layers size={19} />
                  <span className="text-[11px] font-bold text-slate-600">
                    Current Stock
                  </span>
                </div>

                <p className="mt-2 text-xl font-extrabold text-slate-900">
                  {currentStock} {selectedProduct?.unit}
                </p>
              </div>

              <label className={labelClass}>
                Adjustment Quantity <span className="text-red-500">*</span>

                <input
                  type="number"
                  min="1"
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className={fieldClass}
                  placeholder="Enter quantity"
                />
              </label>

              <div className="hidden text-2xl text-slate-400 sm:block">
                →
              </div>

              <div
                className={`rounded-xl p-4 ${
                  newStock < 0
                    ? "bg-red-50"
                    : "bg-emerald-50"
                }`}
              >
                <div className="flex items-center gap-2 text-emerald-700">
                  <Layers size={19} />
                  <span className="text-[11px] font-bold text-slate-600">
                    New Stock Preview
                  </span>
                </div>

                <p
                  className={`mt-2 text-xl font-extrabold ${
                    newStock < 0 ? "text-red-600" : "text-emerald-700"
                  }`}
                >
                  {newStock} {selectedProduct?.unit}
                </p>
              </div>
            </div>

            {/* Reason and Reference */}
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">

              <label className={labelClass}>
                Reason <span className="text-red-500">*</span>

                <div className="relative">
                  <Tag
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <select
                    required
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className={`${fieldClass} appearance-none pl-9 pr-9`}
                  >
                    {reasons.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>

                  <ChevronDown
                    size={15}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                </div>
              </label>

              <label className={labelClass}>
                Reference Number

                <div className="relative">
                  <Hash
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    className={`${fieldClass} pl-9`}
                    placeholder="Adjustment reference"
                  />
                </div>
              </label>
            </div>

            {/* Attachment */}
            <div className="mt-5">
              <p className={labelClass}>
                Attachment <span className="font-normal text-slate-400">(Optional)</span>
              </p>

              <div className="mt-2 grid grid-cols-1 gap-3 lg:grid-cols-[1fr_220px]">

                <label
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragging(false);
                    handleFile(e.dataTransfer.files?.[0]);
                  }}
                  className={`flex min-h-24 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed p-4 text-center transition ${
                    dragging
                      ? "border-blue-500 bg-blue-50"
                      : "border-blue-300 bg-blue-50/30 hover:bg-blue-50"
                  }`}
                >
                  <UploadCloud size={25} className="text-blue-600" />

                  <p className="mt-1 text-xs font-bold text-slate-700">
                    Drag & drop file here or click to upload
                  </p>

                  <p className="mt-1 text-[10px] text-slate-500">
                    Supported: PDF, JPG, PNG (Max 10 MB)
                  </p>

                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="hidden"
                    onChange={(e) => handleFile(e.target.files?.[0])}
                  />
                </label>

                {attachment && (
                  <div className="flex items-center gap-2 rounded-lg border border-slate-200 p-3">
                    <FileText size={22} className="shrink-0 text-red-500" />

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-slate-700">
                        {attachment.name}
                      </p>

                      <p className="text-[10px] text-slate-500">
                        {(attachment.size / 1024).toFixed(0)} KB
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setAttachment(null)}
                      className="text-slate-400 hover:text-red-600"
                    >
                      <X size={16} />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Notes */}
            <div className="mt-5">
              <label className={labelClass}>
                Notes <span className="font-normal text-slate-400">(Optional)</span>
              </label>

              <textarea
                rows={3}
                maxLength={500}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className={`${fieldClass} resize-none`}
                placeholder="Enter additional information..."
              />

              <p className="mt-1 text-right text-[10px] text-slate-400">
                {notes.length}/500
              </p>
            </div>

            {error && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                {error}
              </div>
            )}
          </section>

          {/* Approval Summary */}
          <aside className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">

            <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
              <ClipboardCheck size={21} className="text-blue-700" />

              <h2 className="text-base font-extrabold text-slate-900">
                Approval Summary
              </h2>
            </div>

            <div className="space-y-5 py-5">

              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-xs text-slate-500">
                  <Package size={15} />
                  Requested By
                </span>

                <span className="text-xs font-bold text-slate-800">
                  {requestedBy}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-xs text-slate-500">
                  <CalendarDays size={15} />
                  Request Date
                </span>

                <span className="text-right text-xs font-bold text-slate-800">
                  {formattedDate}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-xs text-slate-500">
                  <CheckCircle2 size={15} />
                  Approval Status
                </span>

                <span className="rounded-full bg-amber-100 px-3 py-1 text-[10px] font-bold text-amber-700">
                  Pending
                </span>
              </div>
            </div>

            <div className="rounded-lg border border-blue-100 bg-blue-50 p-3">
              <div className="flex items-center gap-2 text-blue-800">
                <Info size={17} />
                <p className="text-xs font-extrabold">
                  Approval Workflow
                </p>
              </div>

              <p className="mt-2 text-[11px] leading-relaxed text-slate-600">
                This adjustment will be sent for approval. Stock will be
                updated only after approval.
              </p>
            </div>

            <div className="mt-5 space-y-2">
              <button
                type="submit"
                disabled={submitting || newStock < 0}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-3 text-xs font-bold text-white shadow-md shadow-blue-100 transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send size={15} />
                {submitting ? "Submitting..." : "Submit for Approval"}
              </button>

              <button
                type="button"
                onClick={onCancel}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-3 text-xs font-bold text-slate-600 transition hover:bg-slate-50"
              >
                <X size={15} />
                Cancel
              </button>
            </div>
          </aside>
        </div>
      </form>
    </div>
  );
}
