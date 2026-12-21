import { useState } from "react";
import { motion } from "framer-motion";
import { Save, ArrowLeft } from "lucide-react";
import { SingleImageUpload, GalleryImageUpload } from "../common/ImageUploader";
import { productAPI } from "../../api";

const ACCENT = "#8f3908";
const ACCENT_2 = "#54200b";

const inputCls =
  "w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-sm font-medium text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#8f3908]/30 focus:border-[#8f3908]/30 focus:bg-white transition-all";
const selectCls = `${inputCls} appearance-none pr-8 cursor-pointer`;

const Field = ({ label, required, children }) => (
  <div>
    <label className="block text-xs font-semibold text-slate-600 mb-1">
      {label}
      {required && <span className="text-red-500 ml-0.5">*</span>}
    </label>
    {children}
  </div>
);

const initialForm = {
  // Basic Information
  productName: "",
  productId: "",
  barcode: "",
  description: "",
  category: "",
  subCategory: "",
  brand: "",
  unit: "",
  sellInPack: "",

  // Product Details
  hsnSacCode: "",
  tagForProduct: "",
  perishableProduct: "No",
  weightInGm: "",
  sizeInCm: "",
  dateOfManufacture: "",
  mfgLicenseNumber: "",

  // Pricing & Tax
  purchasePrice: "",
  sellingPrice: "",
  mrp: "",
  taxRate: "",
  discount: "",

  // Inventory Settings
  trackInventory: true,
  trackBatch: false,
  trackExpiry: false,
  reorderLevel: "",

  // Supplier Information
  supplierId: "",
  supplierProductCode: "",

  // Additional Product Details
  manufacturer: "",
  modelName: "",
  color: "",
  material: "",
  speciality: "",
  tasteFragrance: "",

  // Product Images
  productImage: null,
  galleryImages: [],

  // Product Status
  productStatus: "Active",
  publishOnStore: "Yes",
  allowPurchase: "Yes",
  allowSales: "Yes",
};
const categorySubCategories = {
  Bakery: ["Bread", "Cake", "Cookies", "Pastries", "Buns"],
  Beverages: ["Juice", "Soft Drinks", "Water", "Tea", "Coffee"],
  Snacks: ["Chips", "Biscuits", "Chocolates", "Sweets"],
  "Raw Materials": ["Flour", "Sugar", "Milk", "Butter", "Oil"],
  "Packaged Products": ["Ready to Eat", "Instant Food", "Packaged Snacks"],
  Others: ["General", "Miscellaneous"],
};
export default function AddProductForm({ onBack, onProductAdded }) {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
const [showExitConfirm, setShowExitConfirm] = useState(false);

const hasUnsavedChanges =
  JSON.stringify(form) !== JSON.stringify(initialForm);

const handleCancel = () => {
  if (loading) return;

  if (hasUnsavedChanges) {
    setShowExitConfirm(true);
  } else {
    onBack();
  }
};
  const handleChange = (field) => (e) => {
  const value = e.target.value;

  setForm((prev) => ({
    ...prev,
    [field]: value,
    ...(field === "category" ? { subCategory: "" } : {}),
  }));
};

  const handleRadio = (field, value) => () =>
    setForm((prev) => ({ ...prev, [field]: value }));

 
const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);
  setError("");

  try {
    const payload = {
      // Basic Information
      name: form.productName.trim(),
      productId: form.productId,
      barcode: form.barcode,
      description: form.description,
      category: form.category,
      subCategory: form.subCategory,
      brand: form.brand,

      // Pricing & Tax
      unit: form.unit,
      purchasePrice: Number(form.purchasePrice) || 0,
      sellingPrice: Number(form.sellingPrice) || 0,
      mrp: form.mrp ? Number(form.mrp) : undefined,
      hsnSacCode: form.hsnSacCode,
      taxRate: Number(form.taxRate) || 0,
      discount: Number(form.discount) || 0,

      // Product Settings
      sellInPack: form.sellInPack,
      perishableProduct: form.perishableProduct,
      trackInventory: form.trackInventory,
      trackBatch: form.trackBatch,
      trackExpiry: form.trackExpiry,
      reorderLevel: Number(form.reorderLevel) || 0,

      // Additional Information
      manufacturer: form.manufacturer,
      weightInGm: form.weightInGm
        ? Number(form.weightInGm)
        : undefined,

      // Product Status
      status:
        form.productStatus === "Active"
          ? "active"
          : "inactive",

      publishOnStore: form.publishOnStore === "Yes",
      allowPurchase: form.allowPurchase === "Yes",
      allowSales: form.allowSales === "Yes",

      // Images
     // Images
imageUrl: form.productImage?.url || "",
imagePublicId: form.productImage?.publicId || "",
galleryImages: form.galleryImages || [],

      // Existing application compatibility
      stock: 0,
      price: Number(form.sellingPrice) || 0,
      cost: Number(form.purchasePrice) || 0,
      sku:
        form.productId ||
        form.barcode ||
        `PRD-${Date.now()}`,
      minStock: Number(form.reorderLevel) || 0,
    };

    const { data } = await productAPI.create(payload);

    if (onProductAdded) {
      onProductAdded(data.product);
    }

    onBack();

  } catch (err) {
    setError(
      err.response?.data?.message ||
        err.message ||
        "Could not create the product.",
    );
  } finally {
    setLoading(false);
  }
};


  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-slate-900">Add Product</h2>
      
