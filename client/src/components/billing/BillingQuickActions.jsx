import { FileText, Package, PlusCircle, UserPlus, Zap } from "lucide-react";
import { useNavigate } from "react-router-dom";

const actions = [
  {
    title: "New Bill",
    subtitle: "Create a customer order",
    icon: PlusCircle,
    path: "/orders",
    primary: true,
  },
  {
    title: "View Orders",
    subtitle: "Invoices and order status",
    icon: FileText,
    path: "/orders",
  },
  {
    title: "Product Lookup",
    subtitle: "Check products and prices",
    icon: Package,
    path: "/products",
  },
  {
    title: "Stock In",
    subtitle: "Add received inventory",
    icon: PlusCircle,
    path: "/stock-in/new",
  },
  {
    title: "Customers",
    subtitle: "Manage customer records",
    icon: UserPlus,
    path: "/customers",
  },
];

export default function BillingQuickActions() {
  const navigate = useNavigate();

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <Zap size={22} className="text-orange-500" />
        <h3 className="text-lg font-bold text-slate-900">Quick Actions</h3>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {actions.map(({ title, subtitle, icon: Icon, path, primary }) => (
          <button
            key={title}
            onClick={() => navigate(path)}
            className={`flex min-h-[105px] flex-col items-center justify-center rounded-xl p-4 text-center transition hover:-translate-y-1 hover:shadow-md ${
              primary
                ? "bg-gradient-to-br from-violet-700 to-purple-600 text-white"
                : "bg-violet-50 text-violet-800 hover:bg-violet-100"
            }`}
          >
            <Icon size={28} className="mb-2" />
            <span className="text-sm font-bold">{title}</span>
            <span className={`mt-1 text-xs ${primary ? "text-violet-100" : "text-slate-500"}`}>
              {subtitle}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
