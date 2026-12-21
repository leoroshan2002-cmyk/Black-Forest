
import { useEffect, useState } from "react";
import { Outlet, useLocation, Link, useNavigate, Navigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  LayoutDashboard,
  Boxes,
  CakeSlice,
  Warehouse,
  ClipboardList,
  ShoppingCart,
  Wrench,
  Building2,
  FileSearch,
  BarChart3,
  Bell,
  Users,
  LogOut,
  Menu,
  ChevronDown,
  Receipt,
  Search,
  User,
  FileText,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import {
  canOpenRoleDashboard,
  getModuleForPath,
  getRoleHomePath,
  isAdministrator,
} from "../../utils/access";

const pageMeta = {
  "/dashboard": {
    title: "Inventory Management",
    subtitle:
      "Track and manage your bakery stock, ingredients, and finished products.",
  },
  "/executive/inventory-executive-dashboard": {
    title: "Inventory Executive Dashboard",
    subtitle:
      "Your daily inventory operations, stock updates and assigned tasks.",
  },
  "/manager/dashboard": {
    title: "Manager Dashboard",
    subtitle: "Operations overview, sales, inventory and team updates.",
  },
  "/executive/billing": {
    title: "Billing Executive Dashboard",
    subtitle: "Your billing summary, sales performance and daily tasks.",
  },
  "/products": {
    title: "Product Management",
    subtitle: "Manage, track, and optimize your inventory status in real-time.",
  },
  "/stock": {
    title: "Stock Management",
    subtitle:
      "Monitor, track, and update your inventory status with all contributors.",
  },
  "/warehouses": {
    
  title: "Warehouse Management",
  subtitle: "Create, manage, and monitor your warehouse locations.",
},

  "/product-history": {
    title: "Product Movement History",
    subtitle:
      "Track stock-in, stock-out, transfers and adjustments for every product across warehouses.",
  },
  "/purchase-orders": {
    title: "Purchase Orders",
    subtitle: "Create, track, and manage vendor purchase orders and receipts.",
  },
  "/add-order": {
    title: "Purchase Orders",
    subtitle: "Create, track, and manage vendor purchase orders and receipts.",
  },
  "/inventory-maintenance": {
    title: "Inventory Maintenance",
    subtitle: "Stock counts, cycle counts, and inventory adjustments.",
  },
  "/inventory-maintenance/cycle-count": {
    title: "Cycle Count",
    subtitle: "Manage and track cycle counts for inventory items.",
  },
  "/inventory-maintenance/stock-count": {
    title: "Stock Count",
    subtitle: "Manage and track physical stock counts.",
  },
  "/warranty": {
    title: "Warranty Tracking",
    subtitle: "Track product warranties, claims, and service contracts.",
  },
  "/vendors": {
    title: "Vendors & Procurement",
    subtitle:
      "Supplier database, procurement pipeline, and vendor performance.",
  },
  "/audit": {
    title: "Inventory Audit",
    subtitle: "Comprehensive audit trails and reconciliation reports.",
  },
  "/reports": {
    title: "Reports & Analytics",
    subtitle:
      "Advanced reporting, business intelligence, and custom dashboards.",
  },
  "/notifications": {
    title: "Notifications & Alerts",
    subtitle: "Low stock alerts, expirations, and system notifications.",
  },
  "/users": {
    title: "User & Role Management",
    subtitle: "Manage users, roles, permissions, and access control.",
  },
};

const navItems = [
  {
    id: "primary",
    group: "",
    items: [
      {
        path: "/dashboard",
        icon: Home,
        label: "Dashboard",
        module: "Dashboard",
      },
      {
        id: "inventory",
        icon: Boxes,
        label: "Inventory",
        module: "Stock Management",
        children: [
          {
            path: "/stock",
            label: "Stock Overview",
            module: "Stock Management",
          },
          {
            path: "/stock-in/new",
            label: "Stock In (Purchase)",
            module: "Stock Management",
          },
          {
            path: "/stock-out/new",
            label: "Stock Out (Sales)",
            module: "Stock Management",
          },
          {
            path: "/stock-transfer/new",
            label: "Stock Transfer",
            module: "Stock Management",
          },
          {
            path: "/manual-adjustment/new",
            label: "Create Adjustment",
            module: "Inventory Maintenance",
          },
          {
            path: "/warranty",
            label: "Expiry Management",
            module: "Product Management",
          },
          {
            path: "/product-history",
            label: "Movement History",
            module: "Stock Management",
          },
        ],
      },
      {
        path: "/products",
        icon: CakeSlice,
        label: "Products",
        module: "Product Management",
      },
      {
        path: "/purchase-orders",
        icon: ClipboardList,
        label: "Purchase Orders",
        module: "Purchase Orders",
      },
      {
        path: "/orders",
        icon: ShoppingCart,
        label: "Sales",
        module: "Customer & Order Management",
      },
      {
        path: "/reports",
        icon: BarChart3,
        label: "Reports",
        module: "Reports & Analytics",
      },
    ],
  },
  {
    id: "management",
    group: "",
    separator: true,
    items: [
      {
        path: "/executive/inventory-executive-dashboard",
        icon: Warehouse,
        label: "Inventory Executive Dashboard",
        roles: ["Inventory Executive"],
      },
      {
        path: "/executive/billing",
        icon: Receipt,
        label: "Billing Executive Dashboard",
        roles: ["Billing Executive"],
      },
      {
        path: "/manager/dashboard",
        icon: LayoutDashboard,
        label: "Manager Dashboard",
      },
      {
        id: "inventory-maintenance",
        icon: Wrench,
        label: "Inventory Maintenance",
        module: "Inventory Maintenance",
        children: [
          {
            path: "/inventory-maintenance?tab=adjustments",
            label: "Adjustment Management",
          },
          {
            path: "/inventory-maintenance?tab=cycle-count",
            label: "Cycle Count",
          },
          {
            path: "/inventory-maintenance?tab=adjustment-history",
            label: "Adjustment History",
          },
          {
            path: "/inventory-maintenance?tab=stock-count",
            label: "Stock Count",
          },
        ],
      },
      {
        path: "/vendors",
        icon: Building2,
        label: "Vendors & Procurement",
        module: "Vendors & Procurement",
      },
      {
        path: "/audit",
        icon: FileSearch,
        label: "Inventory Audit",
        module: "Inventory Audit",
      },
    ],
  },
  {
    id: "system",
    group: "",
    separator: true,
    items: [
      {
        path: "/notifications",
        icon: Bell,
        label: "Notifications & Alerts",
        module: "Dashboard",
      },
      {
        path: "/users",
        icon: Users,
        label: "User Management",
        module: "User & Role Management",
      },
    ],
  },
];

const sidebarLinkBase =
  "flex items-center rounded-xl border px-3 py-2 text-[13px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd071] focus-visible:ring-offset-2 focus-visible:ring-offset-[#351507]";
const sidebarLinkActive =
  "border-[#efb34d] bg-[#fff1e2] font-semibold text-[#351507] shadow-[0_6px_18px_rgba(0,0,0,0.22)]";
const sidebarLinkIdle =
  "border-transparent text-[#fff3e8] hover:border-[#e6a544] hover:bg-[#f4c985] hover:text-[#351507]";
const sidebarLinkActiveStyle = {
  backgroundColor: "#fff1e2",
  borderColor: "#efb34d",
  color: "#351507",
};
const sidebarChildActiveStyle = {
  backgroundColor: "#f4c985",
  borderColor: "#351507",
  color: "#351507",
};

function LayoutContent() {
  const { logout, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const canViewModule = (module) =>
    module === "User & Role Management"
      ? isAdministrator(user)
      : isAdministrator(user) ||
        user?.permissions?.some(
          (permission) =>
            permission.module === module &&
            permission.actions?.includes("View")
        );

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  const displayName = user?.name?.trim() || "User";

  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();

  const [expandedItems, setExpandedItems] = useState({
    inventory: true,
    "inventory-maintenance": true,
  });

  const meta = pageMeta[location.pathname] || {
    title:
      navItems[0].items.find((item) => item.path === location.pathname)?.label ||
      "Inventory System",
    subtitle: "Manage your inventory operations efficiently.",
  };

  const isInventoryMaintenancePage =
    location.pathname.startsWith("/inventory-maintenance");
  const isManagerDashboard =
    location.pathname === "/manager/dashboard";
  const requiredModule = getModuleForPath(location.pathname);

  if (
    (requiredModule && !canViewModule(requiredModule)) ||
    !canOpenRoleDashboard(user, location.pathname)
  ) {
    return <Navigate to={getRoleHomePath(user)} replace />;
  }

  const pageVariants = {
    initial: { opacity: 0, y: 10 },
    animate: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.3, ease: "easeOut" },
    },
    exit: { opacity: 0, y: -10, transition: { duration: 0.2 } },
  };

  const normalizePath = (path) =>
    path && path.length > 1 ? path.replace(/\/+$/, "") : path;
  const isActive = (path) =>
    Boolean(path) &&
    normalizePath(location.pathname) === normalizePath(path);

  const isStockOutPage = location.pathname === "/stock-out/new";
  const sidebarWidth = sidebarCollapsed ? 72 : 248;

  return (
    <div
      className="flex h-screen overflow-hidden bg-bakery-cream"
      style={{
        background:
          "linear-gradient(135deg, #fff8f4 0%, #f8eee7 50%, #fff8f4 100%)",
      }}
    >
      {/* Sidebar */}
      <motion.aside
        animate={{ width: sidebarWidth }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className={`fixed inset-y-0 left-0 z-40 flex h-full flex-col overflow-hidden transition-transform duration-300 md:relative md:z-20 md:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{
          background:
            "linear-gradient(180deg, #351507 0%, #54200b 60%, #351507 100%)",
        }}
      >
        {/* Logo */}
        <div className="flex flex-col items-center px-3 pb-1 pt-4">
          <div className="flex items-center justify-center gap-2">
            <motion.div
              animate={{ rotate: [0, 5, -5, 0], scale: [1, 1.05, 1] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="h-10 w-10 flex-shrink-0 rounded-xl border border-white/10 bg-gradient-to-br from-orange-300/30 to-amber-100/10 shadow-lg"
            >
              <img
                src="/black-forest-mark.svg"
                alt=""
                className="h-full w-full rounded-xl"
              />
            </motion.div>

            <AnimatePresence>
              {!sidebarCollapsed && (
                <motion.div
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: "auto" }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden whitespace-nowrap"
                >
                  <div className="leading-tight">
                    <h1 className="font-extrabold text-[15px] tracking-wide text-white">
                      BLACK FOREST
                    </h1>
                    <p className="text-[10px] text-orange-100/85">
                      Bakery &amp; Cakes
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          {!sidebarCollapsed && (
            <svg
              viewBox="0 0 190 20"
              aria-hidden="true"
              className="mt-1 h-5 w-full"
            >
              <path
                d="M3 15C44 -2 117 25 187 5"
                fill="none"
                stroke="#d99a31"
                strokeLinecap="round"
                strokeWidth="2.5"
              />
            </svg>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto space-y-2 px-2 py-2">
          {navItems.map((group) => (
            <div key={group.id}>
              {group.separator && (
                <div className="mx-2 my-2 border-t border-orange-100/20" />
              )}
              <AnimatePresence>
                {!sidebarCollapsed && group.group && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-orange-200/70"
                  >
                    {group.group}
                  </motion.p>
                )}
              </AnimatePresence>

              <div className="space-y-0.5">
                {group.items
                  .filter(
                    (item) =>
                      (!item.module || canViewModule(item.module)) &&
                      (!item.roles ||
                        isAdministrator(user) ||
                        item.roles.includes(user?.role))
                  )
                  .map((item, index) => {
                    const Icon = item.icon;
                    const itemKey = item.id || item.path;
                    const active = isActive(item.path);
                    const hasChildren =
                      item.children && item.children.length > 0;
                    const isExpanded = expandedItems[itemKey];

                    const isChildActive =
                      hasChildren &&
                      item.children.some((child) => {
                        const [childPath, childSearch = ""] =
                          child.path.split("?");

                        return (
                          normalizePath(location.pathname) ===
                            normalizePath(childPath) &&
                          location.search ===
                            (childSearch ? `?${childSearch}` : "")
                        );
                      });

                    return (
                      <motion.div
                        key={itemKey}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.03, duration: 0.3 }}
                      >
                        {hasChildren ? (
                          <div>
                            <motion.button
                              type="button"
                              aria-expanded={Boolean(isExpanded)}
                              aria-label={
                                sidebarCollapsed ? item.label : undefined
                              }
                              whileHover={{
                                x: sidebarCollapsed ? 0 : 4,
                              }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => {
                                if (sidebarCollapsed) {
                                  setSidebarCollapsed(false);
                                  setExpandedItems((prev) => ({
                                    ...prev,
                                    [itemKey]: true,
                                  }));
                                } else {
                                  setExpandedItems((prev) => ({
                                    ...prev,
                                    [itemKey]: !prev[itemKey],
                                  }));
                                }
                              }}
                              className={`group w-full ${
                                sidebarCollapsed ? "justify-center" : "px-3"
                              } ${sidebarLinkBase} text-left ${
                                active || isChildActive
                                  ? sidebarLinkActive
                                  : sidebarLinkIdle
                              }`}
                              style={
                                active || isChildActive
                                  ? sidebarLinkActiveStyle
                                  : undefined
                              }
                            >
                              <Icon size={18} className="shrink-0" />

                              {!sidebarCollapsed && (
                                <>
                                  <span className="ml-2.5 flex-1 whitespace-nowrap font-medium tracking-wide">
                                    {item.label}
                                  </span>

                                  <motion.div
                                    animate={{
                                      rotate: isExpanded ? 180 : 0,
                                    }}
                                    transition={{ duration: 0.2 }}
                                  >
                                    <ChevronDown
                                      size={14}
                                      className="text-current opacity-75"
                                    />
                                  </motion.div>
                                </>
                              )}
                            </motion.button>

                            <AnimatePresence>
                              {isExpanded && !sidebarCollapsed && (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: "auto", opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: 0.2 }}
                                  className="overflow-hidden"
                                >
                                  <div className="pl-5 py-1 space-y-0.5">
                                    {item.children
                                      .filter(
                                        (child) =>
                                          !child.module ||
                                          canViewModule(child.module)
                                      )
                                      .map((child) => {
                                        const [childPath, childSearch = ""] =
                                          child.path.split("?");

                                        const childActive =
                                          normalizePath(location.pathname) ===
                                            normalizePath(childPath) &&
                                          location.search ===
                                            (childSearch
                                              ? `?${childSearch}`
                                              : "");

                                        return (
                                          <Link
                                            key={child.path}
                                            to={child.path}
                                            aria-current={
                                              childActive ? "page" : undefined
                                            }
                                            className="block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd071] focus-visible:ring-offset-2 focus-visible:ring-offset-[#351507]"
                                          >
                                            <motion.div
                                              whileHover={{ x: 3 }}
                                              whileTap={{ scale: 0.98 }}
                                              className={`flex items-center rounded-lg border-l-4 px-3 py-1.5 text-[12px] transition-all duration-200 ${
                                                childActive
                                                  ? "border-[#351507] bg-[#f4c985] font-semibold text-[#351507] shadow-sm"
                                                  : "border-transparent text-[#f5e9e1] hover:bg-[#8f3908] hover:text-white"
                                              }`}
                                              style={
                                                childActive
                                                  ? sidebarChildActiveStyle
                                                  : undefined
                                              }
                                            >
                                              <div
                                                className={`mr-2 h-1.5 w-1.5 rounded-full ${
                                                  childActive
                                                    ? "bg-current"
                                                    : "bg-[#f2c46d]"
                                                }`}
                                              />
                                              {child.label}
                                            </motion.div>
                                          </Link>
                                        );
                                      })}
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        ) : (
                          <Link
                            to={item.path}
                            title={sidebarCollapsed ? item.label : ""}
                            aria-current={active ? "page" : undefined}
                            className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd071] focus-visible:ring-offset-2 focus-visible:ring-offset-[#351507]"
                          >
                            <motion.div
                              whileHover={{
                                x: sidebarCollapsed ? 0 : 4,
                              }}
                              whileTap={{ scale: 0.98 }}
                              className={`group ${
                                sidebarCollapsed ? "justify-center" : "px-3"
                              } ${sidebarLinkBase} ${
                                active
                                  ? sidebarLinkActive
                                  : sidebarLinkIdle
                              }`}
                              style={
                                active ? sidebarLinkActiveStyle : undefined
                              }
                            >
                              <Icon size={18} className="shrink-0" />

                              <AnimatePresence>
                                {!sidebarCollapsed && (
                                  <motion.span
                                    initial={{ opacity: 0, width: 0 }}
                                    animate={{ opacity: 1, width: "auto" }}
                                    exit={{ opacity: 0, width: 0 }}
                                    transition={{ duration: 0.2 }}
                                    className="ml-2.5 flex-1 overflow-hidden whitespace-nowrap font-medium tracking-wide"
                                  >
                                    {item.label}
                                  </motion.span>
                                )}
                              </AnimatePresence>
                            </motion.div>
                          </Link>
                        )}
                      </motion.div>
                    );
                  })}
              </div>
            </div>
          ))}
        </nav>

        {/* Logout */}
        <div
          className={`space-y-0.5 border-t border-white/15 px-2 pb-2 pt-2 ${
            sidebarCollapsed ? "flex justify-center" : ""
          }`}
        >
          <motion.button
            whileHover={{ x: sidebarCollapsed ? 0 : 4 }}
            whileTap={{ scale: 0.98 }}
            onClick={logout}
            title={sidebarCollapsed ? "Log out" : ""}
            className={`group flex items-center ${
              sidebarCollapsed ? "justify-center" : "w-full px-3"
            } rounded-lg py-2 text-[#fff3e8] transition-all duration-200 hover:bg-[#f4c985] hover:text-[#351507] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd071] focus-visible:ring-offset-2 focus-visible:ring-offset-[#351507]`}
          >
            <LogOut
              size={16}
              className="text-[#ffd071] transition-colors group-hover:text-[#351507]"
            />

            <AnimatePresence>
              {!sidebarCollapsed && (
                <motion.span
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: "auto" }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: 0.2 }}
                  className="ml-2.5 font-medium text-[13px] tracking-wide overflow-hidden whitespace-nowrap"
                >
                  Log out
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>

        {/* User Card */}
        <AnimatePresence>
          {!sidebarCollapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="mx-2 mb-1 rounded-xl border border-[#d99a31]/50 bg-gradient-to-r from-bakery-cocoa to-bakery-chocolate p-2.5"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-white text-sm font-bold shadow-md flex-shrink-0">
                  {initials}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-white text-[13px] truncate">
                    {displayName}
                  </p>
                  <p className="text-[11px] text-orange-100/85 truncate">
                    {user?.role || "Staff"}
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!sidebarCollapsed && (
          <div className="mx-auto flex h-[164px] w-full max-w-[194px] shrink-0 items-end justify-center overflow-hidden">
            <img
              src="/black-forest-cake.png"
              alt="Black Forest cake with cherries on a plate"
              className="h-full w-full object-contain"
            />
          </div>
        )}
      </motion.aside>

      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-30 bg-slate-950/40 backdrop-blur-[1px] md:hidden"
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Header */}
        <header className="min-h-[76px] flex items-center gap-3 border-b border-bakery-border bg-bakery-cream px-4 z-10 md:px-6">
          <button
            onClick={() => {
              if (window.matchMedia("(max-width: 767px)").matches) {
                setMobileMenuOpen((open) => !open);
              } else {
                setSidebarCollapsed((collapsed) => !collapsed);
              }
            }}
            className="shrink-0 rounded-lg p-2 text-bakery-burgundy transition-colors hover:bg-bakery-peach"
          >
            <Menu size={20} className="text-bakery-burgundy" />
          </button>

          {/* Hide duplicate global title on Inventory Maintenance pages */}
          {isStockOutPage ? (
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <div className="flex shrink-0 flex-col items-center gap-1">
                <FileText size={27} className="text-bakery-cocoa" />
                <span className="h-[3px] w-8 rounded-full bg-bakery-cocoa" />
              </div>
              <div className="min-w-0">
                <h1 className="truncate text-[16px] font-extrabold tracking-tight text-bakery-burgundy sm:text-[20px] md:text-[26px]">
                  Stock Out (Sales)
                </h1>
                <p className="hidden text-[12px] font-medium text-stone-700 sm:block">
                  Record cake stock out for sales, orders, or dispatch.
                </p>
              </div>
              <div className="ml-auto hidden max-w-[390px] flex-1 items-center gap-2 rounded-full border border-bakery-border bg-white px-4 py-2 shadow-[0_3px_12px_rgba(74,31,13,0.12)] md:flex">
                <Search size={17} className="shrink-0 text-bakery-burgundy" />
                <input
                  aria-label="Search cakes, orders, or customers"
                  placeholder="Search cake, order number, or customer..."
                  className="w-full bg-transparent text-[12px] text-stone-700 outline-none placeholder:text-stone-500"
                />
              </div>
              <button
                type="button"
                aria-label="Notifications"
                className="relative ml-auto rounded-full bg-white p-2.5 text-bakery-burgundy shadow-[0_3px_12px_rgba(74,31,13,0.12)] md:ml-2"
              >
                <Bell size={18} />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
              </button>
              <div className="hidden items-center gap-1 rounded-full bg-white p-2 text-bakery-burgundy shadow-[0_3px_12px_rgba(74,31,13,0.12)] sm:flex">
                <User size={18} />
                <ChevronDown size={14} />
              </div>
            </div>
          ) : !isInventoryMaintenancePage && !isManagerDashboard && (

            <div className="flex-1 min-w-0">
              <AnimatePresence mode="wait">
                <motion.h1
                  key={location.pathname + "-title"}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                  className="truncate text-[17px] font-extrabold tracking-tight text-slate-900 sm:text-[20px]"
                >
                  {meta.title}
                </motion.h1>
              </AnimatePresence>

              <AnimatePresence mode="wait">
                <motion.p
                  key={location.pathname + "-sub"}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ delay: 0.1, duration: 0.3 }}
                  className="hidden truncate text-[13px] font-medium text-slate-500 sm:block"
                >
                  {meta.subtitle}
                </motion.p>
              </AnimatePresence>
            </div>
          )}

          {!isStockOutPage && (
            <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
              <div className="hidden max-w-[360px] flex-1 items-center gap-2 rounded-full border border-bakery-border bg-white px-4 py-2 shadow-[0_3px_12px_rgba(74,31,13,0.10)] md:flex">
                <Search size={16} className="shrink-0 text-bakery-burgundy" />
                <input
                  aria-label="Search inventory"
                  placeholder="Search products, orders, or customers..."
                  className="w-full bg-transparent text-[12px] text-stone-700 outline-none placeholder:text-stone-500"
                />
              </div>
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => navigate("/notifications")}
                className="relative rounded-full bg-white p-2.5 text-bakery-burgundy shadow-[0_3px_12px_rgba(74,31,13,0.10)] transition hover:bg-bakery-peach"
              >
                <Bell size={18} />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
              </button>
              <div className="flex items-center gap-1 rounded-full bg-white p-2.5 text-bakery-burgundy shadow-[0_3px_12px_rgba(74,31,13,0.10)]">
                <User size={17} />
                <ChevronDown size={14} />
              </div>
            </div>
          )}
        </header>

        {/* Main Content */}
        <main className="min-w-0 flex-1 overflow-x-hidden overflow-y-auto px-3 py-3 md:px-5">
          <img
            src="/black-forest-cake-decoration.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none fixed bottom-2 right-2 z-20 hidden h-20 w-28 object-contain opacity-[0.14] mix-blend-multiply md:block"
          />
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname + location.search}
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

export default function Layout() {
  return <LayoutContent />;
}
