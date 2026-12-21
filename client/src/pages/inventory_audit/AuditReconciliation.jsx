
import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Scale,
  ArrowLeft,
  Search,
  ClipboardList,
  Package,
  Warehouse,
  AlertTriangle,
  CheckCircle2,
  ArrowDownRight,
  ArrowUpRight,
  Minus,
  Send,
  FileText,
  RotateCcw,
} from "lucide-react";

const initialProducts = [
  {
    id: "PRD-001",
    name: "Premium Rice",
    sku: "RIC-001",
    systemQty: 500,
    physicalQty: 498,
    remarks: "",
  },
  {
    id: "PRD-002",
    name: "Wheat Flour",
    sku: "WHT-002",
    systemQty: 300,
    physicalQty: 300,
    remarks: "",
  },
  {
    id: "PRD-003",
    name: "Sugar",
    sku: "SUG-003",
    systemQty: 250,
    physicalQty: 247,
    remarks: "",
  },
  {
    id: "PRD-004",
    name: "Cooking Oil",
    sku: "OIL-004",
    systemQty: 200,
    physicalQty: 200,
    remarks: "",
  },
  {
    id: "PRD-005",
    name: "Toor Dal",
    sku: "DAL-005",
    systemQty: 180,
    physicalQty: 190,
    remarks: "",
  },
];

const sampleAudits = [
  {
    id: "AUD-00026",
    warehouse: "Main Warehouse",
    type: "Full Audit",
    date: "29 Nov 2026",
    status: "Completed",
  },
  {
    id: "AUD-00024",
    warehouse: "Main Warehouse",
    type: "Spot Audit",
    date: "25 Nov 2026",
    status: "In Progress",
  },
];

