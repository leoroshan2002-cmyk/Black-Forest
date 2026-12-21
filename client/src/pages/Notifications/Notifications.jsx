
import React, { useMemo, useState } from "react";
import {
  Bell,
  Layers,
  Mail,
  AlertTriangle,
  Search,
  CalendarDays,
  ShoppingCart,
  Settings,
  Check,
  CheckCheck,
  Trash2,
  MoreVertical,
  Filter,
  Clock,
} from "lucide-react";

const initialNotifications = [
  {
    id: 1,
    title: "Low Stock Alert",
    message:
      "Milk (1 Ltr) - SKU: MLK001 is running low. Only 5 units remaining in Jeeva Nagar Warehouse.",
    type: "Low Stock",
    priority: "Critical",
    date: "29 Nov 2026",
    time: "10:32 AM",
    read: false,
  },
  {
    id: 2,
    title: "Expiry Reminder",
    message:
      "Wheat Flour (1 Kg) - SKU: WHT001 batch will expire on 05 Dec 2026.",
    type: "Expiry",
    priority: "Warning",
    date: "29 Nov 2026",
    time: "09:48 AM",
    read: false,
  },
  {
    id: 3,
    title: "Stock Updated",
    message:
      "Adjustment ADJ-2026-0004 has been approved. Stock increased by 20 units for Milk (1 Ltr).",
    type: "Stock Update",
    priority: "Success",
    date: "28 Nov 2026",
    time: "05:17 PM",
    read: true,
  },
  {
    id: 4,
    title: "Purchase Order Approved",
    message:
      "Purchase Order PO-2026-014 has been approved for 200 units (Rice - 5 Kg).",
    type: "Purchase Order",
    priority: "Info",
    date: "28 Nov 2026",
    time: "11:20 AM",
    read: false,
  },
  {
    id: 5,
    title: "System Alert",
    message: "Scheduled inventory backup completed successfully.",
    type: "System",
    priority: "System",
    date: "27 Nov 2026",
    time: "10:00 PM",
    read: true,
  },
  {
    id: 6,
    title: "Low Stock Alert",
    message:
      "Sugar (1 Kg) - SKU: SGR001 is below the minimum stock level.",
    type: "Low Stock",
    priority: "Critical",
    date: "27 Nov 2026",
    time: "02:15 PM",
    read: false,
  },
];

const typeOptions = [
  "All Types",
  "Low Stock",
  "Expiry",
  "Stock Update",
  "Purchase Order",
  "System",
];

const statusOptions = ["All Status", "Unread", "Read"];

function getNotificationIcon(type) {
  switch (type) {
    case "Low Stock":
      return AlertTriangle;
    case "Expiry":
      return CalendarDays;
    case "Stock Update":
      return Layers;
    case "Purchase Order":
      return ShoppingCart;
    default:
      return Settings;
  }
}

function getPriorityStyle(priority) {
  switch (priority) {
    case "Critical":
      return {
        badge: "bg-red-100 text-red-700",
        border: "border-l-red-500",
        icon: "bg-red-50 text-red-600",
      };
    case "Warning":
      return {
        badge: "bg-amber-100 text-amber-700",
        border: "border-l-amber-500",
        icon: "bg-amber-50 text-amber-600",
      };
    case "Success":
      return {
        badge: "bg-green-100 text-green-700",
        border: "border-l-green-500",
        icon: "bg-green-50 text-green-600",
      };
    case "Info":
      return {
        badge: "bg-sky-100 text-sky-700",
        border: "border-l-sky-500",
        icon: "bg-sky-50 text-sky-600",
      };
    default:
      return {
        badge: "bg-purple-100 text-purple-700",
        border: "border-l-purple-500",
        icon: "bg-purple-50 text-purple-600",
      };
  }
}

