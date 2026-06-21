"use client";

import React, { useState } from "react";
import { useApp, Product, Order, OrderStatus } from "../context/AppContext";
import { translations } from "../utils/translations";
import {
  BarChart3,
  Package,
  ShoppingCart,
  Layers,
  Settings as SettingsIcon,
  Plus,
  Edit2,
  Trash2,
  AlertTriangle,
  Moon,
  Sun,
  Globe,
  Store,
  CheckCircle2,
  Clock,
  Truck,
  XCircle
} from "lucide-react";

export default function AdminDashboard() {
  const {
    language,
    dir,
    theme,
    products,
    categories,
    orders,
    toggleTheme,
    setLanguage,
    addProduct,
    updateProduct,
    deleteProduct,
    updateOrderStatus,
  } = useApp();

  const t = translations[language];

  const [activeTab, setActiveTab] = useState<"dashboard" | "products" | "orders" | "inventory" | "settings">("dashboard");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form states
  const [nameEn, setNameEn] = useState("");
  const [nameFr, setNameFr] = useState("");
  const [nameAr, setNameAr] = useState("");
  const [descEn, setDescEn] = useState("");
  const [descFr, setDescFr] = useState("");
  const [descAr, setDescAr] = useState("");
  const [price, setPrice] = useState(0);
  const [stock, setStock] = useState(0);
  const [unit, setUnit] = useState("KG");
  const [categoryId, setCategoryId] = useState("cat1");
  const [imageUrl, setImageUrl] = useState("");
  const [originEn, setOriginEn] = useState("");
  const [originFr, setOriginFr] = useState("");
  const [originAr, setOriginAr] = useState("");

  // Statistics calculations
  const todayRevenue = orders
    .filter((o) => o.status === "delivered")
    .reduce((sum, o) => sum + o.totalPrice, 0);

  const activeOrdersCount = orders.filter((o) => o.status !== "delivered" && o.status !== "cancelled").length;
  const lowStockCount = products.filter((p) => p.stock < 20).length;
  const activeProductsCount = products.filter((p) => p.active).length;

  const lowStockItems = products.filter((p) => p.stock < 20);

  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setNameEn("");
    setNameFr("");
    setNameAr("");
    setDescEn("");
    setDescFr("");
    setDescAr("");
    setPrice(0);
    setStock(0);
    setUnit("KG");
    setCategoryId("cat1");
    setImageUrl("");
    setOriginEn("Benslimane Farm");
    setOriginFr("Ferme Benslimane");
    setOriginAr("مزرعة بنسليمان");
    setIsAddModalOpen(true);
  };

  const handleOpenEditModal = (p: Product) => {
    setEditingProduct(p);
    setNameEn(p.name_en);
    setNameFr(p.name_fr);
    setNameAr(p.name_ar);
    setDescEn(p.description_en);
    setDescFr(p.description_fr);
    setDescAr(p.description_ar);
    setPrice(p.price_mad);
    setStock(p.stock);
    setUnit(p.unit);
    setCategoryId(p.category_id);
    setImageUrl(p.image_url);
    setOriginEn(p.origin_en || "");
    setOriginFr(p.origin_fr || "");
    setOriginAr(p.origin_ar || "");
    setIsAddModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const productData = {
      name_en: nameEn,
      name_fr: nameFr,
      name_ar: nameAr,
      description_en: descEn,
      description_fr: descFr,
      description_ar: descAr,
      price_mad: Number(price),
      stock: Number(stock),
      unit,
      category_id: categoryId,
      image_url: imageUrl || "https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop&q=60",
      featured: true,
      active: true,
      origin_en: originEn,
      origin_fr: originFr,
      origin_ar: originAr,
    };

    if (editingProduct) {
      updateProduct({ ...productData, id: editingProduct.id });
    } else {
      addProduct(productData);
    }

    setIsAddModalOpen(false);
  };

  const getStockStatus = (qty: number) => {
    if (qty >= 20) return { label: "Above 20 KG", color: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400", dot: "bg-emerald-500" };
    if (qty >= 5) return { label: "Below 20 KG", color: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400", dot: "bg-amber-500" };
    return { label: "Below 5 KG", color: "bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400", dot: "bg-rose-500" };
  };

  const getProductName = (p: Product) => {
    if (language === "ar") return p.name_ar;
    if (language === "fr") return p.name_fr;
    return p.name_en;
  };

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 font-sans transition-colors duration-300">
      {/* Sidebar - Desktop Layout */}
      <aside className="w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 hidden md:flex flex-col">
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <span className="text-2xl font-bold bg-gradient-to-r from-emerald-500 to-orange-500 bg-clip-text text-transparent">
              {t.appName}
            </span>
            <span className="text-[10px] uppercase tracking-wider font-semibold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400">
              Admin
            </span>
          </div>
        </div>

        {/* Sidebar Nav */}
        <nav className="flex-1 p-4 space-y-1">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`w-full flex items-center px-4 py-3 rounded-lg text-sm font-medium transition-all ${
              activeTab === "dashboard"
                ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400"
                : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50"
            }`}
          >
            <BarChart3 className="w-4 h-4 mr-3 rtl:ml-3" />
            Dashboard
          </button>
          <button
            onClick={() => setActiveTab("products")}
            className={`w-full flex items-center px-4 py-3 rounded-lg text-sm font-medium transition-all ${
              activeTab === "products"
                ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400"
                : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50"
            }`}
          >
            <Package className="w-4 h-4 mr-3 rtl:ml-3" />
            Products
          </button>
          <button
            onClick={() => setActiveTab("orders")}
            className={`w-full flex items-center px-4 py-3 rounded-lg text-sm font-medium transition-all ${
              activeTab === "orders"
                ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400"
                : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50"
            }`}
          >
            <ShoppingCart className="w-4 h-4 mr-3 rtl:ml-3" />
            Orders ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab("inventory")}
            className={`w-full flex items-center px-4 py-3 rounded-lg text-sm font-medium transition-all ${
              activeTab === "inventory"
                ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400"
                : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50"
            }`}
          >
            <Layers className="w-4 h-4 mr-3 rtl:ml-3" />
            Inventory Status
          </button>
          <button
            onClick={() => setActiveTab("settings")}
            className={`w-full flex items-center px-4 py-3 rounded-lg text-sm font-medium transition-all ${
              activeTab === "settings"
                ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400"
                : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50"
            }`}
          >
            <SettingsIcon className="w-4 h-4 mr-3 rtl:ml-3" />
            Settings
          </button>
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center">
          <div className="flex space-x-1 rtl:space-x-reverse">
            <button
              onClick={() => setLanguage("en")}
              className={`p-1 text-xs rounded ${language === "en" ? "bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-white" : "opacity-50"}`}
            >
              EN
            </button>
            <button
              onClick={() => setLanguage("fr")}
              className={`p-1 text-xs rounded ${language === "fr" ? "bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-white" : "opacity-50"}`}
            >
              FR
            </button>
            <button
              onClick={() => setLanguage("ar")}
              className={`p-1 text-xs rounded ${language === "ar" ? "bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-white" : "opacity-50"}`}
            >
              عربي
            </button>
          </div>
          <button
            onClick={toggleTheme}
            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400"
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </aside>

      {/* Main Panel Content Area */}
      <main className="flex-1 flex flex-col overflow-y-auto no-scrollbar">
        {/* Top Navbar */}
        <header className="sticky top-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 z-30 px-6 py-4 flex justify-between items-center">
          <h1 className="text-xl font-semibold capitalize text-slate-800 dark:text-white flex items-center gap-2">
            <span>Admin Control Panel</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 font-normal">
              Active: {activeTab}
            </span>
          </h1>

          <div className="flex items-center space-x-3 rtl:space-x-reverse">
            {/* Quick action buttons */}
            <button
              onClick={() => {
                // Return back to customer store
                window.location.reload();
              }}
              className="flex items-center space-x-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white px-3  py-1.5 rounded-lg shadow-sm transition-all"
            >
              <Store className="w-3.5 h-3.5" />
              <span>{t.backToStore}</span>
            </button>
          </div>
        </header>

        {/* Tab Body */}
        <div className="p-6 space-y-6">
          {/* Active alerts for Low Stock */}
          {lowStockItems.some((i) => i.stock < 5) && (
            <div className="bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50 rounded-xl p-4 flex items-start space-x-3 rtl:space-x-reverse animate-pulse">
              <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-rose-800 dark:text-rose-300">
                  ⚠ Critical Inventory Alert
                </h4>
                <div className="text-xs text-rose-700 dark:text-rose-400 mt-1 flex flex-wrap gap-x-3">
                  {lowStockItems
                    .filter((i) => i.stock < 5)
                    .map((item) => (
                      <span key={item.id}>
                        • {getProductName(item)}: <b className="font-bold">{item.stock} KG</b>
                      </span>
                    ))}
                </div>
              </div>
            </div>
          )}

          {/* 1. Dashboard Analytics */}
          {activeTab === "dashboard" && (
            <>
              {/* Analytics Summary Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="flex justify-between items-center text-slate-400">
                    <span className="text-xs font-semibold tracking-wider uppercase">{t.revenue}</span>
                    <ShoppingCart className="w-5 h-5 text-emerald-500" />
                  </div>
                  <p className="text-2xl font-bold mt-2 text-slate-800 dark:text-white">
                    {todayRevenue.toLocaleString()} MAD
                  </p>
                  <p className="text-xs text-slate-400 mt-1">From completed orders</p>
                </div>

                <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="flex justify-between items-center text-slate-400">
                    <span className="text-xs font-semibold tracking-wider uppercase">{t.activeOrders}</span>
                    <CheckCircle2 className="w-5 h-5 text-blue-500" />
                  </div>
                  <p className="text-2xl font-bold mt-2 text-slate-800 dark:text-white">{activeOrdersCount}</p>
                  <p className="text-xs text-slate-400 mt-1">Pending dispatch</p>
                </div>

                <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="flex justify-between items-center text-slate-400">
                    <span className="text-xs font-semibold tracking-wider uppercase">{t.lowStockAlerts}</span>
                    <AlertTriangle className="w-5 h-5 text-amber-500 animate-bounce" />
                  </div>
                  <p className="text-2xl font-bold mt-2 text-slate-800 dark:text-white">{lowStockCount}</p>
                  <p className="text-xs text-slate-400 mt-1">Under 20 KG</p>
                </div>

                <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="flex justify-between items-center text-slate-400">
                    <span className="text-xs font-semibold tracking-wider uppercase">{t.totalProducts}</span>
                    <Package className="w-5 h-5 text-purple-500" />
                  </div>
                  <p className="text-2xl font-bold mt-2 text-slate-800 dark:text-white">{activeProductsCount}</p>
                  <p className="text-xs text-slate-400 mt-1">Active in store catalog</p>
                </div>
              </div>

              {/* Order management list in dashboard */}
              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
                  <h3 className="font-semibold text-slate-800 dark:text-white">Recent Casablanca Orders</h3>
                  <button
                    onClick={() => setActiveTab("orders")}
                    className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold hover:underline"
                  >
                    View All Orders
                  </button>
                </div>
                {orders.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 text-sm">No orders placed yet.</div>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {orders.slice(0, 5).map((order) => (
                      <div key={order.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2 rtl:space-x-reverse">
                            <span className="font-bold text-sm text-slate-900 dark:text-white">#{order.id.replace("sf_order_", "")}</span>
                            <span className="text-xs font-medium text-slate-500">{order.customerName} ({order.customerPhone})</span>
                          </div>
                          <p className="text-xs text-slate-400">
                            📍 {order.deliveryZone} — {order.customerAddress}
                          </p>
                          <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                            Items: {order.items.map((it) => `${it.quantity}x ${language === "ar" ? it.productNameAr : it.productNameEn}`).join(", ")}
                          </p>
                        </div>
                        <div className="flex items-center space-x-3 rtl:space-x-reverse">
                          <span className="text-sm font-bold text-slate-800 dark:text-slate-100">{order.totalPrice} MAD</span>
                          <span className={`text-xs px-2.5 py-1 rounded-full font-semibold capitalize ${
                            order.status === "delivered"
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400"
                              : order.status === "cancelled"
                              ? "bg-rose-100 text-rose-800 dark:bg-rose-950/30 dark:text-rose-400"
                              : "bg-blue-100 text-blue-800 dark:bg-blue-950/30 dark:text-blue-400"
                          }`}>
                            {order.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {/* 2. Products List & CRUD */}
          {activeTab === "products" && (
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
                <h3 className="font-semibold text-slate-800 dark:text-white">Store Catalog Management</h3>
                <button
                  onClick={handleOpenAddModal}
                  className="flex items-center space-x-1 bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>{t.addProduct}</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left rtl:text-right border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 text-xs font-semibold text-slate-400 uppercase">
                      <th className="px-6 py-4">Product</th>
                      <th className="px-6 py-4">Category</th>
                      <th className="px-6 py-4">Price</th>
                      <th className="px-6 py-4">Stock status</th>
                      <th className="px-6 py-4 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm text-slate-700 dark:text-slate-300">
                    {products.map((p) => {
                      const stockInfo = getStockStatus(p.stock);
                      const catName = categories.find((c) => c.id === p.category_id)?.name_en || "General";
                      return (
                        <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-all">
                          <td className="px-6 py-4 flex items-center space-x-3 rtl:space-x-reverse">
                            <img src={p.image_url} alt={p.name_en} className="w-10 h-10 object-cover rounded-lg border border-slate-100 dark:border-slate-800" />
                            <div>
                              <p className="font-semibold text-slate-900 dark:text-white">{p.name_en}</p>
                              <p className="text-[10px] text-slate-400">AR: {p.name_ar} | FR: {p.name_fr}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4 font-medium text-xs text-slate-500">{catName}</td>
                          <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">{p.price_mad} MAD / {p.unit}</td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold ${stockInfo.color}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${stockInfo.dot}`}></span>
                              {p.stock} {p.unit}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <div className="flex items-center justify-center space-x-2 rtl:space-x-reverse">
                              <button
                                onClick={() => handleOpenEditModal(p)}
                                className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-blue-600 dark:text-blue-400"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm(`Delete ${p.name_en}?`)) {
                                    deleteProduct(p.id);
                                  }
                                }}
                                className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-rose-600 dark:text-rose-400"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. Orders Management */}
          {activeTab === "orders" && (
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-slate-200 dark:border-slate-800">
                <h3 className="font-semibold text-slate-800 dark:text-white">Casablanca Order Dispatch Center</h3>
                <p className="text-xs text-slate-400 mt-1">Changes made here are reflected on the customer order tracker instantly.</p>
              </div>

              {orders.length === 0 ? (
                <div className="p-12 text-center text-slate-400 text-sm">No orders placed yet.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left rtl:text-right border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 text-xs font-semibold text-slate-400 uppercase">
                        <th className="px-6 py-4">Order ID</th>
                        <th className="px-6 py-4">Customer Details</th>
                        <th className="px-6 py-4">Zone & Address</th>
                        <th className="px-6 py-4">Total</th>
                        <th className="px-6 py-4">Live Dispatch Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm text-slate-700 dark:text-slate-300">
                      {orders.map((order) => (
                        <tr key={order.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-all">
                          <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">
                            #{order.id.replace("sf_order_", "")}
                          </td>
                          <td className="px-6 py-4">
                            <p className="font-semibold">{order.customerName}</p>
                            <p className="text-xs text-slate-400">{order.customerPhone}</p>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20 px-2 py-0.5 rounded mr-1">
                              {order.deliveryZone}
                            </span>
                            <span className="text-xs text-slate-500">{order.customerAddress}</span>
                          </td>
                          <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">
                            {order.totalPrice} MAD
                            <p className="text-[10px] text-slate-400 font-normal">Fee: {order.deliveryFee} MAD</p>
                          </td>
                          <td className="px-6 py-4">
                            <select
                              value={order.status}
                              onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
                              className="text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                            >
                              <option value="pending">Pending Approval</option>
                              <option value="preparing">Preparing</option>
                              <option value="out_for_delivery">Out for Delivery</option>
                              <option value="delivered">Delivered</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* 4. Inventory Management */}
          {activeTab === "inventory" && (
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-slate-200 dark:border-slate-800">
                <h3 className="font-semibold text-slate-800 dark:text-white">Realtime Stock Inventory</h3>
                <p className="text-xs text-slate-400 mt-1">Overview of product weight thresholds. Critical items are marked in Red.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-5 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center space-x-3 rtl:space-x-reverse p-3 bg-white dark:bg-slate-800 rounded-lg shadow-sm">
                  <span className="w-3.5 h-3.5 bg-emerald-500 rounded-full"></span>
                  <div className="text-xs">
                    <p className="font-bold text-slate-800 dark:text-white">Healthy Stock (&gt;20 KG)</p>
                    <p className="text-slate-400">{products.filter((p) => p.stock >= 20).length} Products</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 rtl:space-x-reverse p-3 bg-white dark:bg-slate-800 rounded-lg shadow-sm">
                  <span className="w-3.5 h-3.5 bg-amber-500 rounded-full"></span>
                  <div className="text-xs">
                    <p className="font-bold text-slate-800 dark:text-white">Medium Stock (&lt;20 KG)</p>
                    <p className="text-slate-400">{products.filter((p) => p.stock >= 5 && p.stock < 20).length} Products</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 rtl:space-x-reverse p-3 bg-white dark:bg-slate-800 rounded-lg shadow-sm animate-pulse">
                  <span className="w-3.5 h-3.5 bg-rose-500 rounded-full"></span>
                  <div className="text-xs">
                    <p className="font-bold text-slate-800 dark:text-white">Critical Stock (&lt;5 KG)</p>
                    <p className="text-slate-400">{products.filter((p) => p.stock < 5).length} Products</p>
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left rtl:text-right border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 text-xs font-semibold text-slate-400 uppercase">
                      <th className="px-6 py-4">Product</th>
                      <th className="px-6 py-4">Available Qty</th>
                      <th className="px-6 py-4">Status Indicator</th>
                      <th className="px-6 py-4">Update Stock</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                    {products.map((p) => {
                      const stockInfo = getStockStatus(p.stock);
                      return (
                        <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-all">
                          <td className="px-6 py-4 flex items-center space-x-3 rtl:space-x-reverse">
                            <img src={p.image_url} alt={p.name_en} className="w-8 h-8 object-cover rounded" />
                            <span className="font-semibold text-slate-800 dark:text-white">{p.name_en}</span>
                          </td>
                          <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">
                            {p.stock} {p.unit}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${stockInfo.color}`}>
                              {stockInfo.label}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center space-x-1 rtl:space-x-reverse">
                              <button
                                onClick={() => updateProduct({ ...p, stock: Math.max(0, p.stock - 5) })}
                                className="px-2 py-0.5 border border-slate-200 dark:border-slate-700 rounded hover:bg-slate-100 dark:hover:bg-slate-800 font-bold"
                              >
                                -5
                              </button>
                              <button
                                onClick={() => updateProduct({ ...p, stock: p.stock + 5 })}
                                className="px-2 py-0.5 border border-slate-200 dark:border-slate-700 rounded hover:bg-slate-100 dark:hover:bg-slate-800 font-bold"
                              >
                                +5
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 5. Settings */}
          {activeTab === "settings" && (
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-6">
              <h3 className="text-lg font-semibold text-slate-800 dark:text-white">System Settings</h3>
              
              <div className="space-y-4 max-w-md">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Default Delivery Fee Setup (Morocco)
                  </label>
                  <p className="text-xs text-slate-400 mb-3">Zone-specific fees are hardcoded into the map calculations to prevent tampering: Maarif (10 MAD), Anfa (15 MAD), Ain Diab (20 MAD), California (22 MAD).</p>
                  <input
                    type="text"
                    disabled
                    value="Casablanca Delivery Rules Applied"
                    className="w-full text-sm bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-500 cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Demo Mode Simulator
                  </label>
                  <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/50 rounded-lg p-3 text-xs text-emerald-800 dark:text-emerald-400 leading-relaxed">
                    This admin panel automatically updates state stored in <code className="bg-emerald-100 dark:bg-emerald-900 px-1 rounded">localStorage</code>. Clear your browser cache or run in guest mode to reset all catalog prices and stocks back to the preloaded defaults.
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Add / Edit Product Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-[999] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-xl rounded-2xl shadow-xl overflow-hidden border border-slate-200 dark:border-slate-800 max-h-[90vh] flex flex-col">
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
              <h3 className="font-bold text-slate-800 dark:text-white">
                {editingProduct ? "Edit Product Details" : "Register New Product"}
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-2xl font-normal"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 flex-1">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">{t.productNameEn}</label>
                  <input
                    type="text"
                    required
                    value={nameEn}
                    onChange={(e) => setNameEn(e.target.value)}
                    placeholder="Avocado"
                    className="w-full text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">{t.productNameFr}</label>
                  <input
                    type="text"
                    required
                    value={nameFr}
                    onChange={(e) => setNameFr(e.target.value)}
                    placeholder="Avocat"
                    className="w-full text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">{t.productNameAr}</label>
                  <input
                    type="text"
                    required
                    value={nameAr}
                    onChange={(e) => setNameAr(e.target.value)}
                    placeholder="أفوكادو"
                    className="w-full text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 focus:ring-1 focus:ring-emerald-500 focus:outline-none text-right"
                    dir="rtl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">{t.priceMad}</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">{t.stockKg}</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={stock}
                    onChange={(e) => setStock(Number(e.target.value))}
                    className="w-full text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">{t.category}</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name_en}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">{t.imageUrl}</label>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">{t.origin} (EN)</label>
                  <input
                    type="text"
                    value={originEn}
                    onChange={(e) => setOriginEn(e.target.value)}
                    className="w-full text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">{t.origin} (FR)</label>
                  <input
                    type="text"
                    value={originFr}
                    onChange={(e) => setOriginFr(e.target.value)}
                    className="w-full text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">{t.origin} (AR)</label>
                  <input
                    type="text"
                    value={originAr}
                    onChange={(e) => setOriginAr(e.target.value)}
                    className="w-full text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 focus:ring-1 focus:ring-emerald-500 text-right"
                    dir="rtl"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">{t.descriptionEn}</label>
                  <textarea
                    rows={2}
                    value={descEn}
                    onChange={(e) => setDescEn(e.target.value)}
                    className="w-full text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">{t.descriptionFr}</label>
                  <textarea
                    rows={2}
                    value={descFr}
                    onChange={(e) => setDescFr(e.target.value)}
                    className="w-full text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">{t.descriptionAr}</label>
                  <textarea
                    rows={2}
                    value={descAr}
                    onChange={(e) => setDescAr(e.target.value)}
                    className="w-full text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 focus:ring-1 focus:ring-emerald-500 text-right"
                    dir="rtl"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end space-x-2 rtl:space-x-reverse">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-sm transition-all"
                >
                  {t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
