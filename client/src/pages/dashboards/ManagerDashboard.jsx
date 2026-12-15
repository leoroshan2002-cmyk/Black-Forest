import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search, CalendarDays, ChevronDown, LayoutDashboard, PlusCircle,
  PackageCheck, ArrowLeftRight, ClipboardCheck, ShoppingCart, BarChart3,
  X, Bell
} from "lucide-react";
import ManagerStatCards from "../../components/manager/ManagerStatCards";
import DepartmentPerformance from "../../components/manager/DepartmentPerformance";
import TeamPerformance from "../../components/manager/TeamPerformance";
import RecentTransactions from "../../components/manager/RecentTransactions";
import ApprovalsRequests from "../../components/manager/ApprovalsRequests";
import ManagerAlerts from "../../components/manager/ManagerAlerts";
import { dashboardAPI } from "../../api";

export default function ManagerDashboard() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [dateRange, setDateRange] = useState("30");
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError("");

    dashboardAPI.getManagerData({ days: dateRange })
      .then(({ data }) => {
        if (active) setDashboardData(data.data);
      })
      .catch((error) => {
        if (active) {
          setDashboardData(null);
          setLoadError(
            error.response?.data?.message ||
              "Could not load manager dashboard data. Please try again.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [dateRange]);

  const filteredTransactions = useMemo(() => {
    const query = search.trim().toLowerCase();
    const transactions = dashboardData?.transactions || [];
    if (!query) return transactions;
    return transactions.filter((item) =>
      [item.date, item.type, item.reference, item.status, String(item.amount)]
        .some((value) => String(value).toLowerCase().includes(query))
    );
  }, [dashboardData, search]);

  const managerName = (() => {
    try {
      const savedUser = JSON.parse(localStorage.getItem("user") || "{}");
      return savedUser.name || savedUser.fullName || savedUser.username || "Manager";
    } catch {
      return "Manager";
    }
  })();

  const quickActions = [
    { label: "New Bill (POS)", icon: PlusCircle, path: "/billing/new", primary: true },
    { label: "Receive Purchase", icon: PackageCheck, path: "/purchase-orders" },
    { label: "Stock Transfer", icon: ArrowLeftRight, path: "/stock-transfer/new" },
    { label: "Stock Count", icon: ClipboardCheck, path: "/inventory-maintenance/stock-count" },
    { label: "Create PO", icon: ShoppingCart, path: "/add-order" },
    { label: "View Reports", icon: BarChart3, path: "/reports" },
  ];

  return (
    <div className="min-h-full space-y-5 bg-slate-50">
      <section className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-100">
            <LayoutDashboard size={25} className="text-violet-700" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-slate-900">Manager Dashboard</h2>
            <p className="text-xs text-slate-500">Operations overview, sales, inventory and team updates</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex w-full items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm sm:w-64">
            <Search size={16} className="shrink-0 text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search transactions..."
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400"
            />
            {search && <button onClick={() => setSearch("")} aria-label="Clear search"><X size={15} className="text-slate-400" /></button>}
          </div>
          <div className="relative">
            <CalendarDays size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <select
              value={dateRange}
              onChange={(event) => setDateRange(event.target.value)}
              className="cursor-pointer appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-9 text-sm font-semibold text-slate-700 outline-none focus:border-violet-500"
            >
              <option value="7">Last 7 Days</option>
              <option value="30">Last 30 Days</option>
              <option value="90">Last 90 Days</option>
            </select>
            <ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
          </div>
        </div>
      </section>

      {loadError && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {loadError}
        </div>
      )}

      <ManagerStatCards stats={dashboardData?.stats} days={dateRange} loading={loading} />

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="xl:col-span-6"><DepartmentPerformance inventoryStatus={dashboardData?.inventoryStatus} loading={loading} /></div>
        <div className="xl:col-span-6"><ApprovalsRequests approvals={dashboardData?.approvals} loading={loading} /></div>
      </section>

      <RecentTransactions transactions={loading ? [] : filteredTransactions} loading={loading} />

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <TeamPerformance managerName={managerName} team={dashboardData?.team} loading={loading} />
        <ManagerAlerts alerts={dashboardData?.alerts} loading={loading} />
      </section>

      <section className="rounded-2xl bg-gradient-to-r from-violet-100 via-purple-50 to-violet-100 p-4">
        <div className="mb-3 flex items-center gap-2">
          <PlusCircle size={21} className="text-violet-700" />
          <h3 className="font-extrabold text-slate-900">Quick Actions</h3>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {quickActions.map(({ label, icon: Icon, path, primary }) => (
            <button
              key={label}
              type="button"
              onClick={() => navigate(path)}
              className={`flex min-h-[76px] flex-col items-center justify-center gap-2 rounded-xl border px-2 py-3 text-center text-xs font-semibold shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
                primary
                  ? "border-violet-700 bg-violet-700 text-white hover:bg-violet-800"
                  : "border-white bg-white/90 text-slate-800 hover:border-violet-200"
              }`}
            >
              <Icon size={21} className={primary ? "text-white" : "text-violet-700"} />
              {label}
            </button>
          ))}
        </div>
      </section>
      <p className="text-right text-xs text-slate-400">Welcome, {managerName}</p>
    </div>
  );
}
