import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Boxes,
  CalendarDays,
  CakeSlice,
  Clock3,
  Crown,
  Package,
  RefreshCw,
  Soup,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { inventoryExecutiveApi } from "../api/inventoryExecutiveApi";
import { productAPI, stockHistoryAPI } from "../api";
import CakeImage from "../components/common/CakeImage";

const colors = ["#9a430e", "#e99555", "#f7c28f", "#ffdf9a"];

const numberFormat = (value) => Number(value || 0).toLocaleString("en-IN");
const currencyFormat = (value) => `₹${numberFormat(value)}`;
const stockOf = (product) => Number(product?.currentStock ?? product?.stock ?? 0);
const reorderOf = (product) =>
  Number(product?.reorderLevel ?? product?.minStock ?? 0);

const getCategoryGroups = (categories = [], totalProducts = 0) => {
  const groups = {
    "Finished Products": 0,
    "Raw Materials": 0,
    "Packaging Materials": 0,
    Others: 0,
  };

  categories.forEach((category) => {
    const name = String(category._id || category.name || "").toLowerCase();
    const count = Number(category.productCount || 0);

    if (name.includes("raw") || name.includes("ingredient")) {
      groups["Raw Materials"] += count;
    } else if (name.includes("pack")) {
      groups["Packaging Materials"] += count;
    } else if (name.includes("other")) {
      groups.Others += count;
    } else {
      groups["Finished Products"] += count;
    }
  });

  if (categories.length === 0 && totalProducts > 0) {
    groups["Finished Products"] = totalProducts;
  }

  return Object.entries(groups).map(([name, value]) => ({ name, value }));
};

const cakeTypeFor = (name = "") => {
  const normalized = name.toLowerCase();
  if (normalized.includes("red velvet")) return "red-velvet";
  if (normalized.includes("white forest")) return "white-forest";
  if (normalized.includes("truffle")) return "chocolate-truffle";
  if (normalized.includes("fruit")) return "fruit-cake";
  return "black-forest";
};

function ProductArtwork({ product, className = "" }) {
  const name = String(product?.name || "").toLowerCase();

  if (product?.imageUrl) {
    return (
      <img
        src={product.imageUrl}
        alt=""
        className={`h-full w-full object-contain ${className}`}
      />
    );
  }

  if (name.includes("cake") || name.includes("forest") || name.includes("velvet")) {
    return (
      <CakeImage
        productId={cakeTypeFor(product.name)}
        className={`h-full w-full ${className}`}
      />
    );
  }

  const emoji = name.includes("cream")
    ? "🥣"
    : name.includes("butter")
      ? "🧈"
      : name.includes("strawberry") || name.includes("fruit")
        ? "🍓"
        : name.includes("chocolate")
          ? "🍫"
          : name.includes("box") || name.includes("pack")
            ? "📦"
            : "🥣";

  return (
    <span
      role="img"
      aria-label={product?.name || "Bakery ingredient"}
      className={`flex h-full w-full items-center justify-center text-3xl ${className}`}
    >
      {emoji}
    </span>
  );
}

function Panel({ children, className = "" }) {
  return (
    <section
      className={`min-w-0 overflow-hidden rounded-[20px] border border-[#f0dfd4] bg-gradient-to-br from-[#fffdfa] to-[#fff4ed] shadow-[0_3px_10px_rgba(74,31,13,0.10)] ${className}`}
    >
      {children}
    </section>
  );
}