<div className="flex items-center gap-3">
  <button
    type="button"
   onClick={handleCancel}
    disabled={loading}
    className="px-4 py-2 rounded-lg bg-white text-slate-600 text-sm font-semibold border border-slate-200 hover:bg-slate-50 hover:border-slate-300 transition-all disabled:opacity-50"
  >
    Cancel
  </button>

  <button
    type="submit"
    form="addProductForm"
    disabled={loading}
    className="flex items-center justify-center gap-2 px-5 py-2 rounded-lg bg-[#8f3908] text-white text-sm font-semibold shadow-sm hover:bg-[#174b85] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
  >
    {loading ? (
      <>
        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        Saving...
      </>
    ) : (
      <>
        <Save size={15} />
        Save Product
      </>
    )}
  </button>
</div>

      </div>

      {error && (
        <div className="mb-3 p-2 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm font-medium">
          {error}
        </div>
      )}

      <form id="addProductForm" onSubmit={handleSubmit} className="space-y-4">
        {/* Product Information */}
       
<div className="bg-white rounded-lg border border-slate-200/80 shadow-sm p-4">
  <div className="flex items-center justify-between mb-4">
    <div>
      <h3 className="text-base font-bold text-slate-900">
        Basic Information
      </h3>
      <p className="text-xs text-slate-500 mt-1">
        Enter the essential details of your product
      </p>
    </div>
  </div>

  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-4">

    <Field label="Product Name" required>
      <input
        type="text"
        value={form.productName}
        onChange={handleChange("productName")}
        required
        className={inputCls}
        placeholder="Enter product name"
      />
    </Field>

    <Field label="Product ID / SKU" required>
      <input
        type="text"
        value={form.productId}
        onChange={handleChange("productId")}
        required
        className={inputCls}
        placeholder="Enter product ID or SKU"
      />
    </Field>

    <Field label="Barcode">
      <input
        type="text"
        value={form.barcode}
        onChange={handleChange("barcode")}
        className={inputCls}
        placeholder="Scan or enter barcode"
      />
    </Field>

    <Field label="Category" required>
      <select
        value={form.category}
        onChange={handleChange("category")}
        required
        className={selectCls}
      >
        <option value="">Select category</option>
        <option value="Bakery">Bakery</option>
        <option value="Beverages">Beverages</option>
        <option value="Snacks">Snacks</option>
        <option value="Raw Materials">Raw Materials</option>
        <option value="Packaged Products">Packaged Products</option>
        <option value="Others">Others</option>
      </select>
    </Field>
