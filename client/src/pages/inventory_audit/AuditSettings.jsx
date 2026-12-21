
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Settings,
  ArrowLeft,
  ShieldCheck,
  ClipboardList,
  Bell,
  Save,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Lock,
  SlidersHorizontal,
  Warehouse,
} from "lucide-react";

const defaultSettings = {
  // General audit settings
  auditPrefix: "AUD",
  defaultAuditType: "Cycle Count",
  autoGenerateId: true,
  allowDuplicateAudit: false,

  // Counting settings
  blindCounting: false,
  requireProductRemarks: true,
  requirePhotoEvidence: false,
  allowZeroStockCount: true,
  requireAllProductsCounted: true,

  // Variance settings
  varianceThreshold: "5",
  highVarianceThreshold: "20",
  requireApprovalForAllAdjustments: true,
  blockNegativeStock: true,

  // Approval settings
  approvalRequired: true,
  approvalLevel: "Manager",
  allowSelfApproval: false,
  requireRejectionReason: true,

  // Notification settings
  notifyOnAuditCreated: true,
  notifyOnAuditCompleted: true,
  notifyOnDiscrepancy: true,
  notifyOnApproval: true,
};

const SectionHeading = ({ icon: Icon, title, description }) => (
  <div className="mb-5 flex items-start gap-3">
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#8f3908]">
      <Icon size={20} />
    </div>
    <div>
      <h2 className="font-bold text-slate-800">{title}</h2>
      <p className="mt-1 text-xs text-slate-500">{description}</p>
    </div>
  </div>
);

const SettingToggle = ({ title, description, checked, onChange }) => (
  <div className="flex items-center justify-between gap-4 border-b border-slate-100 py-4 last:border-0">
    <div className="min-w-0">
      <p className="text-sm font-semibold text-slate-700">{title}</p>
      <p className="mt-1 text-xs leading-5 text-slate-500">
        {description}
      </p>
    </div>

    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition ${
        checked ? "bg-[#8f3908]" : "bg-slate-300"
      }`}
    >
      <span
        className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition ${
          checked ? "left-6" : "left-1"
        }`}
      />
    </button>
  </div>
);

