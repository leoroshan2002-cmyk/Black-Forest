import { ShoppingCart, Box, Truck, Users } from "lucide-react";

const tones = {
  violet: "bg-violet-100 text-violet-700",
  blue: "bg-blue-100 text-blue-700",
  green: "bg-emerald-100 text-emerald-700",
  amber: "bg-amber-100 text-amber-600",
};

const formatCurrency = (value) =>
  `₹ ${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

export default function ManagerStatCards({ stats, days, loading }) {
  const cards = [
    { label: `Sales · last ${days} days`, value: formatCurrency(stats?.sales), icon: ShoppingCart, tone: "violet" },
    { label: "Total Stock Value", value: formatCurrency(stats?.inventoryValue), icon: Box, tone: "blue" },
    { label: `Purchases · last ${days} days`, value: formatCurrency(stats?.purchases), icon: Truck, tone: "green" },
    { label: "Active Employees", value: stats?.activeEmployees ?? 0, icon: Users, tone: "amber" },
  ];

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
      {cards.map(({ label, value, icon: Icon, tone }) => (
        <article key={label} className="flex min-w-0 items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
          <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${tones[tone]}`}>
            <Icon size={27} strokeWidth={1.8} />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500">{label}</p>
            <p className="mt-1 truncate text-xl font-extrabold tracking-tight text-slate-900">
              {loading ? "Loading..." : value}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {label === "Total Stock Value" ? "Current inventory value" : label.startsWith("Sales") || label.startsWith("Purchases") ? "From database records" : "Currently active"}
            </p>
          </div>
        </article>
      ))}
    </section>
  );
}