export default function Notifications() {
  const [notifications, setNotifications] = useState(
    initialNotifications
  );

  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState("All Types");
  const [selectedStatus, setSelectedStatus] = useState("All Status");
  const [dateFilter, setDateFilter] = useState("All Time");
  const [activeMenu, setActiveMenu] = useState(null);

  const unreadCount = notifications.filter(
    (item) => !item.read
  ).length;

  const criticalCount = notifications.filter(
    (item) => item.priority === "Critical"
  ).length;

  const filteredNotifications = useMemo(() => {
    return notifications.filter((item) => {
      const searchMatch =
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        item.message.toLowerCase().includes(search.toLowerCase());

      const typeMatch =
        selectedType === "All Types" ||
        item.type === selectedType;

      const statusMatch =
        selectedStatus === "All Status" ||
        (selectedStatus === "Unread" && !item.read) ||
        (selectedStatus === "Read" && item.read);

      return searchMatch && typeMatch && statusMatch;
    });
  }, [notifications, search, selectedType, selectedStatus]);

  const markAsRead = (id) => {
    setNotifications((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, read: true } : item
      )
    );
    setActiveMenu(null);
  };

  const markAllAsRead = () => {
    setNotifications((prev) =>
      prev.map((item) => ({ ...item, read: true }))
    );
  };

  const deleteNotification = (id) => {
    setNotifications((prev) =>
      prev.filter((item) => item.id !== id)
    );
    setActiveMenu(null);
  };

  const clearFilters = () => {
    setSearch("");
    setSelectedType("All Types");
    setSelectedStatus("All Status");
    setDateFilter("All Time");
  };

  return (
    <div
      className="min-h-full bg-[#f3f6fc] p-4 sm:p-6"
      onClick={() => setActiveMenu(null)}
    >
      <div className="mx-auto max-w-[1600px] space-y-6">

        {/* SUMMARY CARDS */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

          <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-white to-blue-50 p-5 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
                <Layers size={30} />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-600">
                  All Notifications
                </p>
                <h2 className="mt-1 text-3xl font-extrabold text-slate-900">
                  {notifications.length}
                </h2>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-green-100 bg-gradient-to-br from-white to-green-50 p-5 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-green-100 text-green-700">
                <Mail size={30} />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-600">
                  Unread
                </p>
                <h2 className="mt-1 text-3xl font-extrabold text-slate-900">
                  {unreadCount}
                </h2>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-red-100 bg-gradient-to-br from-white to-red-50 p-5 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-100 text-red-600">
                <AlertTriangle size={30} />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-600">
                  Critical
                </p>
                <h2 className="mt-1 text-3xl font-extrabold text-slate-900">
                  {criticalCount}
                </h2>
              </div>
            </div>
          </div>
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(200px,1fr)_170px_160px_150px]">

            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                placeholder="Search notifications, product, SKU..."
                className="w-full rounded-lg border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="relative">
              <Filter
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full appearance-none rounded-lg border border-slate-200 bg-white py-3 pl-9 pr-8 text-sm text-slate-700 outline-none focus:border-blue-500"
              >
                {typeOptions.map((type) => (
                  <option key={type}>{type}</option>
                ))}
              </select>
            </div>

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-blue-500"
            >
              {statusOptions.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>

            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-blue-500"
            >
              <option>All Time</option>
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
            </select>
          </div>

          <div className="mt-3 flex justify-end">
            <button
              onClick={clearFilters}
              className="text-xs font-semibold text-blue-700 hover:text-blue-900"
            >
              Clear Filters
            </button>
          </div>
        </div>

        {/* RECENT NOTIFICATIONS */}
        <div className="space-y-3">

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Recent Notifications
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Showing {filteredNotifications.length} notifications
              </p>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                markAllAsRead();
              }}
              disabled={unreadCount === 0}
              className="flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <CheckCheck size={17} />
              Mark All as Read
            </button>
          </div>

          {filteredNotifications.length > 0 ? (
            filteredNotifications.map((item) => {
              const Icon = getNotificationIcon(item.type);
              const style = getPriorityStyle(item.priority);

              return (
                <div
                  key={item.id}
                  onClick={() => markAsRead(item.id)}
                  className={`group relative flex flex-col gap-4 rounded-xl border border-slate-200 border-l-4 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:flex-row sm:items-center ${style.border} ${
                    !item.read ? "bg-blue-50/30" : ""
                  }`}
                >
                  {/* UNREAD INDICATOR AND ICON */}
                  <div className="flex items-center gap-3 sm:gap-4">
                    <div className="w-2 flex-shrink-0">
                      {!item.read && (
                        <span className="block h-3 w-3 rounded-full bg-blue-600" />
                      )}
                    </div>

                    <div className={`flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-xl ${style.icon}`}>
                      <Icon size={25} />
                    </div>
                  </div>

                  {/* CONTENT */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-extrabold text-slate-900">
                        {item.title}
                      </h3>

                      {!item.read && (
                        <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                          NEW
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                      {item.message}
                    </p>
                  </div>

                  {/* PRIORITY */}
                  <div className="flex items-center gap-3 sm:w-28 sm:justify-center">
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${style.badge}`}>
                      {item.priority}
                    </span>
                  </div>

                  {/* DATE */}
                  <div className="flex items-center gap-2 text-xs text-slate-500 sm:w-36">
                    <CalendarDays size={15} />
                    <div>
                      <p>{item.date}</p>
                      <p>{item.time}</p>
                    </div>
                  </div>

                  {/* ACTION MENU */}
                  <div
                    className="relative flex justify-end"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      onClick={() =>
                        setActiveMenu(
                          activeMenu === item.id ? null : item.id
                        )
                      }
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    >
                      <MoreVertical size={19} />
                    </button>

                    {activeMenu === item.id && (
                      <div className="absolute right-0 top-10 z-30 w-44 rounded-xl border border-slate-200 bg-white p-1 shadow-xl">
                        {!item.read && (
                          <button
                            onClick={() => markAsRead(item.id)}
                            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100"
                          >
                            <Check size={15} />
                            Mark as Read
                          </button>
                        )}

                        <button
                          onClick={() => deleteNotification(item.id)}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={15} />
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <Bell size={30} />
              </div>

              <h3 className="mt-4 text-base font-bold text-slate-800">
                No notifications found
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Try changing your search or filter settings.
              </p>

              <button
                onClick={clearFilters}
                className="mt-4 text-sm font-semibold text-blue-700 hover:underline"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4 text-xs text-slate-400">
          <p>Black Forest Bakery &amp; Cakes · Inventory Management System</p>
          <p className="flex items-center gap-1">
            <Clock size={13} />
            Notification Center
          </p>
        </div>
      </div>
    </div>
  );
}
