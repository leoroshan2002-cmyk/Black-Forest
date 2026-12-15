
import { Routes, Route, Navigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "./context/AuthContext";
import { FileQuestion } from "lucide-react";
import { getRoleHomePath } from "./utils/access";
import Notifications from "./pages/Notifications/Notifications";

// Authentication
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

// Common Layout
import Layout from "./components/common/Layout";

// Main Dashboard
import Dashboard from "./pages/Dashboard";
import ManagerDashboard from "./pages/dashboards/ManagerDashboard";
import InventoryExecutiveDashboard from "./pages/dashboards/InventoryExecutiveDashboard";
import BillingExecutiveDashboard from "./pages/dashboards/BillingExecutiveDashboard";

// Billing Management
import NewBill from "./pages/billing/NewBill";
import BillsList from "./pages/billing/BillsList";
import BillDetails from "./pages/billing/BillDetails";
import Returns from "./pages/billing/Returns";
import Payments from "./pages/billing/Payments";
import BillingCustomers from "./pages/billing/Customers";
import ScanAndBill from "./pages/billing/ScanAndBill";

// Product Management
import Products from "./pages/product_management/Products";
import ProductHistory from "./pages/product_management/ProductHistory";
import StockInForm from "./pages/product_management/StockInForm";
import StockOutForm from "./pages/product_management/StockOutForm";
import StockTransferForm from "./pages/product_management/StockTransferForm";
import CustomerReturnForm from "./pages/product_management/CustomerReturnForm";
import SupplierReturnForm from "./pages/product_management/SupplierReturnForm";
import ManualAdjustmentForm from "./pages/product_management/ManualAdjustmentForm";
import PhysicalAuditForm from "./pages/product_management/PhysicalAuditForm";
import Warranty from "./pages/product_management/Warranty";

// Stock and Warehouse Management
import Stock from "./pages/stock_management/Stock";
import WarehouseManagement from "./pages/warehouse_management/WarehouseManagement";

// Purchase Management
import PurchaseOrders from "./pages/purchase_management/PurchaseOrders";
import AddOrder from "./pages/purchase_management/AddOrder";

// Vendor Management
import Vendors from "./pages/vendor_management/Vendors";
import Suppliers from "./pages/vendor_management/Suppliers";

// Customer and Order Management
import Customers from "./pages/customer_management/Customers";
import Orders from "./pages/order_management/Orders";

// Inventory Maintenance
import InventoryMaintenance from "./pages/inventory_management/InventoryMaintenance";
import CycleCount from "./pages/inventory_management/CycleCount";
import StockCount from "./pages/inventory_management/StockCount";

// Inventory Audit
import InventoryAudit from "./pages/inventory_audit/InventoryAudit";
import AuditList from "./pages/inventory_audit/AuditList";
import CreateAudit from "./pages/inventory_audit/CreateAudit";
import AuditDetails from "./pages/inventory_audit/AuditDetails";
import AuditReconciliation from "./pages/inventory_audit/AuditReconciliation";
import AuditApproval from "./pages/inventory_audit/AuditApproval";
import AuditReports from "./pages/inventory_audit/AuditReports";
import AuditSettings from "./pages/inventory_audit/AuditSettings";

// Reports and User Management
import Reports from "./pages/reports/Reports";
import UsersPage from "./pages/user_management/Users";

const RoleDashboard = () => {
  const { user } = useAuth();
  const homePath = getRoleHomePath(user);
  if (homePath !== "/dashboard") {
    return <Navigate to={homePath} replace />;
  }
  if (user?.role === "Other Employee") {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Welcome, {user.name}</h1>
        <p className="mt-2 text-slate-600">Your account is set up with {user.role} access.</p>
        <p className="mt-5 text-sm text-slate-500">Contact your manager if you need access to additional modules.</p>
      </div>
    );
  }
  return <Dashboard />;
};