<Field label="Sub Category">
  <select
    value={form.subCategory}
    onChange={handleChange("subCategory")}
    disabled={!form.category}
    className={selectCls}
  >
    <option value="">Select subcategory</option>

    {(categorySubCategories[form.category] || []).map((sub) => (
      <option key={sub} value={sub}>
        {sub}
      </option>
    ))}
  </select>
</Field>

    <Field label="Brand">
      <input
        type="text"
        value={form.brand}
        onChange={handleChange("brand")}
        className={inputCls}
        placeholder="Enter brand name"
      />
    </Field>

    <Field label="Unit" required>
      <select
        value={form.unit}
        onChange={handleChange("unit")}
        required
        className={selectCls}
      >
        <option value="">Select unit</option>
        <option value="Piece">Piece</option>
        <option value="Kg">Kg</option>
        <option value="Gram">Gram</option>
        <option value="Liter">Liter</option>
        <option value="Box">Box</option>
        <option value="Pack">Pack</option>
        <option value="NOS">NOS</option>
      </select>
    </Field>

    <Field label="Pack Quantity">
      <input
        type="number"
        min="1"
        value={form.sellInPack}
        onChange={handleChange("sellInPack")}
        className={inputCls}
        placeholder="Enter pack quantity"
      />
    </Field>

    <div className="sm:col-span-2">
      <Field label="Description">
        <textarea
          value={form.description}
          onChange={handleChange("description")}
          rows={3}
          className={`${inputCls} resize-none`}
          placeholder="Enter product description..."
        />
      </Field>
    </div>

  </div>
</div>


        {/* Classification */}
       
<div className="bg-white rounded-lg border border-slate-200/80 shadow-sm p-4">
  <div className="mb-4">
    <h3 className="text-base font-bold text-slate-900">
      Product Details
    </h3>
    <p className="text-xs text-slate-500 mt-1">
      Configure tax classification and product attributes
    </p>
  </div>

  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-4">

    <Field label="HSN / SAC Code">
      <input
        type="text"
        value={form.hsnSacCode}
        onChange={handleChange("hsnSacCode")}
        className={inputCls}
        placeholder="Enter HSN / SAC code"
      />
    </Field>

    <Field label="Product Tags">
      <input
        type="text"
        value={form.tagForProduct}
        onChange={handleChange("tagForProduct")}
        className={inputCls}
        placeholder="Enter product tags"
      />
    </Field>

    <Field label="Perishable Product">
      <select
        value={form.perishableProduct}
        onChange={handleChange("perishableProduct")}
        className={selectCls}
      >
        <option value="No">No</option>
        <option value="Yes">Yes</option>
      </select>
    </Field>

    <Field label="Weight (gm)">
      <input
        type="number"
        min="0"
        value={form.weightInGm}
        onChange={handleChange("weightInGm")}
        className={inputCls}
        placeholder="Enter weight in grams"
      />
    </Field>

   

    <Field label="Size / Dimensions">
      <input
        type="text"
        value={form.sizeInCm}
        onChange={handleChange("sizeInCm")}
        className={inputCls}
        placeholder="e.g. 10 x 15 x 5 cm"
      />
    </Field>

    <Field label="Date of Manufacture">
      <input
        type="date"
        value={form.dateOfManufacture}
        onChange={handleChange("dateOfManufacture")}
        className={inputCls}
      />
    </Field>

    <Field label="Manufacturing License Number">
      <input
        type="text"
        value={form.mfgLicenseNumber}
        onChange={handleChange("mfgLicenseNumber")}
        className={inputCls}
        placeholder="Enter license number"
      />
    </Field>

  </div>
</div>


        {/* Pricing Information */}
      
