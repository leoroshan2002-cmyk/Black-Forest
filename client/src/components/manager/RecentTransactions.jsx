import { FileText, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

const currency = (amount) => `₹ ${Number(amount || 0).toLocaleString("en-IN")}`;
const statusClass = (status) => {
  if (["Delivered", "Received", "Completed"].includes(status)) return "bg-emerald-100 text-emerald-700";
  if (["Cancelled"].includes(status)) return "bg-rose-100 text-rose-700";
  if (["Shipped", "In_Transit", "Partially_Received"].includes(status)) return "bg-blue-100 text-blue-700";
  return "bg-amber-100 text-amber-700";
};

export default function RecentTransactions({ transactions = [], loading }) {
  const navigate = useNavigate();
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <FileText size={20} className="text-violet-700" />
          <h3 className="font-extrabold text-slate-900">Recent Transactions</h3>
        </div>
        <button onClick={() => navigate("/billing/bills")} className="inline-flex items-center gap-1 text-xs font-bold text-violet-700 hover:text-violet-900">
          View All <ArrowRight size={15} />
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[650px] text-left text-sm">
          <thead>
            <tr className="bg-slate-100 text-[11px] font-bold uppercase tracking-wide text-slate-600">
              <th className="rounded-l-lg px-3 py-2">Date</th><th className="px-3 py-2">Type</th><th className="px-3 py-2">Reference No.</th><th className="px-3 py-2">Amount</th><th className="rounded-r-lg px-3 py-2">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {transactions.length ? transactions.map((item) => (
              <tr key={`${item.type}-${item.reference}`} className="hover:bg-slate-50">
                <td className="whitespace-nowrap px-3 py-2.5 text-slate-700">{new Date(item.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</td>
                <td className="px-3 py-2.5"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${item.type === "Sale" ? "bg-emerald-100 text-emerald-700" : "bg-violet-100 text-violet-700"}`}>{item.type}</span></td>
                <td className="px-3 py-2.5 font-medium text-slate-700">{item.reference}</td>
                <td className="px-3 py-2.5 font-semibold text-slate-900">{currency(item.amount)}</td>
                <td className="px-3 py-2.5"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass(item.status)}`}>{item.status.replaceAll("_", " ")}</span></td>
              </tr>
            )) : <tr><td colSpan="5" className="px-3 py-8 text-center text-sm text-slate-500">{loading ? "Loading transactions..." : "No matching transactions found."}</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