// Placeholder Component
const Placeholder = ({ title, description, icon: Icon }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5 }}
    className="flex min-h-[60vh] h-full flex-col items-center justify-center"
  >
    <motion.div
      animate={{ y: [0, -10, 0], rotate: [0, 5, -5, 0] }}
      transition={{
        duration: 4,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      className="mb-6 flex h-28 w-28 items-center justify-center rounded-3xl border border-[#1e5fa5]/20 bg-gradient-to-br from-[#0a57c4]/10 to-[#1e5fa5]/20 shadow-lg"
    >
      <Icon size={52} className="text-[#1e5fa5]" />
    </motion.div>

    <h2 className="mb-3 text-3xl font-extrabold tracking-tight text-slate-800">
      {title}
    </h2>

    <p className="max-w-md text-center text-lg font-medium text-slate-500">
      {description}
    </p>

    <div className="mt-8 flex items-center gap-2 rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 px-5 py-2.5">
      <span className="text-2xl">🚧</span>
      <p className="text-sm font-semibold text-amber-700">
        Coming Soon — Design will be updated later
      </p>
    </div>
  </motion.div>
);

// Protected Route
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#1e5fa5] border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Main App
export default function App() {
  return (
    <AnimatePresence mode="wait">
      <Routes>
        {/* Authentication */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Application */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />

          {/* Dashboard Routes */}
          <Route path="dashboard" element={<RoleDashboard />} />
          <Route path="manager/dashboard" element={<ManagerDashboard />} />
          <Route
            path="executive/inventory-executive-dashboard"
            element={<InventoryExecutiveDashboard />}
          />
          <Route
            path="executive/billing"
            element={<BillingExecutiveDashboard />}
          />

          {/* Billing Routes */}
          <Route path="billing/new" element={<NewBill />} />
          <Route path="billing/bills" element={<BillsList />} />
          <Route path="billing/bills/:id" element={<BillDetails />} />
          <Route path="billing/returns" element={<Returns />} />
          <Route path="billing/payments" element={<Payments />} />
          <Route path="billing/customers" element={<BillingCustomers />} />
          <Route path="billing/scan" element={<ScanAndBill />} />

          {/* Product Management */}
          <Route path="products" element={<Products />} />
          <Route path="product-history" element={<ProductHistory />} />
          <Route path="product-history/:id" element={<ProductHistory />} />

          {/* Stock Management */}
          <Route path="stock" element={<Stock />} />
          <Route path="warehouses" element={<WarehouseManagement />} />

          {/* Stock Transactions */}
          <Route path="stock-in/new" element={<StockInForm />} />
          <Route path="stock-out/new" element={<StockOutForm />} />
          <Route path="stock-transfer/new" element={<StockTransferForm />} />
          <Route path="customer-return/new" element={<CustomerReturnForm />} />
          <Route path="supplier-return/new" element={<SupplierReturnForm />} />
          <Route path="manual-adjustment/new" element={<ManualAdjustmentForm />} />
          <Route path="physical-audit/new" element={<PhysicalAuditForm />} />

          {/* Purchase Management */}
          <Route path="purchase-orders" element={<PurchaseOrders />} />
          <Route path="add-order" element={<AddOrder />} />

          {/* Vendor Management */}
          <Route path="vendors" element={<Vendors />} />
          <Route path="suppliers" element={<Suppliers />} />

          {/* Customer and Order Management */}
          <Route path="customers" element={<Customers />} />
          <Route path="orders" element={<Orders />} />

          {/* Inventory Maintenance */}
          <Route
            path="inventory-maintenance"
            element={<InventoryMaintenance />}
          />
          <Route
            path="inventory-maintenance/cycle-count"
            element={<CycleCount />}
          />
          <Route
            path="inventory-maintenance/stock-count"
            element={<StockCount />}
          />

          {/* Warranty */}
          <Route path="warranty" element={<Warranty />} />

          {/* Inventory Audit */}
          <Route path="audit" element={<InventoryAudit />} />
          <Route path="audit/list" element={<AuditList />} />
          <Route path="audit/create" element={<CreateAudit />} />
          <Route
            path="audit/reconciliation"
            element={<AuditReconciliation />}
          />
          <Route path="audit/approval" element={<AuditApproval />} />
          <Route path="audit/reports" element={<AuditReports />} />
          <Route path="audit/settings" element={<AuditSettings />} />
          <Route path="audit/:id" element={<AuditDetails />} />

          {/* Reports */}
          <Route path="reports" element={<Reports />} />

          {/* Notifications */}
          <Route
            path="notifications"
            element={
              
             <Notifications />
            }
          />

          {/* User Management */}
          <Route path="users" element={<UsersPage />} />
        </Route>

        {/* Unknown Routes */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AnimatePresence>
  );
}