const AuditReconciliation = () => {
  const navigate = useNavigate();

  const [selectedAudit, setSelectedAudit] = useState("AUD-00026");
  const [products, setProducts] = useState(initialProducts);
  const [remarks, setRemarks] = useState("");
  const [search, setSearch] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const activeAudit = sampleAudits.find(
    (audit) => audit.id === selectedAudit
  );

  const getVariance = (product) => {
    if (product.physicalQty === "" || product.physicalQty === null) {
      return null;
    }

    return Number(product.physicalQty) - product.systemQty;
  };

  const filteredProducts = useMemo(() => {
    const query = search.toLowerCase().trim();

    return products.filter(
      (product) =>
        product.name.toLowerCase().includes(query) ||
        product.sku.toLowerCase().includes(query)
    );
  }, [products, search]);

  const summary = useMemo(() => {
    const counted = products.filter(
      (product) =>
        product.physicalQty !== "" &&
        product.physicalQty !== null &&
        Number.isFinite(Number(product.physicalQty))
    );

    const shortage = counted.reduce((total, product) => {
      const variance = getVariance(product);
      return total + (variance < 0 ? Math.abs(variance) : 0);
    }, 0);

    const excess = counted.reduce((total, product) => {
      const variance = getVariance(product);
      return total + (variance > 0 ? variance : 0);
    }, 0);

    const matched = counted.filter(
      (product) => getVariance(product) === 0
    ).length;

    const discrepancy = counted.filter(
      (product) => getVariance(product) !== 0
    ).length;

    return {
      total: products.length,
      counted: counted.length,
      shortage,
      excess,
      matched,
      discrepancy,
      netVariance: excess - shortage,
    };
  }, [products]);

  const updatePhysicalQty = (productId, value) => {
    if (
      value !== "" &&
      (!/^\d+$/.test(value) || Number(value) < 0)
    ) {
      return;
    }

    setProducts((previous) =>
      previous.map((product) =>
        product.id === productId
          ? { ...product, physicalQty: value === "" ? "" : Number(value) }
          : product
      )
    );

    setSubmitted(false);
  };

  const updateProductRemarks = (productId, value) => {
    setProducts((previous) =>
      previous.map((product) =>
        product.id === productId
          ? { ...product, remarks: value }
          : product
      )
    );
  };

  const resetReconciliation = () => {
    setProducts(initialProducts);
    setRemarks("");
    setSubmitted(false);
    setSearch("");
  };

  const submitForApproval = () => {
    if (summary.counted !== summary.total) {
      alert("Please enter physical quantities for all products.");
      return;
    }

    const hasUnexplainedVariance = products.some(
      (product) =>
        getVariance(product) !== 0 &&
        !product.remarks.trim()
    );

    if (hasUnexplainedVariance && !remarks.trim()) {
      alert(
        "Please provide reconciliation remarks for the discrepancies."
      );
      return;
    }

    const reconciliationRecord = {
      auditId: selectedAudit,
      products: products.map((product) => ({
        ...product,
        variance: getVariance(product),
      })),
      summary,
      remarks,
      submittedAt: new Date().toISOString(),
      status: "Pending Approval",
    };

    try {
      const existing = JSON.parse(
        localStorage.getItem("auditReconciliations") || "[]"
      );

      localStorage.setItem(
        "auditReconciliations",
        JSON.stringify([
          ...existing.filter(
            (item) => item.auditId !== selectedAudit
          ),
          reconciliationRecord,
        ])
      );

      setSubmitted(true);
      alert("Reconciliation submitted for approval.");
    } catch (error) {
      console.error(error);
      alert("Unable to save reconciliation.");
    }
  };

  const inputClass =
    "h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#8f3908] focus:ring-2 focus:ring-blue-100";

  const statCards = [
    {
      label: "Total Products",
      value: summary.total,
      icon: Package,
      color: "bg-blue-50 text-[#8f3908]",
    },
    {
      label: "Counted Products",
      value: summary.counted,
      icon: CheckCircle2,
      color: "bg-green-50 text-green-600",
    },
    {
      label: "Shortage",
      value: summary.shortage,
      icon: ArrowDownRight,
      color: "bg-red-50 text-red-600",
    },
    {
      label: "Excess",
      value: summary.excess,
      icon: ArrowUpRight,
      color: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <div className="w-full min-w-0 space-y-5">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <button
            type="button"
            onClick={() => navigate("/audit")}
            className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-[#8f3908]"
          >
            <ArrowLeft size={16} />
            Back to Audit Dashboard
          </button>

          <div className="flex items-center gap-2">
            <Scale size={23} className="text-[#8f3908]" />
            <h1 className="text-xl font-bold text-slate-800">
              Stock Reconciliation
            </h1>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Compare system stock with physical counts and review variances.
          </p>
        </div>

        <button
          type="button"
          onClick={resetReconciliation}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
        >
          <RotateCcw size={16} />
          Reset
        </button>
      </div>

      {/* Audit Selection */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <ClipboardList size={19} className="text-[#8f3908]" />
          <h2 className="text-base font-bold text-slate-800">
            Select Audit
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div>
            <label className="text-sm font-semibold text-slate-700">
              Audit Reference
            </label>
            <select
              value={selectedAudit}
              onChange={(e) => {
                setSelectedAudit(e.target.value);
                setProducts(initialProducts);
                setRemarks("");
                setSubmitted(false);
              }}
              className={`${inputClass} mt-1.5`}
            >
              {sampleAudits.map((audit) => (
                <option key={audit.id} value={audit.id}>
                  {audit.id}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-700">
              Warehouse
            </label>
            <div className="mt-1.5 flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700">
              <Warehouse size={16} className="text-slate-400" />
              {activeAudit?.warehouse || "—"}
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-700">
              Audit Type
            </label>
            <div className="mt-1.5 flex h-10 items-center rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700">
              {activeAudit?.type || "—"}
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-700">
              Audit Date
            </label>
            <div className="mt-1.5 flex h-10 items-center rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700">
              {activeAudit?.date || "—"}
            </div>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {stat.label}
                  </p>
                  <h3 className="mt-2 text-2xl font-bold text-slate-900">
                    {stat.value}
                  </h3>
                </div>

                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.color}`}>
                  <Icon size={22} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Variance Summary */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-red-600">
            Total Shortage
          </p>
          <p className="mt-2 text-2xl font-bold text-red-700">
            {summary.shortage} Units
          </p>
        </div>

        <div className="rounded-xl border border-green-200 bg-green-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-green-600">
            Total Excess
          </p>
          <p className="mt-2 text-2xl font-bold text-green-700">
            {summary.excess} Units
          </p>
        </div>

        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#8f3908]">
            Net Variance
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-800">
            {summary.netVariance > 0 ? "+" : ""}
            {summary.netVariance} Units
          </p>
        </div>
      </div>

      {/* Product Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold text-slate-800">
              Product-wise Reconciliation
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Enter or verify the physical count for each product.
            </p>
          </div>

          <div className="relative">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search product..."
              className="h-10 w-full rounded-lg border border-slate-200 pl-9 pr-3 text-sm outline-none focus:border-[#8f3908] sm:w-56"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-5 py-4">Product</th>
                <th className="px-5 py-4">SKU</th>
                <th className="px-5 py-4">System Qty</th>
                <th className="px-5 py-4">Physical Qty</th>
                <th className="px-5 py-4">Variance</th>
                <th className="px-5 py-4">Result</th>
                <th className="px-5 py-4">Remarks</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredProducts.length > 0 ? (
                filteredProducts.map((product) => {
                  const variance = getVariance(product);
                  const Icon =
                    variance === null
                      ? Minus
                      : variance < 0
                      ? ArrowDownRight
                      : variance > 0
                      ? ArrowUpRight
                      : Minus;

                  return (
                    <tr
                      key={product.id}
                      className="transition hover:bg-blue-50/40"
                    >
                      <td className="px-5 py-4 font-semibold text-slate-800">
                        {product.name}
                      </td>

                      <td className="px-5 py-4 text-slate-500">
                        {product.sku}
                      </td>

                      <td className="px-5 py-4 font-medium text-slate-700">
                        {product.systemQty}
                      </td>

                      <td className="px-5 py-4">
                        <input
                          type="number"
                          min="0"
                          value={product.physicalQty}
                          onChange={(e) =>
                            updatePhysicalQty(product.id, e.target.value)
                          }
                          className="h-9 w-28 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#8f3908]"
                        />
                      </td>

                      <td className="px-5 py-4">
                        {variance === null ? (
                          <span className="text-xs text-slate-400">
                            Not counted
                          </span>
                        ) : (
                          <span className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold ${
                            variance < 0
                              ? "bg-red-50 text-red-700"
                              : variance > 0
                              ? "bg-green-50 text-green-700"
                              : "bg-slate-100 text-slate-600"
                          }`}>
                            <Icon size={14} />
                            {variance > 0 ? "+" : ""}
                            {variance}
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        {variance === null ? (
                          <span className="text-xs text-slate-400">
                            Pending
                          </span>
                        ) : variance === 0 ? (
                          <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                            Matched
                          </span>
                        ) : (
                          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                            Discrepancy
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <input
                          type="text"
                          value={product.remarks}
                          onChange={(e) =>
                            updateProductRemarks(product.id, e.target.value)
                          }
                          placeholder="Add remarks..."
                          className="h-9 w-36 rounded-lg border border-slate-200 px-3 text-xs outline-none focus:border-[#8f3908]"
                        />
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="7" className="px-5 py-12 text-center">
                    <Package
                      size={30}
                      className="mx-auto mb-3 text-slate-300"
                    />
                    <p className="font-semibold text-slate-700">
                      No products found
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-200 px-5 py-3">
          <p className="text-xs text-slate-500">
            {summary.matched} products matched · {summary.discrepancy} products with discrepancies
          </p>
        </div>
      </div>

      {/* Remarks */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center gap-2">
          <FileText size={19} className="text-[#8f3908]" />
          <h2 className="text-base font-bold text-slate-800">
            Reconciliation Remarks
          </h2>
        </div>

        <textarea
          value={remarks}
          onChange={(e) => {
            setRemarks(e.target.value);
            setSubmitted(false);
          }}
          rows={4}
          placeholder="Explain stock discrepancies, verification findings and supporting observations..."
          className="w-full resize-none rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-[#8f3908] focus:ring-2 focus:ring-blue-100"
        />
      </div>

      {/* Stock Control Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
        <AlertTriangle
          size={20}
          className="mt-0.5 shrink-0 text-amber-600"
        />

        <div>
          <h3 className="text-sm font-bold text-slate-800">
            Approval Required Before Stock Adjustment
          </h3>
          <p className="mt-1 text-xs leading-5 text-slate-600">
            Reconciliation only records and submits the identified variance.
            It does not modify stock quantities. Stock adjustments must be
            created only after authorized approval.
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={() => navigate("/audit")}
          className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
        >
          Cancel
        </button>

        <div className="flex flex-wrap justify-end gap-3">
          {submitted && (
            <span className="flex items-center gap-2 text-sm font-semibold text-green-700">
              <CheckCircle2 size={17} />
              Submitted for approval
            </span>
          )}

          <button
            type="button"
            onClick={submitForApproval}
            disabled={submitted}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#8f3908] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#174b85] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send size={16} />
            Submit for Approval
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuditReconciliation;