<div className="bg-white rounded-lg border border-slate-200/80 shadow-sm p-4">
  <div className="mb-4">
    <h3 className="text-base font-bold text-slate-900">
      Pricing & Tax Information
    </h3>
    <p className="text-xs text-slate-500 mt-1">
      Set product purchase, selling price and applicable tax
    </p>
  </div>

  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-4">

   

    <Field label="Purchase Price (₹)" required>
      <input
        type="number"
        min="0"
        step="0.01"
        value={form.purchasePrice}
        onChange={handleChange("purchasePrice")}
        required
        className={inputCls}
        placeholder="Enter purchase price"
      />
    </Field>

    <Field label="Selling Price (₹)" required>
      <input
        type="number"
        min="0"
        step="0.01"
        value={form.sellingPrice}
        onChange={handleChange("sellingPrice")}
        required
        className={inputCls}
        placeholder="Enter selling price"
      />
    </Field>

    <Field label="MRP (₹)">
      <input
        type="number"
        min="0"
        step="0.01"
        value={form.mrp}
        onChange={handleChange("mrp")}
        className={inputCls}
        placeholder="Enter MRP"
      />
    </Field>

    <Field label="Discount">
      <input
        type="number"
        min="0"
        step="0.01"
        value={form.discount}
        onChange={handleChange("discount")}
        className={inputCls}
        placeholder="Enter discount"
      />
    </Field>

    <Field label="GST / Tax Rate (%)" required>
      <select
        value={form.taxRate}
        onChange={handleChange("taxRate")}
        required
        className={selectCls}
      >
        <option value="">Select tax rate</option>
        <option value="0">0%</option>
        <option value="5">5%</option>
        <option value="12">12%</option>
        <option value="18">18%</option>
        <option value="28">28%</option>
      </select>
    </Field>

  </div>
</div>


        {/* Inventory & Warehouse Information */}
       
<div className="bg-white rounded-lg border border-slate-200/80 shadow-sm p-4">
  <div className="mb-4">
    <h3 className="text-base font-bold text-slate-900">
      Inventory Settings
    </h3>
    <p className="text-xs text-slate-500 mt-1">
      Configure stock tracking and replenishment settings
    </p>
  </div>

  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-4">

    <Field label="Reorder Level" required>
      <input
        type="number"
        min="0"
        value={form.reorderLevel}
        onChange={handleChange("reorderLevel")}
        required
        className={inputCls}
        placeholder="Enter minimum stock level"
      />
    </Field>

    <Field label="Track Inventory">
      <select
        value={form.trackInventory ? "Yes" : "No"}
        onChange={(e) =>
          setForm((prev) => ({
            ...prev,
            trackInventory: e.target.value === "Yes",
          }))
        }
        className={selectCls}
      >
        <option value="Yes">Yes</option>
        <option value="No">No</option>
      </select>
    </Field>

    <Field label="Track Batch">
      <select
        value={form.trackBatch ? "Yes" : "No"}
        onChange={(e) =>
          setForm((prev) => ({
            ...prev,
            trackBatch: e.target.value === "Yes",
          }))
        }
        className={selectCls}
      >
        <option value="No">No</option>
        <option value="Yes">Yes</option>
      </select>
    </Field>

    <Field label="Track Expiry">
      <select
        value={form.trackExpiry ? "Yes" : "No"}
        onChange={(e) =>
          setForm((prev) => ({
            ...prev,
            trackExpiry: e.target.value === "Yes",
          }))
        }
        className={selectCls}
      >
        <option value="No">No</option>
        <option value="Yes">Yes</option>
      </select>
    </Field>

  </div>

  <div className="mt-4 rounded-lg bg-blue-50 border border-blue-100 p-3">
    <p className="text-xs font-semibold text-blue-800">
      Branch-wise stock management
    </p>
    <p className="text-xs text-blue-700 mt-1">
      Stock quantities, warehouse locations and bin locations
      will be maintained separately for each branch.
    </p>
  </div>
</div>


        {/* Supplier Information */}
       
