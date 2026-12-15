import { Bell, AlertTriangle, Info } from "lucide-react";

export default function ManagerAlerts({ alerts = [], loading }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <Bell size={20} className="text-violet-700" />
        <h3 className="font-extrabold text-slate-900">Manager Alerts</h3>
      </div>
      <div className="space-y-3">
        {loading ? (
          <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-500">Loading alerts...</p>
        ) : alerts.map((alert, index) => (
          <div key={index} className="flex items-start gap-3 rounded-xl bg-slate-50 p-3">
            {alert.type === "warning" ? <AlertTriangle size={17} className="mt-0.5 shrink-0 text-amber-600" /> : <Info size={17} className="mt-0.5 shrink-0 text-blue-600" />}
            <p className="text-sm text-slate-600">{alert.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
