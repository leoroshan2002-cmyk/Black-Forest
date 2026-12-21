
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Printer,
  Download,
  User,
  Calendar,
  CreditCard,
  FileText,
} from "lucide-react";

const sampleBills = [
  {
    id: "BILL-2026-001",
    customer: "Arun Kumar",
    phone: "9876543210",
    email: "arun@gmail.com",
    date: "10 Dec 2026",
    payment: "UPI",
    status: "Paid",
    items: [
      { name: "Rice 5kg", sku: "PRD-001", qty: 2, price: 850 },
      { name: "Sunflower Oil 1L", sku: "PRD-002", qty: 2, price: 180 },
      { name: "Sugar 1kg", sku: "PRD-003", qty: 3, price: 45 },
    ],
    discount: 100,
    tax: 5,
  },
  {
    id: "BILL-2026-002",
    customer: "Priya Sharma",
    phone: "9876543211",
    email: "priya@gmail.com",
    date: "10 Dec 2026",
    payment: "Cash",
    status: "Paid",
    items: [
      { name: "Wheat Flour 5kg", sku: "PRD-004", qty: 2, price: 650 },
      { name: "Milk 1L", sku: "PRD-005", qty: 5, price: 60 },
    ],
    discount: 50,
    tax: 5,
  },
];

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);

export default function BillDetails() {
  const navigate = useNavigate();
  const { id } = useParams();

  const bill = sampleBills.find((item) => item.id === id);

  if (!bill) {
    return (
      <div className="p-6">
        <button
          onClick={() => navigate("/billing/bills")}
          className="mb-5 flex items-center gap-2 text-sm font-medium text-blue-600"
        >
          <ArrowLeft size={18} />
          Back to Bills
        </button>

        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <FileText size={40} className="mx-auto text-slate-400" />
          <h2 className="mt-3 text-xl font-semibold text-slate-800">
            Bill Not Found
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            No sample bill is available for this bill number.
          </p>
        </div>
      </div>
    );
  }

  const subtotal = bill.items.reduce(
    (sum, item) => sum + item.qty * item.price,
    0
  );

  const discountedAmount = subtotal - bill.discount;
  const taxAmount = (discountedAmount * bill.tax) / 100;
  const total = discountedAmount + taxAmount;

  const handlePrint = () => window.print();

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6">
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <button
            onClick={() => navigate("/billing/bills")}
            className="mb-3 flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600"
          >
            <ArrowLeft size={18} />
            Back to Bills
          </button>

          <h1 className="text-2xl font-bold text-slate-800">
            Bill Details
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View complete invoice information.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Printer size={17} />
            Print
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            <Download size={17} />
            Download
          </button>
        </div>
      </div>

      {/* Invoice */}
      <div className="mx-auto max-w-5xl rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-8">
        {/* Invoice Header */}
        <div className="flex flex-col justify-between gap-5 border-b border-slate-200 pb-6 sm:flex-row">
          <div>
            <h2 className="text-2xl font-bold text-blue-600">
              Black Forest Bakery & Cakes
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Billing and Inventory Management
            </p>
            <p className="text-sm text-slate-500">
              Chennai, Tamil Nadu
            </p>
          </div>

          <div className="sm:text-right">
            <h2 className="text-xl font-bold uppercase text-slate-800">
              Invoice
            </h2>
            <p className="mt-2 font-semibold text-blue-600">
              {bill.id}
            </p>
            <span
              className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                bill.status === "Paid"
                  ? "bg-green-100 text-green-700"
                  : "bg-yellow-100 text-yellow-700"
              }`}
            >
              {bill.status}
            </span>
          </div>
        </div>

        {/* Customer Information */}
        <div className="grid grid-cols-1 gap-6 border-b border-slate-200 py-6 sm:grid-cols-2">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <User size={18} className="text-blue-600" />
              Customer Information
            </div>

            <h3 className="font-semibold text-slate-800">
              {bill.customer}
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {bill.phone}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              {bill.email}
            </p>
          </div>

          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <Calendar size={18} className="text-blue-600" />
              Invoice Information
            </div>

            <p className="text-sm text-slate-500">
              Invoice Date:{" "}
              <span className="font-medium text-slate-800">
                {bill.date}
              </span>
            </p>

            <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
              <CreditCard size={16} />
              Payment Method:{" "}
              <span className="font-medium text-slate-800">
                {bill.payment}
              </span>
            </p>
          </div>
        </div>

        {/* Products Table */}
        <div className="py-6">
          <h3 className="mb-4 font-semibold text-slate-800">
            Purchased Items
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3 text-center">Qty</th>
                  <th className="px-4 py-3 text-right">Price</th>
                  <th className="px-4 py-3 text-right">Total</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {bill.items.map((item, index) => (
                  <tr key={index}>
                    <td className="px-4 py-4 text-sm font-medium text-slate-800">
                      {item.name}
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-500">
                      {item.sku}
                    </td>
                    <td className="px-4 py-4 text-center text-sm text-slate-600">
                      {item.qty}
                    </td>
                    <td className="px-4 py-4 text-right text-sm text-slate-600">
                      {formatCurrency(item.price)}
                    </td>
                    <td className="px-4 py-4 text-right text-sm font-semibold text-slate-800">
                      {formatCurrency(item.qty * item.price)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Amount Summary */}
        <div className="flex justify-end border-t border-slate-200 pt-6">
          <div className="w-full space-y-3 sm:max-w-sm">
            <div className="flex justify-between text-sm text-slate-600">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>

            <div className="flex justify-between text-sm text-slate-600">
              <span>Discount</span>
              <span>- {formatCurrency(bill.discount)}</span>
            </div>

            <div className="flex justify-between text-sm text-slate-600">
              <span>Tax ({bill.tax}%)</span>
              <span>{formatCurrency(taxAmount)}</span>
            </div>

            <div className="flex justify-between border-t border-slate-200 pt-4 text-lg font-bold text-slate-800">
              <span>Grand Total</span>
              <span className="text-blue-600">
                {formatCurrency(total)}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-200 pt-5 text-center">
          <p className="font-semibold text-slate-700">
            Thank you for your purchase!
          </p>
          <p className="mt-1 text-xs text-slate-400">
            This is a frontend sample invoice.
          </p>
        </div>
      </div>
    </div>
  );
}