<div className="bg-white rounded-lg border border-slate-200/80 shadow-sm p-4">
  <div className="flex items-center justify-between mb-4">
    <div>
      <h3 className="text-base font-bold text-slate-900">
        Supplier Information
      </h3>
      <p className="text-xs text-slate-500 mt-1">
        Link an existing supplier to this product (optional)
      </p>
    </div>
  </div>

  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-4">

    <Field label="Preferred Supplier">
      <select
        value={form.supplierId || ""}
        onChange={handleChange("supplierId")}
        className={selectCls}
      >
        <option value="">Select supplier</option>
        {/* Load supplier options from Supplier Management API */}
      </select>
    </Field>

    <Field label="Supplier Product Code">
      <input
        type="text"
        value={form.supplierProductCode || ""}
        onChange={handleChange("supplierProductCode")}
        className={inputCls}
        placeholder="Enter supplier product code"
      />
    </Field>

  </div>

  <div className="mt-4 rounded-lg bg-blue-50 border border-blue-100 p-3">
    <p className="text-xs font-semibold text-blue-800">
      Purchase information
    </p>
    <p className="text-xs text-blue-700 mt-1">
      Supplier invoices, invoice dates, purchase quantities,
      batch numbers and supplier payments will be recorded
      in the Purchase Management module.
    </p>
  </div>
</div>

        {/* Product Specifications */}
      
<div className="bg-white rounded-lg border border-slate-200/80 shadow-sm p-4">
  <div className="mb-4">
    <h3 className="text-base font-bold text-slate-900">
      Additional Product Details
    </h3>
    <p className="text-xs text-slate-500 mt-1">
      Add optional specifications and product characteristics
    </p>
  </div>

  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-4">

    <Field label="Manufacturer">
      <input
        type="text"
        value={form.manufacturer}
        onChange={handleChange("manufacturer")}
        className={inputCls}
        placeholder="Enter manufacturer"
      />
    </Field>

    <Field label="Model Name">
      <input
        type="text"
        value={form.modelName || ""}
        onChange={handleChange("modelName")}
        className={inputCls}
        placeholder="Enter model name"
      />
    </Field>

    <Field label="Color">
      <input
        type="text"
        value={form.color || ""}
        onChange={handleChange("color")}
        className={inputCls}
        placeholder="Enter product color"
      />
    </Field>

    <Field label="Material">
      <input
        type="text"
        value={form.material || ""}
        onChange={handleChange("material")}
        className={inputCls}
        placeholder="Enter material"
      />
    </Field>

    <Field label="Speciality">
      <input
        type="text"
        value={form.speciality || ""}
        onChange={handleChange("speciality")}
        className={inputCls}
        placeholder="Enter product speciality"
      />
    </Field>

    <Field label="Taste / Fragrance">
      <input
        type="text"
        value={form.tasteFragrance || ""}
        onChange={handleChange("tasteFragrance")}
        className={inputCls}
        placeholder="Enter taste or fragrance"
      />
    </Field>

  </div>
</div>


        {/* Product Image & Status */}
       
<div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

  {/* Product Images */}
  <div className="bg-white rounded-lg border border-slate-200/80 shadow-sm p-4">
    <div className="mb-4">
      <h3 className="text-base font-bold text-slate-900">
        Product Images
      </h3>
      <p className="text-xs text-slate-500 mt-1">
        Upload product cover image and additional images
      </p>
    </div>

    <div className="space-y-4">
     <SingleImageUpload
  value={form.productImage}
  onChange={(img) =>
    setForm((prev) => ({
      ...prev,
      productImage: img,
    }))
  }
  label="Main Product Image"
