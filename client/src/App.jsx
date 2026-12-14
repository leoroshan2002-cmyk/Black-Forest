
import { Routes, Route, Navigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from './context/AuthContext';
import Notifications from "./pages/Notifications/Notifications";
import Products from './pages/product_management/Products';
import Stock from './pages/stock_management/Stock';
import PurchaseOrders from './pages/purchase_management/PurchaseOrders';
import AddOrder from './pages/purchase_management/AddOrder';
import Vendors from './pages/vendor_management/Vendors';
import Suppliers from './pages/vendor_management/Suppliers';
import Customers from './pages/customer_management/Customers';
import Orders from './pages/order_management/Orders';
import ProductHistory from './pages/product_management/ProductHistory';
import InventoryMaintenance from "./pages/inventory_management/InventoryMaintenance.jsx";
import InventoryAudit from "./pages/inventory_management/InventoryAudit";

import StockInForm from './pages/product_management/StockInForm';
import StockOutForm from './pages/product_management/StockOutForm';
import StockTransferForm from './pages/product_management/StockTransferForm';
import CustomerReturnForm from './pages/product_management/CustomerReturnForm';
import SupplierReturnForm from './pages/product_management/SupplierReturnForm';
import ManualAdjustmentForm from './pages/product_management/ManualAdjustmentForm';
import PhysicalAuditForm from './pages/product_management/PhysicalAuditForm';
import Warranty from './pages/product_management/Warranty';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Dashboard from './pages/Dashboard';
import Reports from './pages/reports/Reports';
import UsersPage from './pages/user_management/Users';
import Layout from './components/common/Layout';
import { FileQuestion } from 'lucide-react';

const Placeholder = ({ title, description, icon: Icon }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5 }}
    className="h-full flex flex-col items-center justify-center min-h-[60vh]"
  >
    <motion.div
      animate={{ y: [0, -10, 0], rotate: [0, 5, -5, 0] }}
      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      className="w-28 h-28 rounded-3xl bg-gradient-to-br from-[#0a57c4]/10 to-[#1e5fa5]/20 flex items-center justify-center mb-6 border border-[#1e5fa5]/20 shadow-lg"
    >
      <Icon size={52} className="text-[#1e5fa5]" />
    </motion.div>

    <h2 className="text-3xl font-extrabold text-slate-800 mb-3 tracking-tight">
      {title}
    </h2>

    <p className="text-slate-500 text-lg max-w-md text-center font-medium">
      {description}
    </p>

    <div className="mt-8 flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200">
      <span className="text-2xl">🚧</span>
      <p className="text-sm font-semibold text-amber-700">
        Coming Soon — Design will be updated later
      </p>
    </div>
  </motion.div>
);

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#1e5fa5] border-t-transparent" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  return children;
};

export default function App() {
  return (
    <AnimatePresence mode="wait">
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />

          <Route path="dashboard" element={<Dashboard />} />

          <Route path="products" element={<Products />} />
          <Route path="stock" element={<Stock />} />

          <Route path="product-history" element={<ProductHistory />} />
          <Route path="product-history/:id" element={<ProductHistory />} />

          <Route path="stock-in/new" element={<StockInForm />} />
          <Route path="stock-out/new" element={<StockOutForm />} />
          <Route path="stock-transfer/new" element={<StockTransferForm />} />

          <Route path="customer-return/new" element={<CustomerReturnForm />} />
          <Route path="supplier-return/new" element={<SupplierReturnForm />} />
          <Route path="manual-adjustment/new" element={<ManualAdjustmentForm />} />
          <Route path="physical-audit/new" element={<PhysicalAuditForm />} />

          <Route path="purchase-orders" element={<PurchaseOrders />} />
          <Route path="add-order" element={<AddOrder />} />
          <Route
  path="inventory-maintenance"
  element={<InventoryMaintenance />}
/>
          <Route path="vendors" element={<Vendors />} />

          {/* Inventory Maintenance main page */}
          <Route
            path="inventory-maintenance"
            element={<InventoryMaintenance />}
          />

          <Route
            path="inventory-maintenance/cycle-count"
            element={<Navigate to="/inventory-maintenance?tab=cycle-count" replace />}
          />

          <Route
            path="inventory-maintenance/stock-count"
            element={<Navigate to="/inventory-maintenance?tab=stock-count" replace />}
          />

          <Route path="warranty" element={<Warranty />} />

          <Route path="audit" element={<InventoryAudit />} />

          <Route path="reports" element={<Reports />} />

          <Route
            path="notifications"
            element={
              
             <Notifications />
            }
          />

          <Route path="users" element={<UsersPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AnimatePresence>
  );
}