function PanelHeading({ icon: Icon, title, action, onAction }) {
  return (
    <div className="flex items-center justify-between gap-2 px-4 pb-3 pt-3">
      <div className="flex min-w-0 items-center gap-2.5">
        <Icon size={23} strokeWidth={2.2} className="shrink-0 text-[#9a430e]" />
        <h2 className="truncate font-serif text-[18px] font-bold tracking-tight text-[#55150f]">
          {title}
        </h2>
      </div>
      {action && (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex shrink-0 items-center gap-1 text-[11px] font-bold text-[#55150f] hover:text-[#a34c17]"
        >
          {action} <ArrowRight size={14} />
        </button>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, caption, alert = false }) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      className={`flex min-h-[92px] items-center gap-3 rounded-[18px] border px-3 py-3 shadow-[0_3px_9px_rgba(74,31,13,0.10)] ${
        alert
          ? "border-[#f2d5ce] bg-gradient-to-br from-[#fffaf6] to-[#ffe8e2]"
          : "border-[#f0dfd4] bg-gradient-to-br from-[#fffaf4] to-[#ffefdF]"
      }`}
    >
      <Icon
        size={38}
        strokeWidth={1.7}
        className={`shrink-0 ${alert ? "text-[#a34c17]" : "text-[#9a430e]"}`}
      />
      <div className="min-w-0">
        <p className="truncate text-[12px] font-bold text-stone-800">{label}</p>
        <p className="mt-0.5 truncate text-[23px] font-extrabold leading-none tracking-tight text-[#181411]">
          {value}
        </p>
        <p
          className={`mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
            alert
              ? "bg-[#ffd5cf] text-[#ae2e24]"
              : "bg-[#e2f79c] text-[#304513]"
          }`}
        >
          {alert ? <AlertTriangle size={11} /> : <ArrowUpRight size={11} />}
          {caption}
        </p>
      </div>
    </motion.div>
  );
}

function formatMovementDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [inventory, setInventory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadErrors, setLoadErrors] = useState([]);

  useEffect(() => {
    let active = true;

    const loadInventory = async () => {
      const results = await Promise.allSettled([
        inventoryExecutiveApi.getStockOverview(),
        inventoryExecutiveApi.getInventoryValue(),
        inventoryExecutiveApi.getLowStockItems(),
        stockHistoryAPI.getAll({ page: 1, limit: 100 }),
        productAPI.getAll({ page: 1, limit: 100, status: "active" }),
      ]);

      if (!active) return;

      const labels = [
        "stock overview",
        "inventory value",
        "low stock alerts",
        "recent stock movements",
        "product list",
      ];
      const data = results.map((result, index) => {
        if (result.status === "rejected") {
          console.error(`Failed to load ${labels[index]}:`, result.reason);
          return null;
        }
        if (!result.value.data?.success) {
          console.error(`The ${labels[index]} response was unsuccessful.`);
          return null;
        }
        return result.value.data;
      });

      setLoadErrors(labels.filter((_, index) => data[index] === null));
      setInventory({
        overview: data[0]?.overview || null,
        inventoryValue: data[1]?.inventoryValue || null,
        lowStock: data[2]?.products || null,
        movements: data[3]?.history || null,
        products: data[4]?.products || null,
        productTotal: data[4]?.total || 0,
      });
      setLoading(false);
    };

    loadInventory();
    return () => {
      active = false;
    };
  }, []);

  const products = inventory?.products || [];
  const lowStock = useMemo(() => {
    if (inventory?.lowStock) return inventory.lowStock;
    return products
      .filter((product) => stockOf(product) <= reorderOf(product))
      .sort((left, right) => stockOf(left) - stockOf(right));
  }, [inventory, products]);
  const movements = inventory?.movements || [];
  const upcomingExpiry = useMemo(() => {
    const now = new Date();
    return movements
      .filter((movement) => {
        if (!movement.expiryDate) return false;
        const expiryDate = new Date(movement.expiryDate);
        const days = Math.ceil((expiryDate - now) / 86400000);
        return days >= 0 && days <= 30;
      })
      .sort(
        (left, right) =>
          new Date(left.expiryDate) - new Date(right.expiryDate),
      )
      .slice(0, 3);
  }, [movements]);
  const topProducts = useMemo(
    () => [...products].sort((left, right) => stockOf(right) - stockOf(left)).slice(0, 3),
    [products],
  );

  const overview = inventory?.overview;
  const categoryGroups = getCategoryGroups(
    overview?.stockByCategory || [],
    overview?.totalProducts ?? inventory?.productTotal ?? 0,
  );
  const totalProducts =
    overview?.totalProducts ?? inventory?.productTotal ?? 0;
  const rawMaterials = categoryGroups.find(
    (category) => category.name === "Raw Materials",
  )?.value || 0;
  const finishedProducts = categoryGroups.find(
    (category) => category.name === "Finished Products",
  )?.value || 0;
  const chartData = categoryGroups.filter((category) => category.value > 0);

  if (loading) {
    return (
      <div className="flex min-h-[55vh] items-center justify-center">
        <div
          role="status"
          aria-label="Loading stock overview"
          className="h-10 w-10 animate-spin rounded-full border-4 border-[#8f3908] border-t-transparent"
        />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-3 pb-2"
    >
      {loadErrors.length > 0 && (
        <div
          role="alert"
          className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-medium text-amber-900"
        >
          Some stock overview details could not be loaded: {loadErrors.join(", ")}.
        </div>
      )}

      <section className="relative">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4 xl:pr-[190px]">
          <StatCard
            icon={Boxes}
            label="Total Stock Value"
            value={currencyFormat(inventory?.inventoryValue?.totalSellingValue)}
            caption="Current stock value"
          />
          <StatCard
            icon={CakeSlice}
            label="Finished Products"
            value={numberFormat(finishedProducts)}
            caption="Ready for sale"
          />
          <StatCard
            icon={Soup}
            label="Raw Materials"
            value={numberFormat(rawMaterials)}
            caption="Ingredients in stock"
          />
          <StatCard
            icon={Package}
            label="Low Stock Items"
            value={numberFormat(
              overview?.lowStockProducts ?? lowStock.length,
            )}
            caption="Needs reorder"
            alert
          />
        </div>
        <div className="pointer-events-none absolute -right-1 -top-5 hidden h-[135px] w-[190px] items-center justify-center xl:flex">
          <CakeImage className="h-full w-full drop-shadow-[0_8px_7px_rgba(74,31,13,0.18)]" />
        </div>
      </section>

      <div className="grid grid-cols-1 gap-3 xl:grid-cols-[0.9fr_1.1fr]">
        <Panel className="min-h-[236px]">
          <PanelHeading icon={BarChart3} title="Stock Overview" />
          <div className="flex min-h-[185px] flex-col items-center justify-center gap-2 px-4 pb-4 sm:flex-row sm:gap-5">
            <div className="relative h-[170px] w-[190px] shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={83}
                    paddingAngle={2}
                    stroke="none"
                  >
                    {chartData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={colors[index % colors.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value, name) => [numberFormat(value), name]}
                    contentStyle={{
                      borderRadius: 10,
                      border: "1px solid #ead4c9",
                      fontSize: 11,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[11px] font-bold text-stone-700">
                  Total Items
                </span>
                <span className="text-[27px] font-extrabold leading-none text-[#55150f]">
                  {numberFormat(totalProducts)}
                </span>
              </div>
            </div>
            <div className="grid w-full max-w-[270px] grid-cols-1 gap-1.5">
              {categoryGroups.map((category, index) => (
                <div
                  key={category.name}
                  className="flex items-center justify-between gap-3 text-[11px]"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-3 w-3 shrink-0 rounded-[4px]"
                      style={{ backgroundColor: colors[index % colors.length] }}
                    />
                    <span className="truncate font-semibold text-stone-800">
                      {category.name}
                    </span>
                  </div>
                  <span className="font-bold text-stone-800">
                    {numberFormat(category.value)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Panel>

        <Panel className="min-h-[236px]">
          <PanelHeading
            icon={AlertTriangle}
            title="Low Stock Alerts"
            action="View All"
            onAction={() => navigate("/stock")}
          />
          <div className="overflow-x-auto px-3 pb-3">
            <table className="w-full min-w-[510px] text-left">
              <thead>
                <tr className="rounded-xl bg-[#f9e5d7] text-[11px] font-bold text-[#3d2117]">
                  <th className="rounded-l-xl px-3 py-2">Item</th>
                  <th className="px-3 py-2 text-center">Current Stock</th>
                  <th className="px-3 py-2 text-center">Reorder Level</th>
                  <th className="rounded-r-xl px-3 py-2 text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                {lowStock.slice(0, 3).map((product, index) => (
                  <tr
                    key={product._id || product.name}
                    className="border-b border-[#f1e4dc] last:border-0"
                  >
                    <td className="py-1.5 pl-1 pr-2">
                      <div className="flex items-center gap-2">
                        <div className="h-10 w-12 shrink-0">
                          <ProductArtwork product={product} />
                        </div>
                        <span className="max-w-[155px] truncate text-[12px] font-semibold text-stone-900">
                          {product.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-1.5 text-center text-[12px] font-bold text-stone-800">
                      {numberFormat(stockOf(product))} {product.unit || ""}
                    </td>
                    <td className="px-3 py-1.5 text-center text-[12px] font-bold text-stone-800">
                      {numberFormat(reorderOf(product))} {product.unit || ""}
                    </td>
                    <td className="px-3 py-1.5 text-center">
                      <span className="inline-flex whitespace-nowrap rounded-full bg-[#ffd6d0] px-3 py-1 text-[10px] font-bold text-[#ad2a20]">
                        {stockOf(product) <= 0 ? "Out of Stock" : "Low Stock"}
                      </span>
                    </td>
                  </tr>
                ))}
                {!loading && lowStock.length === 0 && (
                  <tr>
                    <td
                      colSpan="4"
                      className="py-8 text-center text-xs text-stone-500"
                    >
                      No products need reordering.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>

      <div className="grid grid-cols-1 gap-3 xl:grid-cols-[1.4fr_1fr_1fr]">
        <Panel className="min-h-[225px]">
          <PanelHeading
            icon={RefreshCw}
            title="Recent Stock Movements"
            action="View All"
            onAction={() => navigate("/product-history")}
          />
          <div className="overflow-x-auto px-3 pb-3">
            <table className="w-full min-w-[490px] text-left">
              <thead>
                <tr className="bg-[#f9e5d7] text-[10px] font-bold text-[#3d2117]">
                  <th className="rounded-l-xl px-2.5 py-2">Date &amp; Time</th>
                  <th className="px-2.5 py-2">Item</th>
                  <th className="px-2.5 py-2">Type</th>
                  <th className="px-2.5 py-2">Quantity</th>
                  <th className="rounded-r-xl px-2.5 py-2">Reference</th>
                </tr>
              </thead>
              <tbody>
                {movements.slice(0, 4).map((movement, index) => {
                  const quantity = Number(movement.quantityChange || 0);
                  const isStockIn = quantity > 0;
                  return (
                    <tr
                      key={movement._id || `${movement.createdAt}-${index}`}
                      className="border-b border-[#f1e4dc] last:border-0"
                    >
                      <td className="whitespace-nowrap px-2.5 py-2 text-[10px] font-medium text-stone-700">
                        {formatMovementDate(movement.createdAt)}
                      </td>
                      <td className="max-w-[120px] truncate px-2.5 py-2 text-[11px] font-semibold text-stone-900">
                        {movement.product?.name || "Unknown product"}
                      </td>
                      <td className="px-2.5 py-2">
                        <span
                          className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-1 text-[9px] font-bold ${
                            isStockIn
                              ? "bg-[#e5f5b0] text-[#354719]"
                              : "bg-[#ffdcd4] text-[#8e2b20]"
                          }`}
                        >
                          {isStockIn ? (
                            <ArrowDownRight size={10} />
                          ) : (
                            <ArrowUpRight size={10} />
                          )}
                          {movement.transactionType || "Adjustment"}
                        </span>
                      </td>
                      <td
                        className={`whitespace-nowrap px-2.5 py-2 text-[11px] font-bold ${
                          isStockIn ? "text-[#46721e]" : "text-[#9d3326]"
                        }`}
                      >
                        {quantity > 0 ? "+" : ""}
                        {numberFormat(quantity)}
                      </td>
                      <td className="whitespace-nowrap px-2.5 py-2 text-[10px] font-medium text-stone-700">
                        {movement.reference || "—"}
                      </td>
                    </tr>
                  );
                })}
                {movements.length === 0 && (
                  <tr>
                    <td
                      colSpan="5"
                      className="py-8 text-center text-xs text-stone-500"
                    >
                      No recent stock movements.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel className="min-h-[225px]">
          <PanelHeading
            icon={CalendarDays}
            title="Expiry Management"
            action="View All"
            onAction={() => navigate("/warranty")}
          />
          <div className="space-y-2 px-3 pb-3">
            {upcomingExpiry.map((movement) => {
              const days = Math.ceil(
                (new Date(movement.expiryDate) - new Date()) / 86400000,
              );
              return (
                <div
                  key={movement._id}
                  className="flex items-center gap-2 rounded-xl bg-white/70 px-2 py-1.5"
                >
                  <div className="h-11 w-12 shrink-0">
                    <ProductArtwork product={movement.product} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-semibold text-stone-900">
                      {movement.product?.name || "Stock batch"}
                    </p>
                    <p className="text-[11px] font-bold text-[#b92f23]">
                      Exp:{" "}
                      {new Date(movement.expiryDate).toLocaleDateString(
                        "en-IN",
                        { day: "numeric", month: "short", year: "numeric" },
                      )}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#ffe18f] px-2.5 py-1 text-[11px] font-extrabold text-stone-900">
                    {days} {days === 1 ? "Day" : "Days"}
                  </span>
                </div>
              );
            })}
            {upcomingExpiry.length === 0 && (
              <div className="flex min-h-[130px] flex-col items-center justify-center text-center">
                <Clock3 size={24} className="mb-2 text-[#b85b20]" />
                <p className="text-xs font-semibold text-stone-700">
                  No upcoming expiry records
                </p>
                <p className="mt-1 text-[10px] text-stone-500">
                  Expiry dates for the next 30 days will appear here.
                </p>
              </div>
            )}
          </div>
        </Panel>

        <Panel className="min-h-[225px]">
          <PanelHeading icon={Crown} title="Top Stocked Products" />
          <div className="grid grid-cols-3 gap-1 px-2 pb-3">
            {topProducts.map((product) => (
              <div
                key={product._id || product.name}
                className="flex min-w-0 flex-col items-center rounded-xl bg-white/45 px-1.5 py-2 text-center"
              >
                <div className="h-[75px] w-full">
                  <ProductArtwork product={product} />
                </div>
                <p className="mt-1 line-clamp-2 min-h-[32px] text-[11px] font-bold leading-4 text-stone-900">
                  {product.name}
                </p>
                <span className="mt-1 rounded-full bg-[#e5f5a8] px-2.5 py-1 text-[10px] font-extrabold text-[#354719]">
                  Stock: {numberFormat(stockOf(product))}
                </span>
              </div>
            ))}
            {topProducts.length === 0 && (
              <div className="col-span-3 flex min-h-[150px] items-center justify-center text-xs text-stone-500">
                No stock products to display.
              </div>
            )}
          </div>
        </Panel>
      </div>

      <div className="sr-only">
        <span>{numberFormat(totalProducts)} products in stock</span>
      </div>
    </motion.div>
  );
}