/>

      <div className="border-t border-slate-100 pt-4">
        <GalleryImageUpload
          value={form.galleryImages}
          onChange={(imgs) =>
            setForm((prev) => ({
              ...prev,
              galleryImages: imgs,
            }))
          }
          label="Gallery Images"
        />
      </div>
    </div>
  </div>

  {/* Product Settings */}
  <div className="bg-white rounded-lg border border-slate-200/80 shadow-sm p-4">
    <div className="mb-4">
      <h3 className="text-base font-bold text-slate-900">
        Product Settings
      </h3>
      <p className="text-xs text-slate-500 mt-1">
        Manage product availability and visibility
      </p>
    </div>

    <div className="space-y-4">

      {/* Status */}
      <div className="flex items-center justify-between gap-3 py-2">
        <div>
          <p className="text-sm font-semibold text-slate-700">
            Product Status
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            Enable or disable this product
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className={`text-xs font-semibold ${
            form.productStatus === "Active"
              ? "text-green-600"
              : "text-slate-400"
          }`}>
            {form.productStatus}
          </span>

          <button
            type="button"
            role="switch"
            aria-checked={form.productStatus === "Active"}
            onClick={() =>
              setForm((prev) => ({
                ...prev,
                productStatus:
                  prev.productStatus === "Active"
                    ? "Inactive"
                    : "Active",
              }))
            }
            className={`relative w-10 h-5 rounded-full transition-colors ${
              form.productStatus === "Active"
                ? "bg-green-500"
                : "bg-slate-300"
            }`}
          >
            <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${
              form.productStatus === "Active"
                ? "translate-x-5"
                : "translate-x-0"
            }`} />
          </button>
        </div>
      </div>

      <div className="border-t border-slate-100" />

      {/* POS Visibility */}
      <div className="flex items-center justify-between gap-3 py-2">
        <div>
          <p className="text-sm font-semibold text-slate-700">
            Show on POS
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            Display this product in the billing screen
          </p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={form.publishOnStore === "Yes"}
          onClick={() =>
            setForm((prev) => ({
              ...prev,
              publishOnStore:
                prev.publishOnStore === "Yes" ? "No" : "Yes",
            }))
          }
          className={`relative w-10 h-5 rounded-full transition-colors ${
            form.publishOnStore === "Yes"
              ? "bg-[#8f3908]"
              : "bg-slate-300"
          }`}
        >
          <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${
            form.publishOnStore === "Yes"
              ? "translate-x-5"
              : "translate-x-0"
          }`} />
        </button>
      </div>

      <div className="border-t border-slate-100" />

      {/* Purchase */}
      <div className="flex items-center justify-between gap-3 py-2">
        <div>
          <p className="text-sm font-semibold text-slate-700">
            Allow Purchase
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            Allow this product to be added to purchase orders
          </p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={form.allowPurchase === "Yes"}
          onClick={() =>
            setForm((prev) => ({
              ...prev,
              allowPurchase:
                prev.allowPurchase === "Yes" ? "No" : "Yes",
            }))
          }
          className={`relative w-10 h-5 rounded-full transition-colors ${
            form.allowPurchase === "Yes"
              ? "bg-[#8f3908]"
              : "bg-slate-300"
          }`}
        >
          <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${
            form.allowPurchase === "Yes"
              ? "translate-x-5"
              : "translate-x-0"
          }`} />
        </button>
      </div>

      <div className="border-t border-slate-100" />

      {/* Sales */}
      <div className="flex items-center justify-between gap-3 py-2">
        <div>
          <p className="text-sm font-semibold text-slate-700">
            Allow Sales
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            Allow this product to be sold through billing
          </p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={form.allowSales === "Yes"}
          onClick={() =>
            setForm((prev) => ({
              ...prev,
              allowSales:
                prev.allowSales === "Yes" ? "No" : "Yes",
            }))
          }
          className={`relative w-10 h-5 rounded-full transition-colors ${
            form.allowSales === "Yes"
              ? "bg-[#8f3908]"
              : "bg-slate-300"
          }`}
        >
          <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${
            form.allowSales === "Yes"
              ? "translate-x-5"
              : "translate-x-0"
          }`} />
        </button>
      </div>

    </div>
  </div>
</div>


      </form>

      {/* Unsaved Changes Confirmation */}
      {showExitConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">
              Unsaved Changes
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              You have unsaved product details. Do you want to save
              before leaving this page?
            </p>

            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowExitConfirm(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Stay
              </button>

              <button
                type="button"
                onClick={() => onBack()}
                className="rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-100"
              >
                Discard
              </button>

              <button
                type="submit"
                form="addProductForm"
                disabled={loading}
                className="rounded-lg bg-[#8f3908] px-4 py-2 text-sm font-semibold text-white hover:bg-[#174b85] disabled:opacity-50"
              >
                {loading ? "Saving..." : "Save & Exit"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

