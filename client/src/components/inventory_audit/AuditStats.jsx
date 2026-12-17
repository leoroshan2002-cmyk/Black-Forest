
import React from "react";
import {
  ClipboardList,
  CheckCircle2,
  Clock3,
  AlertTriangle,
} from "lucide-react";

const AuditStats = ({ audits = [] }) => {
  const stats = [
    {
      title: "Total Audits",
      value: audits.length,
      description: "Saved audit counts",
      icon: ClipboardList,
      color: "blue",
    },
    {
      title: "Completed",
      value: audits.filter(a => a.status === "Completed").length,
      description: "Successfully completed",
      icon: CheckCircle2,
      color: "green",
    },
    {
      title: "In Progress",
      value: audits.filter(a => a.status === "In Progress").length,
      description: "Currently running",
      icon: Clock3,
      color: "amber",
    },
    {
      title: "Discrepancies",
      value: audits.filter(
        (audit) => audit.status === "Completed" && Number(audit.discrepancy) !== 0,
      ).length,
      description: "Completed counts with variance",
      icon: AlertTriangle,
      color: "red",
    },
  ];

  const colorStyles = {
    blue: "bg-blue-50 text-blue-700",
    green: "bg-green-50 text-green-700",
    amber: "bg-amber-50 text-amber-700",
    red: "bg-red-50 text-red-700",
  };

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.title}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  {stat.title}
                </p>

                <h3 className="mt-2 text-3xl font-bold text-slate-900">
                  {stat.value}
                </h3>

                <p className="mt-1 text-xs text-slate-400">
                  {stat.description}
                </p>
              </div>

              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${colorStyles[stat.color]}`}>
                <Icon size={23} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default AuditStats;
