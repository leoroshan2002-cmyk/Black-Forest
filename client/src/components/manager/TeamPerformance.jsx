import { Users, UserCheck, Clock3 } from "lucide-react";

export default function TeamPerformance({ managerName = "Manager", team, loading }) {
  const completion = team?.stockCountCompletion || 0;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <Users size={20} className="text-violet-700" />
        <h3 className="font-extrabold text-slate-900">Team Performance</h3>
      </div>
      <p className="mb-4 text-xs text-slate-500">Team activity overview · Managed by {managerName}</p>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-emerald-50 p-4">
          <div className="flex items-center gap-2 text-emerald-700"><UserCheck size={18} /><span className="text-xs font-semibold">Active Employees</span></div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{loading ? "..." : team?.activeEmployees ?? 0}</p>
        </div>
        <div className="rounded-xl bg-amber-50 p-4">
          <div className="flex items-center gap-2 text-amber-700"><Clock3 size={18} /><span className="text-xs font-semibold">Tasks In Progress</span></div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{loading ? "..." : team?.tasksInProgress ?? 0}</p>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between text-xs">
        <span className="text-slate-500">Stock count completion</span><span className="font-bold text-emerald-700">{loading ? "..." : `${completion}%`}</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${completion}%` }} /></div>
    </section>
  );
}
