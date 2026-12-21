import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search, ChevronDown, Eye, Calendar,
  Package, TrendingUp, TrendingDown, ArrowUpDown,
  FileSpreadsheet, FileDown, RotateCcw,
  ChevronLeft, ChevronRight, Plus, ArrowRight
} from 'lucide-react';
import ProductMovementDetail from '../../components/product_management/ProductMovementDetail';
import { API_URL } from "../../api/config";
const ACCENT = "#8f3908";
const ACCENT_2 = "#54200b";
const ITEMS_PER_PAGE = 10;

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.05 } }
};
const itemVariants = {
  hidden: { y: 15, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { duration: 0.4, ease: 'easeOut' } }
};

const StatCard = ({ icon: Icon, label, value, tint, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.3, ease: "easeOut" }}
    className="bg-white rounded-lg border border-slate-200/80 p-4 shadow-sm flex items-center gap-3"
  >
    <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${tint}`}>
      <Icon size={18} strokeWidth={2} />
    </div>
    <div className="min-w-0">
      <p className="text-xs font-semibold text-slate-500 tracking-wide truncate">{label}</p>
      <p className="mt-0.5 text-xl font-extrabold text-slate-900 tracking-tight leading-none">{value}</p>
    </div>
  </motion.div>
);

const Dropdown = ({ label, onChange, options }) => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleMouseMove = (e) => {
      if (!e.target.closest('.dropdown-container')) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleMouseMove);
    return () => document.removeEventListener('mousedown', handleMouseMove);
  }, [open]);

  return (
    <div className="relative dropdown-container z-20">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-white text-slate-600 text-sm font-medium border border-slate-200 hover:border-slate-300 transition-colors"
      >
        <span className="truncate">{label}</span>
        <ChevronDown size={14} className={`text-slate-400 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1.5 w-full bg-white rounded-lg shadow-lg border border-slate-200 py-1 z-30 max-h-56 overflow-auto">
          {options.map((opt) => (
            <button
              key={opt}
              onClick={() => { onChange(opt); setOpen(false); }}
              className="w-full text-left px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-[#54200b]/10 hover:text-[#8f3908] transition-colors"
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const Field = ({ label, children }) => (
  <div>
    <label className="block text-xs font-semibold text-slate-600 mb-1">{label}</label>
    {children}
  </div>
);

const inputCls = "w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-sm font-medium text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#8f3908]/30 focus:border-[#8f3908]/30 transition-all";

const movementTypeBadge = (type) => {
  const styles = {
    'Stock In': 'bg-emerald-100 text-emerald-700 border border-emerald-200',
    'Stock Out': 'bg-red-100 text-red-600 border border-red-200',
    'Transfer': 'bg-purple-100 text-purple-700 border border-purple-200',
    'Adjustment': 'bg-orange-100 text-orange-600 border border-orange-200',
    'Physical Audit': 'bg-amber-100 text-amber-700 border border-amber-200',
    'Return In': 'bg-blue-100 text-blue-700 border border-blue-200',
    'Supplier Return': 'bg-cyan-100 text-cyan-700 border border-cyan-200',
  };
  return styles[type] || 'bg-slate-100 text-slate-600 border border-slate-200';
};



const tabs = [
  { id: 'all', label: 'All Movements' },
  { id: 'Stock In', label: 'Stock In' },
  { id: 'Stock Out', label: 'Stock Out' },
  { id: 'Transfer', label: 'Stock Transfer' },
  { id: 'Returns', label: 'Returns' },
  { id: 'Adjustments', label: 'Adjustments' },
];

const subTabs = {
  Returns: [
    { id: 'all', label: 'All Returns' },
    { id: 'Return In', label: 'Customer Returns' },
    { id: 'Supplier Return', label: 'Supplier Returns' },
  ],
  Adjustments: [
    { id: 'all', label: 'All Adjustments' },
    { id: 'Adjustment', label: 'Manual Adjustment' },
    { id: 'Physical Audit', label: 'Physical Audit' },
  ],
};

const addRoutes = {
  'all': null,
  'Stock In': '/stock-in/new',
  'Stock Out': '/stock-out/new',
  'Transfer': '/stock-transfer/new',
  'Return In': '/customer-return/new',
  'Supplier Return': '/supplier-return/new',
  'Adjustment': '/inventory-maintenance?tab=adjustments',
  'Physical Audit': '/physical-audit/new',
};

const addLabels = {
  'all': null,
  'Stock In': 'Add Stock In',
  'Stock Out': 'Add Stock Out',
  'Transfer': 'Add Transfer',
  'Return In': 'Add Customer Return',
  'Supplier Return': 'Add Supplier Return',
  'Adjustment': 'Add Manual Adjustment',
  'Physical Audit': 'Add Physical Audit',
};

const movementTypeFilter = {
  Returns: ['Return In', 'Supplier Return'],
  Adjustments: ['Adjustment', 'Physical Audit'],
};

export default function ProductHistory() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [movementData, setMovementData] = useState([]);
const [apiError, setApiError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [product, setProduct] = useState('');
  const [sku, setSku] = useState('');
  const [movementType, setMovementType] = useState('All Types');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [view, setView] = useState('list');
  const [selectedMovement, setSelectedMovement] = useState(null);

  const tabParam = searchParams.get('tab') || 'all';
  const tabMap = {
    'all': 'all',
    'stock-in': 'Stock In',
    'stock-out': 'Stock Out',
    'transfer': 'Transfer',
    'returns': 'Returns',
    'adjustments': 'Adjustments',
  };
  const activeTab = tabMap[tabParam] || 'all';
  const [activeSubTab, setActiveSubTab] = useState('all');

useEffect(() => {
  const fetchMovementHistory = async () => {
    try {
      setLoading(true);
      setApiError("");

      const token = localStorage.getItem("token");
      let allHistory = [];
      let page = 1;
      let totalPages = 1;

      do {
        const response = await fetch(
          `${API_URL}/stock-history?page=${page}&limit=100`,
          {
            headers: {
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch movement history");
        }

        allHistory = [...allHistory, ...(data.history || [])];
        totalPages = data.pages || 1;
        page++;
      } while (page <= totalPages);

      const formattedHistory = allHistory.map((item) => {
        const transactionLabels = {
          Purchase: "Stock In",
          Sale: "Stock Out",
          Transfer: "Transfer",
          Adjustment: "Adjustment",
          Return: "Return In",
          Damage: "Damage",
          Lost: "Lost",
        };

        return {
          id: item._id,
          createdAt: item.createdAt,
          date: new Date(item.createdAt).toLocaleString("en-IN"),
          productName: item.product?.name || "Unknown Product",
          sku: item.product?.sku || "-",
          movementType:
            transactionLabels[item.transactionType] || item.transactionType,
          referenceId: item.reference || "-",
          quantity: item.quantityChange,
          balanceStock: item.newStock,
          user: item.performedBy?.name || "System",
          warehouse: item.warehouse?.name || "-",
          location: item.warehouse?.location || "-",
          previousStock: item.previousStock,
          newStock: item.newStock,
          unitCost: item.unitPrice || 0,
          totalAmount: item.totalValue || 0,
          tax: 0,
          status: "Completed",
          returns: item.notes || "-",
          notes: item.notes || "",
          documentType: item.referenceModel || "-",
          category: item.product?.category || "-",
          unit: item.product?.unit || "-",
          batchNumber: item.batchNumber || "-",
          expiryDate: item.expiryDate || null,
        };
      });

      setMovementData(formattedHistory);
    } catch (error) {
      console.error("Movement history error:", error);
      setApiError(error.message);
    } finally {
      setLoading(false);
    }
  };

  fetchMovementHistory();
}, []);

  if (loading) return (
    <div className="flex items-center justify-center h-full py-32">
      <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#8f3908] border-t-transparent" />
    </div>
  );

  const filteredByType = (() => {
    if (activeTab === 'all') return movementData;
    if (activeSubTab !== 'all') return movementData.filter(m => m.movementType === activeSubTab);
    if (movementTypeFilter[activeTab]) return movementData.filter(m => movementTypeFilter[activeTab].includes(m.movementType));
    return movementData.filter(m => m.movementType === activeTab);
  })();

  const filtered = filteredByType.filter(m => {
    const movementDate = new Date(m.createdAt);

if (dateFrom && movementDate < new Date(`${dateFrom}T00:00:00`)) {
  return false;
}

if (dateTo && movementDate > new Date(`${dateTo}T23:59:59.999`)) {
  return false;
}
    if (product && !m.productName.toLowerCase().includes(product.toLowerCase())) return false;
    if (sku && !m.sku.toLowerCase().includes(sku.toLowerCase())) return false;
    if (referenceNumber && !m.referenceId.toLowerCase().includes(referenceNumber.toLowerCase())) return false;
    return true;
  });

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const startIdx = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentData = filtered.slice(startIdx, startIdx + ITEMS_PER_PAGE);

  const resetFilters = () => {
    setDateFrom('');
    setDateTo('');
    setProduct('');
    setSku('');
    setMovementType('All Types');
    setReferenceNumber('');
    setCurrentPage(1);
  };

  const getTabStats = (tab, subTab) => {
    let data;
    if (tab === 'all') {
      data = movementData;
    } else if (subTab !== 'all') {
      data = movementData.filter(m => m.movementType === subTab);
    } else if (movementTypeFilter[tab]) {
      data = movementData.filter(m => movementTypeFilter[tab].includes(m.movementType));
    } else {
      data = movementData.filter(m => m.movementType === tab);
    }
    const totalIn = data.filter(m => m.movementType === 'Stock In').reduce((s, m) => s + m.quantity, 0);
    const totalOut = data.filter(m => m.movementType === 'Stock Out').reduce((s, m) => s + Math.abs(m.quantity), 0);
    const totalTransfer = data.filter(m => m.movementType === 'Transfer').reduce((s, m) => s + m.quantity, 0);
    const totalReturn = data.filter(m => ['Return In', 'Supplier Return'].includes(m.movementType)).reduce((s, m) => s + Math.abs(m.quantity), 0);
    const totalAdjust = data.filter(m => ['Adjustment', 'Physical Audit'].includes(m.movementType)).reduce((s, m) => s + Math.abs(m.quantity), 0);
    return { totalIn, totalOut, totalTransfer, totalReturn, totalAdjust, total: data.length };
  };

  const stats = getTabStats(activeTab, activeSubTab);

  const handleTabChange = (tabId) => {
    const reverseTabMap = {
      'all': 'all',
      'Stock In': 'stock-in',
      'Stock Out': 'stock-out',
      'Transfer': 'transfer',
      'Returns': 'returns',
      'Adjustments': 'adjustments',
    };
    setSearchParams({ tab: reverseTabMap[tabId] || 'all' });
    setActiveSubTab('all');
    setCurrentPage(1);
  };

  const handleSubTabChange = (subTabId) => {
    setActiveSubTab(subTabId);
    setCurrentPage(1);
  };

  const handleView = (row) => {
    setSelectedMovement(row);
    setView('detail');
  };

  if (view === 'detail' && selectedMovement) {
    return (
      <ProductMovementDetail
        movement={selectedMovement}
        onBack={() => { setView('list'); setSelectedMovement(null); }}
      />
    );
  }

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="max-w-[1400px] mx-auto space-y-4">
      {/* Header */}
      <motion.div variants={itemVariants} className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-[20px] font-bold text-slate-900">Movement History</h1>
        {apiError && (
  <p className="text-sm text-red-600 mt-2">
    Failed to load movement history: {apiError}
  </p>
)}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              const headers = ["#", "Date & Time", "Product Name", "SKU/Code", "Movement Type", "Reference ID", "Quantity", "Tax (Rs)", "Balance Stock", "User"];
              const rows = filtered.map((row, i) => [
                i + 1, row.date, row.productName, row.sku, row.movementType, row.referenceId, row.quantity, row.tax || 0, row.balanceStock, row.user
              ]);
              const csv = [headers, ...rows].map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
              const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = "movement-history.csv";
              a.click();
              URL.revokeObjectURL(url);
            }}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors"
          >
            <FileSpreadsheet size={15} className="text-emerald-600" /> Export Excel
          </button>
          <button
            onClick={() => {
              const printWindow = window.open("", "_blank");
              const rows = filtered.map((row, i) => `
                <tr>
                  <td>${i + 1}</td><td>${row.date}</td><td>${row.productName}</td>
                  <td>${row.sku}</td><td>${row.movementType}</td><td>${row.referenceId}</td>
                  <td>${row.quantity}</td><td>₹${(row.tax || 0).toLocaleString()}</td><td>${row.balanceStock}</td><td>${row.user}</td>
                </tr>`).join("");
              printWindow.document.write(`<html><head><title>Movement History Report</title>
                <style>body{font-family:Arial,sans-serif;padding:20px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #ddd;padding:8px;text-align:left;font-size:12px}th{background:#8f3908;color:white}tr:nth-child(even){background:#f9f9f9}h1{color:#8f3908}</style></head>
                <body><h1>Movement History Report</h1><p>Date: ${new Date().toLocaleDateString()}</p>
                <table><thead><tr><th>#</th><th>Date & Time</th><th>Product Name</th><th>SKU/Code</th><th>Movement Type</th><th>Reference ID</th><th>Quantity</th><th>Tax (Rs)</th><th>Balance Stock</th><th>User</th></tr></thead>
                <tbody>${rows}</tbody></table></body></html>`);
              printWindow.document.close();
              printWindow.print();
            }}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors"
          >
            <FileDown size={15} className="text-red-500" /> Export PDF
          </button>
        </div>
      </motion.div>

      {/* Sub-Tabs */}
      {subTabs[activeTab] && (
        <motion.div variants={itemVariants} className="bg-white rounded-lg border border-slate-200/80 shadow-sm p-1">
          <div className="flex items-center gap-1">
            {subTabs[activeTab].map((sub) => (
              <button
                key={sub.id}
                onClick={() => handleSubTabChange(sub.id)}
                className={`flex-1 px-4 py-2 rounded-md text-[12px] font-semibold transition-all ${
                  activeSubTab === sub.id
                    ? 'bg-[#8f3908]/10 text-[#8f3908] border border-[#8f3908]/20'
                    : 'text-slate-500 hover:bg-slate-100 border border-transparent'
                }`}
              >
                {sub.label}
              </button>
            ))}
          </div>
        </motion.div>
      )}

      {/* Stat Cards */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {activeTab === 'all' ? (
          <>
            <StatCard icon={Package} label="Total Movements" value={stats.total} tint="bg-blue-50 text-blue-600" delay={0} />
            <StatCard icon={TrendingUp} label="Total Stock In" value={`${stats.totalIn} Units`} tint="bg-emerald-50 text-emerald-600" delay={0.05} />
            <StatCard icon={TrendingDown} label="Total Stock Out" value={`${stats.totalOut} Units`} tint="bg-red-50 text-red-600" delay={0.1} />
            <StatCard icon={ArrowUpDown} label="Total Transfers" value={`${stats.totalTransfer} Units`} tint="bg-purple-50 text-purple-600" delay={0.15} />
          </>
        ) : activeTab === 'Stock In' ? (
          <>
            <StatCard icon={Package} label="Total Stock In" value={`${stats.totalIn} Units`} tint="bg-emerald-50 text-emerald-600" delay={0} />
            <StatCard icon={TrendingUp} label="Total Entries" value={movementData.filter(m => m.movementType === 'Stock In').length} tint="bg-blue-50 text-blue-600" delay={0.05} />
            <StatCard icon={Package} label="Pending" value={movementData.filter(m => m.movementType === 'Stock In' && m.status === 'Pending').length} tint="bg-amber-50 text-amber-600" delay={0.1} />
            <StatCard icon={Package} label="Completed" value={movementData.filter(m => m.movementType === 'Stock In' && m.status === 'Completed').length} tint="bg-green-50 text-green-600" delay={0.15} />
          </>
        ) : activeTab === 'Stock Out' ? (
          <>
            <StatCard icon={TrendingDown} label="Total Stock Out" value={`${stats.totalOut} Units`} tint="bg-red-50 text-red-600" delay={0} />
            <StatCard icon={Package} label="Total Entries" value={movementData.filter(m => m.movementType === 'Stock Out').length} tint="bg-blue-50 text-blue-600" delay={0.05} />
            <StatCard icon={Package} label="Pending" value={movementData.filter(m => m.movementType === 'Stock Out' && m.status === 'Pending').length} tint="bg-amber-50 text-amber-600" delay={0.1} />
            <StatCard icon={Package} label="Completed" value={movementData.filter(m => m.movementType === 'Stock Out' && m.status === 'Completed').length} tint="bg-green-50 text-green-600" delay={0.15} />
          </>
        ) : activeTab === 'Returns' ? (
          <>
            <StatCard icon={Package} label="Total Returns" value={`${stats.totalReturn} Units`} tint="bg-blue-50 text-blue-600" delay={0} />
            <StatCard icon={TrendingUp} label="Customer Returns" value={movementData.filter(m => m.movementType === 'Return In').length} tint="bg-emerald-50 text-emerald-600" delay={0.05} />
            <StatCard icon={TrendingDown} label="Supplier Returns" value={movementData.filter(m => m.movementType === 'Supplier Return').length} tint="bg-cyan-50 text-cyan-600" delay={0.1} />
            <StatCard icon={Package} label="Pending" value={movementData.filter(m => ['Return In', 'Supplier Return'].includes(m.movementType) && m.status === 'Pending').length} tint="bg-amber-50 text-amber-600" delay={0.15} />
          </>
        ) : activeTab === 'Adjustments' ? (
          <>
            <StatCard icon={ArrowUpDown} label="Total Adjustments" value={`${stats.totalAdjust} Units`} tint="bg-orange-50 text-orange-600" delay={0} />
            <StatCard icon={Package} label="Manual Adjustments" value={movementData.filter(m => m.movementType === 'Adjustment').length} tint="bg-blue-50 text-blue-600" delay={0.05} />
            <StatCard icon={Package} label="Physical Audits" value={movementData.filter(m => m.movementType === 'Physical Audit').length} tint="bg-amber-50 text-amber-600" delay={0.1} />
            <StatCard icon={Package} label="Completed" value={movementData.filter(m => ['Adjustment', 'Physical Audit'].includes(m.movementType) && m.status === 'Completed').length} tint="bg-green-50 text-green-600" delay={0.15} />
          </>
        ) : (
          <>
            <StatCard icon={ArrowUpDown} label="Total Transfers" value={`${stats.totalTransfer} Units`} tint="bg-purple-50 text-purple-600" delay={0} />
            <StatCard icon={Package} label="Total Entries" value={movementData.filter(m => m.movementType === 'Transfer').length} tint="bg-blue-50 text-blue-600" delay={0.05} />
            <StatCard icon={Package} label="Pending" value={movementData.filter(m => m.movementType === 'Transfer' && m.status === 'Pending').length} tint="bg-amber-50 text-amber-600" delay={0.1} />
            <StatCard icon={Package} label="Completed" value={movementData.filter(m => m.movementType === 'Transfer' && m.status === 'Completed').length} tint="bg-green-50 text-green-600" delay={0.15} />
          </>
        )}
      </motion.div>

      {/* Filters */}
      <motion.div variants={itemVariants} className="bg-white rounded-lg border border-slate-200/80 shadow-sm p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3 mb-3">
          <Field label="Date From">
            <div className="relative">
              <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className={`${inputCls} pl-9`}
              />
            </div>
          </Field>
          <Field label="Date To">
            <div className="relative">
              <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className={`${inputCls} pl-9`}
              />
            </div>
          </Field>
          <Field label="Product">
            <input
              type="text"
              placeholder="Enter product name"
              value={product}
              onChange={(e) => setProduct(e.target.value)}
              className={inputCls}
            />
          </Field>
          <Field label="SKU / CODE">
            <input
              type="text"
              placeholder="Enter SKU/ code"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              className={inputCls}
            />
          </Field>
          <Field label="Movement Type">
            <Dropdown
              label={movementType}
              onChange={setMovementType}
              options={['All Types', 'Stock In', 'Stock Out', 'Transfer', 'Adjustment', 'Return In']}
            />
          </Field>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3 mb-3">
          <Field label="Reference Number">
            <input
              type="text"
              placeholder="e.g. TRF-90340"
              value={referenceNumber}
              onChange={(e) => setReferenceNumber(e.target.value)}
              className={inputCls}
            />
          </Field>
        </div>
        <div className="flex items-center gap-2 justify-end">
          <button
            onClick={resetFilters}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-100 text-slate-600 text-sm font-semibold hover:bg-slate-200/70 transition-colors"
          >
            <RotateCcw size={13} /> Reset
          </button>
          <button
            className="flex items-center gap-2 px-5 py-2 rounded-lg text-white text-sm font-semibold shadow-md hover:opacity-95 transition-all"
            style={{ background: `linear-gradient(135deg, ${ACCENT_2} 0%, ${ACCENT} 100%)` }}
          >
            <Search size={13} /> Search
          </button>
        </div>
      </motion.div>

      {/* Table */}
      <motion.div variants={itemVariants} className="bg-white rounded-lg border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">
            {activeSubTab !== 'all' && subTabs[activeTab]
              ? subTabs[activeTab].find(s => s.id === activeSubTab)?.label || 'Movements'
              : tabs.find(t => t.id === activeTab)?.label || 'Movements'} list
          </h3>
          {(() => {
            const route = activeSubTab !== 'all' ? addRoutes[activeSubTab] : addRoutes[activeTab];
            const label = activeSubTab !== 'all' ? addLabels[activeSubTab] : addLabels[activeTab];
            if (!route) return null;
            return (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate(route)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-white text-sm font-semibold shadow-md hover:opacity-95 transition-all"
                style={{ background: `linear-gradient(135deg, ${ACCENT_2} 0%, ${ACCENT} 100%)` }}
              >
                <Plus size={15} /> {label}
              </motion.button>
            );
          })()}
        </div>
        <div className="overflow-x-auto px-2 pb-2 pt-1">
          <table className="w-full min-w-[1200px]">
            <thead>
              <tr className="border-y border-slate-200/70 bg-slate-50/60">
                {["DATE & TIME", "PRODUCT NAME", "SKU/CODE", "MOVEMENT TYPE", "REFERENCE ID", "QUANTITY", "TAX (Rs)", "BALANCE STOCK", "USER", "ACTION"].map((h) => (
                  <th key={h} className="px-3 py-2.5 text-[9px] font-extrabold text-slate-600 uppercase tracking-wider text-left whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {currentData.map((row, idx) => (
                <tr
                  key={row.id}
                  className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/50 transition-colors"
                >
                  <td className="px-3 py-2.5 text-[12px] font-semibold text-slate-700 whitespace-nowrap">{row.date}</td>
                  <td className="px-3 py-2.5 text-[12px] font-semibold text-slate-800">{row.productName}</td>
                  <td className="px-3 py-2.5 text-[11px] font-bold text-slate-600 font-mono tracking-wide">{row.sku}</td>
                  <td className="px-3 py-2.5">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold ${movementTypeBadge(row.movementType)}`}>
                      {row.movementType}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-[11px] font-bold text-slate-700 font-mono">{row.referenceId}</td>
                  <td className={`px-3 py-2.5 text-[12px] font-extrabold ${row.quantity < 0 ? 'text-red-500' : 'text-emerald-600'}`}>
                    {row.quantity > 0 ? '+' : ''}{row.quantity}
                  </td>
                  <td className="px-3 py-2.5 text-[12px] font-semibold text-slate-700">
                    ₹{row.tax ? row.tax.toLocaleString() : '0'}
                  </td>
                  <td className="px-3 py-2.5 text-[12px] font-bold text-slate-800">{row.balanceStock}</td>
                  <td className="px-3 py-2.5 text-[12px] font-semibold text-slate-600">{row.user}</td>
                  <td className="px-3 py-2.5">
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleView(row)}
                      className="w-6 h-6 rounded bg-blue-50 text-blue-500 border border-blue-200 flex items-center justify-center hover:bg-blue-100 transition-all"
                      title="View"
                    >
                      <Eye size={12} />
                    </motion.button>
                  </td>
                </tr>
              ))}
              {currentData.length === 0 && (
                <tr>
                  <td colSpan={10} className="px-4 py-8 text-center text-sm text-slate-400 font-semibold">
                    No movement records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {/* Pagination */}
        <div className="px-4 pt-2 pb-4 flex items-center justify-between">
          <p className="text-xs text-slate-500 font-semibold">
            Showing {startIdx + 1}–{Math.min(startIdx + ITEMS_PER_PAGE, filtered.length)} of {filtered.length}
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="w-8 h-8 rounded bg-slate-100 text-slate-600 hover:bg-slate-200/80 border border-slate-200/60 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center"
            >
              <ChevronLeft size={13} />
            </button>
            {(() => {
              const pages = [];
              const maxVisible = 5;
              let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
              let end = Math.min(totalPages, start + maxVisible - 1);
              if (end - start + 1 < maxVisible) start = Math.max(1, end - maxVisible + 1);
              if (start > 1) {
                pages.push(
                  <button key={1} onClick={() => setCurrentPage(1)} className="w-8 h-8 rounded text-xs font-bold bg-slate-100 text-slate-600 hover:bg-slate-200/80 border border-slate-200/60 transition-all">1</button>
                );
                if (start > 2) pages.push(<span key="s-ellipsis" className="text-slate-400 font-bold px-1">...</span>);
              }
              for (let i = start; i <= end; i++) {
                pages.push(
                  <button
                    key={i}
                    onClick={() => setCurrentPage(i)}
                    className={`w-8 h-8 rounded text-xs font-bold transition-all ${currentPage === i ? "text-white shadow-md" : "bg-slate-100 text-slate-600 hover:bg-slate-200/80 border border-slate-200/60"}`}
                    style={currentPage === i ? { background: `linear-gradient(135deg, ${ACCENT_2} 0%, ${ACCENT} 100%)` } : undefined}
                  >
                    {i}
                  </button>
                );
              }
              if (end < totalPages) {
                if (end < totalPages - 1) pages.push(<span key="e-ellipsis" className="text-slate-400 font-bold px-1">...</span>);
                pages.push(
                  <button key={totalPages} onClick={() => setCurrentPage(totalPages)} className="w-8 h-8 rounded text-xs font-bold bg-slate-100 text-slate-600 hover:bg-slate-200/80 border border-slate-200/60 transition-all">{totalPages}</button>
                );
              }
              return pages;
            })()}
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="w-8 h-8 rounded bg-slate-100 text-slate-600 hover:bg-slate-200/80 border border-slate-200/60 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center"
            >
              <ChevronRight size={13} />
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
