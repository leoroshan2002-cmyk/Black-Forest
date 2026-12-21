import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Save, Package, Calendar, MapPin, ClipboardCheck } from 'lucide-react';

const ACCENT = "#8f3908";
const ACCENT_2 = "#54200b";

const Section = ({ title, icon: Icon, children }) => (
  <div className="bg-white rounded-xl border border-slate-200/80 shadow-[0_1px_4px_rgba(10,37,64,0.04)] p-5">
    <h3 className="text-[15px] font-extrabold text-slate-900 tracking-tight mb-4 flex items-center gap-2">
      <Icon size={16} className="text-[#8f3908]" /> {title}
    </h3>
    {children}
  </div>
);

const Field = ({ label, required, children }) => (
  <div>
    <label className="block text-[11px] font-bold text-slate-600 mb-1">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    {children}
  </div>
);

const inputCls = "w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-[12px] font-semibold text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#8f3908]/30 focus:border-[#8f3908]/30 transition-all";

export default function PhysicalAuditForm() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    productName: '',
    sku: '',
    systemQuantity: '',
    physicalQuantity: '',
    difference: '',
    unitCost: '',
    totalImpact: '',
    warehouse: '',
    auditType: '',
    reason: '',
    documentDate: '',
    notes: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const updated = { ...prev, [name]: value };
      if ((name === 'systemQuantity' || name === 'physicalQuantity') && updated.systemQuantity && updated.physicalQuantity) {
        const diff = parseInt(updated.physicalQuantity) - parseInt(updated.systemQuantity);
        updated.difference = diff.toString();
        const cost = parseFloat(updated.unitCost) || 0;
        updated.totalImpact = (diff * cost).toFixed(2);
      }
      if (name === 'unitCost' && updated.difference) {
        const cost = parseFloat(value) || 0;
        updated.totalImpact = (parseInt(updated.difference) * cost).toFixed(2);
      }
      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      alert('Physical Audit entry created successfully!');
      navigate('/product-history');
    }, 800);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="max-w-[1200px] mx-auto space-y-4"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => navigate('/product-history')}
            className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-colors">
            <ArrowLeft size={16} />
          </motion.button>
          <div>
            <h1 className="text-[18px] font-extrabold text-slate-900 tracking-tight">Add Physical Audit</h1>
            <p className="text-[11px] text-slate-500 font-semibold">Record physical stock audit entry</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => navigate('/product-history')}
            className="px-4 py-2 rounded-lg bg-white border border-slate-200 text-slate-700 text-[12px] font-semibold hover:bg-slate-50 transition-colors">Cancel</motion.button>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleSubmit} disabled={loading}
            className="flex items-center gap-2 px-5 py-2 rounded-lg text-white text-[12px] font-semibold shadow-md hover:opacity-95 transition-all disabled:opacity-50"
            style={{ background: `linear-gradient(135deg, ${ACCENT_2} 0%, ${ACCENT} 100%)` }}>
            <Save size={14} />{loading ? 'Saving...' : 'Save Audit'}
          </motion.button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Section title="Product Information" icon={Package}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Product Name" required>
              <input type="text" name="productName" value={form.productName} onChange={handleChange} placeholder="Enter product name" className={inputCls} required />
            </Field>
            <Field label="SKU / Code" required>
              <input type="text" name="sku" value={form.sku} onChange={handleChange} placeholder="Enter SKU code" className={inputCls} required />
            </Field>
            <Field label="Warehouse" required>
              <select name="warehouse" value={form.warehouse} onChange={handleChange} className={inputCls} required>
                <option value="">Select warehouse</option>
                <option value="Main Warehouse">Main Warehouse</option>
                <option value="Chennai-WH">Chennai-WH</option>
                <option value="Mumbai-WH">Mumbai-WH</option>
                <option value="Pune-WH">Pune-WH</option>
              </select>
            </Field>
          </div>
        </Section>

        <Section title="Audit Details" icon={ClipboardCheck}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Audit Type" required>
              <select name="auditType" value={form.auditType} onChange={handleChange} className={inputCls} required>
                <option value="">Select type</option>
                <option value="Full Audit">Full Audit</option>
                <option value="Cycle Count">Cycle Count</option>
                <option value="Spot Check">Spot Check</option>
                <option value="Random Sampling">Random Sampling</option>
              </select>
            </Field>
            <Field label="System Quantity (Book)" required>
              <input type="number" name="systemQuantity" value={form.systemQuantity} onChange={handleChange} placeholder="0" min="0" className={inputCls} required />
            </Field>
            <Field label="Physical Quantity (Actual)" required>
              <input type="number" name="physicalQuantity" value={form.physicalQuantity} onChange={handleChange} placeholder="0" min="0" className={inputCls} required />
            </Field>
            <Field label="Difference">
              <input type="text" name="difference" value={form.difference} readOnly
                className={`${inputCls} bg-slate-50 ${parseInt(form.difference) > 0 ? 'text-emerald-600' : parseInt(form.difference) < 0 ? 'text-red-500' : ''}`} />
            </Field>
            <Field label="Unit Cost (₹)">
              <input type="number" name="unitCost" value={form.unitCost} onChange={handleChange} placeholder="0.00" min="0" step="0.01" className={inputCls} />
            </Field>
            <Field label="Total Impact (₹)">
              <input type="text" name="totalImpact" value={form.totalImpact} readOnly className={`${inputCls} bg-slate-50`} />
            </Field>
            <Field label="Reason for Discrepancy">
              <input type="text" name="reason" value={form.reason} onChange={handleChange} placeholder="e.g. Theft, Damage, Count error" className={inputCls} />
            </Field>
            <Field label="Audit Date" required>
              <div className="relative">
                <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="date" name="documentDate" value={form.documentDate} onChange={handleChange} className={`${inputCls} pl-9`} required />
              </div>
            </Field>
          </div>
        </Section>

        <Section title="Additional Notes" icon={MapPin}>
          <textarea name="notes" value={form.notes} onChange={handleChange} rows={3}
            placeholder="Enter any additional notes or remarks..." className={`${inputCls} resize-none`} />
        </Section>
      </form>
    </motion.div>
  );
}