const AuditSettings = () => {
  const navigate = useNavigate();

  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem("auditSettings");
      return saved
        ? { ...defaultSettings, ...JSON.parse(saved) }
        : defaultSettings;
    } catch {
      return defaultSettings;
    }
  });

  const [savedMessage, setSavedMessage] = useState(false);

  const updateSetting = (key, value) => {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));
    setSavedMessage(false);
  };

  const saveSettings = () => {
    const normalThreshold = Number(settings.varianceThreshold);
    const highThreshold = Number(settings.highVarianceThreshold);

    if (
      !Number.isFinite(normalThreshold) ||
      !Number.isFinite(highThreshold) ||
      normalThreshold < 0 ||
      highThreshold < normalThreshold
    ) {
      alert(
        "Please enter valid variance thresholds. High variance must be greater than or equal to the normal threshold."
      );
      return;
    }

    try {
      localStorage.setItem("auditSettings", JSON.stringify(settings));
      setSavedMessage(true);
    } catch (error) {
      console.error("Unable to save audit settings:", error);
      alert("Unable to save settings.");
    }
  };

  const resetSettings = () => {
    const confirmed = window.confirm(
      "Are you sure you want to restore the default audit settings?"
    );

    if (!confirmed) return;

    setSettings(defaultSettings);
    localStorage.removeItem("auditSettings");
    setSavedMessage(false);
  };

  const inputClass =
    "mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-[#8f3908] focus:ring-2 focus:ring-blue-100";

  return (
    <div className="w-full min-w-0 space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <button
            type="button"
            onClick={() => navigate("/audit")}
            className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-[#8f3908]"
          >
            <ArrowLeft size={16} />
            Back to Audit Dashboard
          </button>

          <div className="flex items-center gap-2">
            <Settings size={23} className="text-[#8f3908]" />
            <h1 className="text-xl font-bold text-slate-800">
              Audit Settings
            </h1>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Configure inventory audit rules, approval policies and notifications.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={resetSettings}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw size={16} />
            Reset Defaults
          </button>

          <button
            type="button"
            onClick={saveSettings}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#8f3908] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#174b85]"
          >
            <Save size={16} />
            Save Settings
          </button>
        </div>
      </div>

      {savedMessage && (
        <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
          <CheckCircle2 size={18} />
          Audit settings saved successfully.
        </div>
      )}

      {/* General Settings */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <SectionHeading
          icon={SlidersHorizontal}
          title="General Configuration"
          description="Manage audit identification and default audit behaviour."
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="text-sm font-semibold text-slate-700">
              Audit ID Prefix
            </label>
            <input
              value={settings.auditPrefix}
              onChange={(e) =>
                updateSetting("auditPrefix", e.target.value.toUpperCase())
              }
              maxLength={8}
              className={inputClass}
              placeholder="AUD"
            />
            <p className="mt-1 text-xs text-slate-400">
              Example: AUD-00001
            </p>
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-700">
              Default Audit Type
            </label>
            <select
              value={settings.defaultAuditType}
              onChange={(e) =>
                updateSetting("defaultAuditType", e.target.value)
              }
              className={inputClass}
            >
              <option>Full Audit</option>
              <option>Cycle Count</option>
              <option>Spot Audit</option>
            </select>
          </div>
        </div>

        <div className="mt-3">
          <SettingToggle
            title="Auto-generate Audit ID"
            description="Automatically generate a unique audit reference when a new audit is created."
            checked={settings.autoGenerateId}
            onChange={(value) => updateSetting("autoGenerateId", value)}
          />

          <SettingToggle
            title="Allow Duplicate Audits"
            description="Allow multiple audits to be created for the same warehouse and date."
            checked={settings.allowDuplicateAudit}
            onChange={(value) => updateSetting("allowDuplicateAudit", value)}
          />
        </div>
      </section>

      {/* Counting Settings */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <SectionHeading
          icon={ClipboardList}
          title="Physical Counting Rules"
          description="Define how employees record and verify physical stock."
        />

        <SettingToggle
          title="Blind Counting"
          description="Hide system stock quantities from auditors during physical counting."
          checked={settings.blindCounting}
          onChange={(value) => updateSetting("blindCounting", value)}
        />

        <SettingToggle
          title="Require Product Remarks"
          description="Ask auditors to provide remarks for products with stock discrepancies."
          checked={settings.requireProductRemarks}
          onChange={(value) => updateSetting("requireProductRemarks", value)}
        />

        <SettingToggle
          title="Require Photo Evidence"
          description="Require supporting photos when recording a stock discrepancy."
          checked={settings.requirePhotoEvidence}
          onChange={(value) => updateSetting("requirePhotoEvidence", value)}
        />

        <SettingToggle
          title="Allow Zero Stock Count"
          description="Allow auditors to enter zero as the physical quantity."
          checked={settings.allowZeroStockCount}
          onChange={(value) => updateSetting("allowZeroStockCount", value)}
        />

        <SettingToggle
          title="Require All Products to Be Counted"
          description="Prevent reconciliation submission until all assigned products are counted."
          checked={settings.requireAllProductsCounted}
          onChange={(value) => updateSetting("requireAllProductsCounted", value)}
        />
      </section>

      {/* Variance Settings */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <SectionHeading
          icon={AlertTriangle}
          title="Variance & Stock Control"
          description="Set discrepancy thresholds and stock adjustment safeguards."
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="text-sm font-semibold text-slate-700">
              Normal Variance Threshold (%)
            </label>
            <input
              type="number"
              min="0"
              value={settings.varianceThreshold}
              onChange={(e) =>
                updateSetting("varianceThreshold", e.target.value)
              }
              className={inputClass}
            />
            <p className="mt-1 text-xs text-slate-400">
              Variance above this percentage can be flagged for review.
            </p>
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-700">
              High Variance Threshold (%)
            </label>
            <input
              type="number"
              min="0"
              value={settings.highVarianceThreshold}
              onChange={(e) =>
                updateSetting("highVarianceThreshold", e.target.value)
              }
              className={inputClass}
            />
            <p className="mt-1 text-xs text-slate-400">
              Higher discrepancies should receive additional attention.
            </p>
          </div>
        </div>

        <div className="mt-3">
          <SettingToggle
            title="Require Approval for All Stock Adjustments"
            description="Every stock adjustment generated from an audit must be approved."
            checked={settings.requireApprovalForAllAdjustments}
            onChange={(value) =>
              updateSetting("requireApprovalForAllAdjustments", value)
            }
          />

          <SettingToggle
            title="Block Negative Stock"
            description="Prevent approved adjustments from making available stock negative."
            checked={settings.blockNegativeStock}
            onChange={(value) => updateSetting("blockNegativeStock", value)}
          />
        </div>
      </section>

      {/* Approval Settings */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <SectionHeading
          icon={ShieldCheck}
          title="Approval Workflow"
          description="Configure who can approve audit discrepancies and stock adjustments."
        />

        <SettingToggle
          title="Enable Approval Workflow"
          description="Require an authorized reviewer before audit-based stock adjustments."
          checked={settings.approvalRequired}
          onChange={(value) => updateSetting("approvalRequired", value)}
        />

        <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 md:grid-cols-2">
          <div>
            <label className="text-sm font-semibold text-slate-700">
              Approval Authority
            </label>
            <select
              value={settings.approvalLevel}
              onChange={(e) =>
                updateSetting("approvalLevel", e.target.value)
              }
              disabled={!settings.approvalRequired}
              className={`${inputClass} disabled:cursor-not-allowed disabled:bg-slate-100`}
            >
              <option value="Supervisor">Supervisor</option>
              <option value="Manager">Manager</option>
              <option value="Admin">Administrator</option>
            </select>
          </div>
        </div>

        <div className="mt-3">
          <SettingToggle
            title="Allow Self Approval"
            description="Allow the employee who conducted an audit to approve their own audit."
            checked={settings.allowSelfApproval}
            onChange={(value) => updateSetting("allowSelfApproval", value)}
          />

          <SettingToggle
            title="Require Rejection Reason"
            description="A reviewer must provide a reason when rejecting an audit."
            checked={settings.requireRejectionReason}
            onChange={(value) =>
              updateSetting("requireRejectionReason", value)
            }
          />
        </div>

        <div className="mt-4 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
          <Lock size={19} className="mt-0.5 shrink-0 text-amber-600" />
          <div>
            <p className="text-sm font-bold text-slate-800">
              Stock Adjustment Protection
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-600">
              Physical counting and reconciliation must never directly modify
              inventory. Only an authorized approval process may create a
              stock adjustment transaction.
            </p>
          </div>
        </div>
      </section>

      {/* Notification Settings */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <SectionHeading
          icon={Bell}
          title="Notifications"
          description="Choose which audit events should trigger notifications."
        />

        <SettingToggle
          title="Audit Created"
          description="Notify the assigned auditor when a new audit is created."
          checked={settings.notifyOnAuditCreated}
          onChange={(value) => updateSetting("notifyOnAuditCreated", value)}
        />

        <SettingToggle
          title="Audit Completed"
          description="Notify relevant users when physical counting is completed."
          checked={settings.notifyOnAuditCompleted}
          onChange={(value) => updateSetting("notifyOnAuditCompleted", value)}
        />

        <SettingToggle
          title="Stock Discrepancy Detected"
          description="Notify managers when a shortage or excess is identified."
          checked={settings.notifyOnDiscrepancy}
          onChange={(value) => updateSetting("notifyOnDiscrepancy", value)}
        />

        <SettingToggle
          title="Approval Decision"
          description="Notify the auditor when an audit is approved or rejected."
          checked={settings.notifyOnApproval}
          onChange={(value) => updateSetting("notifyOnApproval", value)}
        />
      </section>

      {/* Footer */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Warehouse size={16} />
          Inventory Audit Configuration
        </div>

        <button
          type="button"
          onClick={saveSettings}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#8f3908] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#174b85]"
        >
          <Save size={16} />
          Save Changes
        </button>
      </div>
    </div>
  );
};

export default AuditSettings;
