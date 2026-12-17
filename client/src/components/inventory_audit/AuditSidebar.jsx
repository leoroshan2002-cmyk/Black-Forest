
import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  ClipboardList,
  PlusCircle,
  ShieldCheck,
} from "lucide-react";

const AuditSidebar = () => {
  const menuItems = [
    {
      label: "Audit Dashboard",
      path: "/audit",
      icon: LayoutDashboard,
      end: true,
    },
    {
      label: "Audit List",
      path: "/audit/list",
      icon: ClipboardList,
    },
    {
      label: "Create Audit",
      path: "/audit/create",
      icon: PlusCircle,
    },
  ];

  return (
    <aside className="w-full shrink-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:w-64">

      {/* Sidebar Header */}
      <div className="mb-5 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
            <ClipboardList size={23} />
          </div>

          <div>
            <h2 className="text-base font-bold text-slate-900">
              Inventory Audit
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Stock verification
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="space-y-1">
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
          Audit Management
        </p>

        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-violet-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-violet-50 hover:text-violet-700"
                }`
              }
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom Information */}
      <div className="mt-6 rounded-xl bg-violet-50 p-3">
        <div className="flex items-center gap-2 text-violet-700">
          <ShieldCheck size={17} />
          <span className="text-xs font-bold">
            Stock Control
          </span>
        </div>

        <p className="mt-2 text-xs leading-5 text-slate-600">
          Completing an audit reconciles warehouse stock and records any variance in stock history.
        </p>
      </div>
    </aside>
  );
};

export default AuditSidebar;
