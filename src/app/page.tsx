"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useApp, Product, Order, OrderStatus } from "../context/AppContext";
import { translations } from "../utils/translations";
import MapLoader from "../components/MapLoader";
import AdminDashboard from "../components/AdminDashboard";
import {
  Search,
  ShoppingCart,
  MapPin,
  Globe,
  Sun,
  Moon,
  ChevronRight,
  ChevronLeft,
  User,
  ArrowRight,
  ArrowLeft,
  Plus,
  Minus,
  X,
  Clock,
  CheckCircle,
  Truck,
  PackageCheck,
  Send,
  SlidersHorizontal,
  ChevronDown,
  Info,
  Lock
} from "lucide-react";

export default function Home() {
  const {
    language,
    dir,
    theme,
    products,
    categories,
    cart,
    orders,
    activeOrder,
    setLanguage,
    toggleTheme,
    addToCart,
    removeFromCart,
    updateCartQty,
    placeOrder,
    setActiveOrder,
  } = useApp();

  const t = translations[language];

  // Screen Flow Management
  const [screen, setScreen] = useState<"splash" | "onboarding" | "login" | "store" | "admin">("splash");
  const [onboardingStep, setOnboardingStep] = useState(0);
  
  // Search & Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Active overlays/views
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<"cart" | "info" | "success">("cart");

  // Checkout inputs
  const [custName, setCustName] = useState("");
  const [custPhone, setCustPhone] = useState("");
  const [custAddress, setCustAddress] = useState("");
  const [lat, setLat] = useState(33.581);
  const [lng, setLng] = useState(-7.633);
  const [zone, setZone] = useState("Maarif");
  const [fee, setFee] = useState(10);
  const [deliveryTime, setDeliveryTime] = useState("45m");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "pickup">("cod");

  // Track active customer tab
  const [storeTab, setStoreTab] = useState<"browse" | "track">("browse");

  // Splash screen transition timer
  useEffect(() => {
    if (screen === "splash") {
      const timer = setTimeout(() => {
        setScreen("onboarding");
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [screen]);

  // Cart helper calculations
  const cartSubtotal = useMemo(() => {
    return cart.reduce((acc, item) => acc + item.product.price_mad * item.quantity, 0);
  }, [cart]);

  const cartTotal = useMemo(() => {
    return cartSubtotal + fee;
  }, [cartSubtotal, fee]);

  // Moroccan specific category colors
  const catColors: Record<string, string> = {
    cat1: "bg-red-50 text-red-600 dark:bg-red-950/20 dark:text-red-400",
    cat2: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400",
    cat3: "bg-teal-50 text-teal-600 dark:bg-teal-950/20 dark:text-teal-400",
    cat4: "bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400",
    cat5: "bg-yellow-50 text-yellow-600 dark:bg-yellow-950/20 dark:text-yellow-400",
    cat6: "bg-green-50 text-green-600 dark:bg-green-950/20 dark:text-green-400",
  };

  // Pre-filter products based on category and search query
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const name = (language === "ar" ? p.name_ar : language === "fr" ? p.name_fr : p.name_en).toLowerCase();
      const matchesSearch = name.includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory ? p.category_id === selectedCategory : true;
      return matchesSearch && matchesCategory && p.active;
    });
  }, [products, searchQuery, selectedCategory, language]);

  // Fetch localization terms for products dynamically
  const getProdName = (p: Product) => {
    if (language === "ar") return p.name_ar;
    if (language === "fr") return p.name_fr;
    return p.name_en;
  };

  const getProdDesc = (p: Product) => {
    if (language === "ar") return p.description_ar;
    if (language === "fr") return p.description_fr;
    return p.description_en;
  };

  const getProdOrigin = (p: Product) => {
    if (language === "ar") return p.origin_ar || "مزرعة محلية";
    if (language === "fr") return p.origin_fr || "Ferme Locale";
    return p.origin_en || "Local Farm";
  };

  const handleLocationPicked = (latitude: number, longitude: number, zoneName: string, deliveryFee: number) => {
    setLat(latitude);
    setLng(longitude);
    setZone(zoneName);
    setFee(deliveryFee);
  };

  // Submit Order via Local State & Trigger Success
  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!custName || !custPhone || !custAddress) return;

    const order = placeOrder({
      customerName: custName,
      customerPhone: custPhone,
      customerAddress: custAddress,
      latitude: lat,
      longitude: lng,
      deliveryZone: zone,
      deliveryFee: fee,
    });

    setCheckoutStep("success");
    setStoreTab("track");
  };

  // Generate WhatsApp order details template (Moroccan Favorite feature)
  const handleSendWhatsApp = () => {
    if (!activeOrder) return;
    
    let message = `*SoukFresh Order #${activeOrder.id.replace("sf_order_", "")}*\n`;
    message += `----------------------------\n`;
    message += `👤 *Client:* ${activeOrder.customerName}\n`;
    message += `📞 *Tel:* ${activeOrder.customerPhone}\n`;
    message += `📍 *Zone:* ${activeOrder.deliveryZone}\n`;
    message += `🏠 *Adresse:* ${activeOrder.customerAddress}\n`;
    message += `⏰ *Livraison:* ${deliveryTime === "45m" ? "45 Minutes" : "2 Heures"}\n`;
    message += `----------------------------\n`;
    message += `🛒 *Produits Commandés:*\n`;
    
    activeOrder.items.forEach((item) => {
      message += `• ${item.quantity}x ${item.productNameEn} (${item.price} MAD/u)\n`;
    });
    
    message += `----------------------------\n`;
    message += `🚚 *Frais de zone:* ${activeOrder.deliveryFee} MAD\n`;
    message += `💰 *TOTAL A PAYER:* *${activeOrder.totalPrice} MAD*\n\n`;
    message += `Merci de valider ma commande via Cash On Delivery! 🍎🥦`;

    const encoded = encodeURIComponent(message);
    window.open(`https://wa.me/212600000000?text=${encoded}`, "_blank");
  };

  // Live order status timeline node calculator
  const getStatusStepClass = (orderStatus: OrderStatus, step: OrderStatus) => {
    const stepsOrder: OrderStatus[] = ["pending", "preparing", "out_for_delivery", "delivered"];
    const currentIdx = stepsOrder.indexOf(orderStatus);
    const stepIdx = stepsOrder.indexOf(step);

    if (orderStatus === "cancelled") {
      return "border-rose-500 text-rose-500 bg-rose-50 dark:bg-rose-950/20";
    }

    if (stepIdx <= currentIdx) {
      return "border-emerald-500 text-white bg-emerald-500 shadow-md shadow-emerald-500/25";
    }

    return "border-slate-300 text-slate-400 dark:border-slate-700 bg-white dark:bg-slate-900";
  };

  const getOrderStatusLabel = (status: OrderStatus) => {
    if (status === "pending") return t.statusPending;
    if (status === "preparing") return t.statusPreparing;
    if (status === "out_for_delivery") return t.statusOutForDelivery;
    if (status === "delivered") return t.statusDelivered;
    return t.statusCancelled;
  };

  // Rendering conditional screen branches
  if (screen === "admin") {
    return (
      <div className={theme === "dark" ? "dark" : ""}>
        <AdminDashboard />
      </div>
    );
  }

  return (
    <div className={`${theme === "dark" ? "dark bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-800"} min-h-screen transition-colors duration-300 font-sans`} dir={dir}>
      {/* Dynamic LTR/RTL wrapper classes */}
      
      {/* 1. Splash Screen */}
      {screen === "splash" && (
        <div className="fixed inset-0 bg-gradient-to-br from-emerald-600 via-emerald-500 to-teal-700 z-[9999] flex flex-col items-center justify-center text-white px-4 text-center">
          <div className="float-animation flex flex-col items-center space-y-4">
            {/* Custom vector SVG basket loader icon */}
            <div className="w-24 h-24 bg-white/10 backdrop-blur-md rounded-full border border-white/20 flex items-center justify-center shadow-2xl relative overflow-hidden">
              <span className="text-5xl">🧺</span>
              <div className="absolute inset-0 bg-gradient-to-tr from-orange-400/20 to-transparent"></div>
            </div>
            <div className="space-y-1">
              <h1 className="text-4xl font-extrabold tracking-tight drop-shadow">FreshFlow</h1>
              <p className="text-xs uppercase tracking-widest text-emerald-100/80 font-semibold">
                {t.appName} Casablanca
              </p>
            </div>
          </div>

          <p className="absolute bottom-10 text-sm font-medium tracking-wide text-emerald-100/70 animate-pulse">
            {t.splashText}
          </p>
        </div>
      )}

      {/* 2. Onboarding Screen */}
      {screen === "onboarding" && (
        <div className="fixed inset-0 bg-white dark:bg-slate-950 z-[999] flex flex-col h-full justify-between p-6">
          {/* Header language picker */}
          <div className="flex justify-between items-center">
            <span className="text-lg font-black text-emerald-600 dark:text-emerald-400">{t.appName}</span>
            <div className="flex space-x-2 rtl:space-x-reverse text-xs font-bold bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
              <button onClick={() => setLanguage("en")} className={`px-2.5 py-1 rounded ${language === "en" ? "bg-white dark:bg-slate-700 shadow-sm" : "opacity-60"}`}>EN</button>
              <button onClick={() => setLanguage("fr")} className={`px-2.5 py-1 rounded ${language === "fr" ? "bg-white dark:bg-slate-700 shadow-sm" : "opacity-60"}`}>FR</button>
              <button onClick={() => setLanguage("ar")} className={`px-2.5 py-1 rounded ${language === "ar" ? "bg-white dark:bg-slate-700 shadow-sm" : "opacity-60"}`}>AR</button>
            </div>
          </div>

          {/* Graphic & Slogans slider */}
          <div className="my-auto max-w-sm mx-auto text-center space-y-6">
            <div className="w-56 h-56 mx-auto rounded-full bg-emerald-50 dark:bg-emerald-950/20 flex items-center justify-center text-8xl shadow-inner relative float-animation">
              {onboardingStep === 0 && "🍊"}
              {onboardingStep === 1 && "🤝"}
              {onboardingStep === 2 && "⚡"}
              <div className="absolute inset-0 border-2 border-dashed border-emerald-500/30 rounded-full animate-spin" style={{ animationDuration: "12s" }}></div>
            </div>

            <div className="space-y-2.5 px-4 min-h-[140px]">
              <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
                {onboardingStep === 0 && t.onboarding1Title}
                {onboardingStep === 1 && t.onboarding2Title}
                {onboardingStep === 2 && t.onboarding3Title}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                {onboardingStep === 0 && t.onboarding1Desc}
                {onboardingStep === 1 && t.onboarding2Desc}
                {onboardingStep === 2 && t.onboarding3Desc}
              </p>
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="max-w-md mx-auto w-full space-y-4">
            {/* Slider dots indicators */}
            <div className="flex justify-center space-x-2 rtl:space-x-reverse">
              {[0, 1, 2].map((idx) => (
                <span
                  key={idx}
                  className={`h-2.5 rounded-full transition-all duration-300 ${
                    onboardingStep === idx ? "w-6 bg-emerald-500" : "w-2.5 bg-slate-200 dark:bg-slate-800"
                  }`}
                ></span>
              ))}
            </div>

            <div className="flex items-center justify-between pt-4">
              <button
                onClick={() => setScreen("login")}
                className="text-sm font-semibold text-slate-400 dark:text-slate-500 hover:text-slate-600"
              >
                {t.skip}
              </button>
              <button
                onClick={() => {
                  if (onboardingStep < 2) {
                    setOnboardingStep(onboardingStep + 1);
                  } else {
                    setScreen("login");
                  }
                }}
                className="flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-md transition-all rtl:space-x-reverse"
              >
                <span>{onboardingStep === 2 ? t.getStarted : t.next}</span>
                {dir === "ltr" ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Login Screen */}
      {screen === "login" && (
        <div className="fixed inset-0 bg-slate-50 dark:bg-slate-950 z-[99] flex flex-col justify-center px-6 py-12">
          <div className="max-w-md mx-auto w-full space-y-8 glass p-6 md:p-8 rounded-2xl shadow-xl">
            <div className="text-center space-y-2">
              <span className="text-4xl">🧺</span>
              <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">SoukFresh</h2>
              <p className="text-xs font-semibold tracking-wider text-emerald-500 uppercase">
                Casablanca Local Delivery
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  {t.email}
                </label>
                <input
                  type="email"
                  defaultValue="demo@soukfresh.ma"
                  className="w-full text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:text-white shadow-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  {t.password}
                </label>
                <input
                  type="password"
                  defaultValue="123456"
                  className="w-full text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:text-white shadow-sm"
                />
              </div>

              <div className="pt-2 grid grid-cols-2 gap-3">
                <button
                  onClick={() => setScreen("store")}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-xl text-sm shadow-md transition-all"
                >
                  {t.login}
                </button>
                <button
                  onClick={() => setScreen("store")}
                  className="border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold py-3 px-4 rounded-xl text-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
                >
                  {t.register}
                </button>
              </div>

              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
                <span className="flex-shrink mx-4 text-xs font-bold text-slate-400 uppercase">Or</span>
                <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
              </div>

              <button
                onClick={() => setScreen("store")}
                className="w-full bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold py-3 rounded-xl text-sm transition-all"
              >
                {t.continueAsGuest}
              </button>
            </div>

            <div className="text-center">
              <button
                onClick={() => setScreen("admin")}
                className="inline-flex items-center gap-1.5 text-xs text-amber-500 font-bold hover:underline"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Go to Admin Dashboard</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Home / Main Store Catalog View */}
      {screen === "store" && (
        <div className="pb-24 max-w-6xl mx-auto px-4 md:px-6">
          {/* Header Bar */}
          <header className="sticky top-0 bg-slate-50/85 dark:bg-slate-950/85 backdrop-blur-md z-40 py-4 flex flex-col md:flex-row justify-between items-center gap-4 border-b border-slate-100 dark:border-slate-900/50">
            {/* Brand Logo & active zone location */}
            <div className="flex items-center justify-between w-full md:w-auto">
              <div className="space-y-0.5">
                <div className="flex items-center space-x-2 rtl:space-x-reverse">
                  <span className="text-2xl font-black bg-gradient-to-r from-emerald-500 to-orange-500 bg-clip-text text-transparent">
                    {t.appName}
                  </span>
                </div>
                <button
                  onClick={() => {
                    setStoreTab("browse");
                    setCheckoutStep("info");
                    setIsCartOpen(true);
                  }}
                  className="flex items-center text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  <MapPin className="w-3.5 h-3.5 mr-1 rtl:ml-1 shrink-0" />
                  <span>📍 {zone}, Casablanca</span>
                </button>
              </div>

              {/* Utility shortcuts: language, theme, Admin panel, cart in mobile */}
              <div className="flex items-center space-x-2 rtl:space-x-reverse md:hidden">
                <button
                  onClick={() => setScreen("admin")}
                  className="p-2 bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 rounded-lg text-xs font-semibold border border-amber-100 dark:border-amber-900/30"
                >
                  Admin
                </button>
                <button
                  onClick={() => setIsCartOpen(true)}
                  className="relative p-2 bg-emerald-500 text-white rounded-lg"
                >
                  <ShoppingCart className="w-4 h-4" />
                  {cart.length > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 bg-orange-500 text-[10px] w-4.5 h-4.5 rounded-full flex items-center justify-center font-bold">
                      {cart.reduce((sum, item) => sum + item.quantity, 0)}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* Middle Search & Utility section */}
            <div className="flex items-center gap-3 w-full md:w-auto flex-1 md:max-w-md">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400 rtl:right-3 rtl:left-auto" />
                <input
                  type="text"
                  placeholder={t.searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2.5 pl-9 pr-4 rtl:pr-9 rtl:pl-4 focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:text-white"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery("")} className="absolute right-3 top-3 rtl:left-3 rtl:right-auto text-slate-400">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Desktop Settings / Controls */}
            <div className="hidden md:flex items-center space-x-3 rtl:space-x-reverse">
              {/* Language selections */}
              <div className="flex space-x-1 rtl:space-x-reverse text-[10px] font-bold bg-white dark:bg-slate-900 rounded-lg p-1 border border-slate-200 dark:border-slate-800">
                <button onClick={() => setLanguage("en")} className={`px-2 py-0.5 rounded ${language === "en" ? "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-white" : "opacity-60"}`}>EN</button>
                <button onClick={() => setLanguage("fr")} className={`px-2 py-0.5 rounded ${language === "fr" ? "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-white" : "opacity-60"}`}>FR</button>
                <button onClick={() => setLanguage("ar")} className={`px-2 py-0.5 rounded ${language === "ar" ? "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-white" : "opacity-60"}`}>عربي</button>
              </div>

              {/* Theme toggle */}
              <button
                onClick={toggleTheme}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400 transition-all"
              >
                {theme === "dark" ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
              </button>

              {/* Admin Panel button */}
              <button
                onClick={() => setScreen("admin")}
                className="flex items-center space-x-1 text-xs font-semibold bg-amber-500 hover:bg-amber-600 text-white px-3 py-2 rounded-xl shadow-sm transition-all"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Admin Panel</span>
              </button>

              {/* Cart Drawer activator */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="relative flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-xs shadow-sm transition-all rtl:space-x-reverse"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>{t.cart}</span>
                {cart.length > 0 && (
                  <span className="bg-orange-500 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold">
                    {cart.reduce((sum, item) => sum + item.quantity, 0)}
                  </span>
                )}
              </button>
            </div>
          </header>

          {/* Dynamic tabs navigation: Store catalog vs Order tracking */}
          <div className="flex border-b border-slate-200 dark:border-slate-800 my-4 text-sm font-semibold">
            <button
              onClick={() => setStoreTab("browse")}
              className={`pb-3 px-4 border-b-2 transition-all ${
                storeTab === "browse" ? "border-emerald-500 text-emerald-600 dark:text-emerald-400" : "border-transparent text-slate-400"
              }`}
            >
              Browse Groceries
            </button>
            {activeOrder && (
              <button
                onClick={() => setStoreTab("track")}
                className={`pb-3 px-4 border-b-2 transition-all flex items-center gap-1.5 ${
                  storeTab === "track" ? "border-emerald-500 text-emerald-600 dark:text-emerald-400" : "border-transparent text-slate-400"
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                Track Active Order (#{activeOrder.id.replace("sf_order_", "")})
              </button>
            )}
          </div>

          {/* Browse Mode Layout */}
          {storeTab === "browse" && (
            <>
              {/* Promo Banner Card */}
              <div className="bg-gradient-to-r from-emerald-500 to-teal-600 dark:from-emerald-700 dark:to-teal-800 rounded-2xl p-6 text-white relative overflow-hidden shadow-md my-4">
                <div className="max-w-md space-y-2 relative z-10">
                  <span className="bg-orange-500 text-white text-[10px] uppercase font-extrabold px-2 py-0.5 rounded-full tracking-wider">
                    Moroccan Harvest
                  </span>
                  <h3 className="text-2xl md:text-3xl font-extrabold">{t.promotionalBannerTitle}</h3>
                  <p className="text-sm text-emerald-100 font-medium">
                    {t.promotionalBannerSubtitle}
                  </p>
                </div>
                {/* Decorative floating fruit icons */}
                <div className="absolute -right-8 -bottom-8 text-9xl opacity-15 rotate-12 pointer-events-none font-bold">
                  🥬🍓🍊
                </div>
              </div>

              {/* Category scroll box */}
              <div className="space-y-3 my-6">
                <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm uppercase tracking-wider">
                  {t.categories}
                </h4>
                <div className="flex space-x-3 rtl:space-x-reverse overflow-x-auto no-scrollbar py-2">
                  <button
                    onClick={() => setSelectedCategory(null)}
                    className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-all border ${
                      selectedCategory === null
                        ? "bg-slate-800 border-slate-800 text-white dark:bg-slate-100 dark:border-white dark:text-slate-900"
                        : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    <span>All Products</span>
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`flex items-center space-x-2 rtl:space-x-reverse px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-all border ${
                        selectedCategory === cat.id
                          ? "bg-slate-800 border-slate-800 text-white dark:bg-slate-100 dark:border-white dark:text-slate-900"
                          : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      <span className="text-sm">{cat.icon}</span>
                      <span>{language === "ar" ? cat.name_ar : language === "fr" ? cat.name_fr : cat.name_en}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Products Catalog Grid */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm uppercase tracking-wider">
                    {selectedCategory ? `${categories.find((c) => c.id === selectedCategory)?.name_en} Listing` : t.popularProducts}
                  </h4>
                  <span className="text-xs text-slate-400">{filteredProducts.length} Items Available</span>
                </div>

                {filteredProducts.length === 0 ? (
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center text-slate-400 text-sm">
                    No products found matching your search.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                    {filteredProducts.map((p) => {
                      const isLowStock = p.stock < 5;
                      const hasNoStock = p.stock <= 0;
                      return (
                        <div
                          key={p.id}
                          className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-900 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between group cursor-pointer"
                          onClick={() => setSelectedProduct(p)}
                        >
                          <div className="relative aspect-square overflow-hidden bg-slate-100 dark:bg-slate-800">
                            <img
                              src={p.image_url}
                              alt={p.name_en}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            {/* Stock badges */}
                            {hasNoStock ? (
                              <span className="absolute top-2 left-2 rtl:right-2 rtl:left-auto bg-slate-900/80 backdrop-blur-sm text-white text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full">
                                {t.stockOut}
                              </span>
                            ) : isLowStock ? (
                              <span className="absolute top-2 left-2 rtl:right-2 rtl:left-auto bg-rose-500 text-white text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full animate-pulse">
                                {t.stockLow}
                              </span>
                            ) : (
                              <span className="absolute top-2 left-2 /rtl:right-2 /rtl:left-auto bg-emerald-500/90 backdrop-blur-sm text-white text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full">
                                {t.stockAvailable}
                              </span>
                            )}
                            {/* Category Badge overlay */}
                            <span className={`absolute bottom-2 right-2 rtl:left-2 rtl:right-auto text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full ${catColors[p.category_id] || "bg-slate-100 text-slate-500"}`}>
                              {categories.find((c) => c.id === p.category_id)?.name_en}
                            </span>
                          </div>

                          <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                            <div className="space-y-1">
                              <p className="text-[10px] text-slate-400 font-bold">{getProdOrigin(p)}</p>
                              <h5 className="font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors line-clamp-1">
                                {getProdName(p)}
                              </h5>
                            </div>

                            <div className="flex items-center justify-between pt-2">
                              <div>
                                <span className="text-base font-extrabold text-slate-900 dark:text-white">
                                  {p.price_mad}
                                </span>
                                <span className="text-[10px] text-slate-400 font-medium ml-1 rtl:mr-1">
                                  {t.madPerKg}
                                </span>
                              </div>

                              <button
                                onClick={(e) => {
                                  e.stopPropagation(); // prevent modal launch
                                  if (hasNoStock) return;
                                  addToCart(p, 1);
                                }}
                                disabled={hasNoStock}
                                className={`p-2 rounded-xl transition-all ${
                                  hasNoStock
                                    ? "bg-slate-200 text-slate-400 dark:bg-slate-800 cursor-not-allowed"
                                    : "bg-emerald-500 hover:bg-emerald-600 text-white active:scale-95 shadow-sm"
                                }`}
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}

          {/* Active Order Live Tracking Mode Layout */}
          {storeTab === "track" && activeOrder && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="space-y-1">
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">
                    {t.liveTracking}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {t.orderNumber}: #{activeOrder.id.replace("sf_order_", "")}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Placed: {new Date(activeOrder.createdAt).toLocaleTimeString()}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-xs text-slate-400">{t.estimatedDelivery}</p>
                  <p className="text-2xl font-black text-slate-900 dark:text-white">45 {t.mins}</p>
                </div>
              </div>

              {/* Status Visual Timeline Progress (Updates in real time from admin changes!) */}
              <div className="py-6">
                <div className="relative flex justify-between items-center w-full max-w-lg mx-auto">
                  {/* Progress Connector Lines */}
                  <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1 bg-slate-200 dark:bg-slate-800 -z-10"></div>
                  <div
                    className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-emerald-500 transition-all duration-500 -z-10"
                    style={{
                      width:
                        activeOrder.status === "pending"
                          ? "0%"
                          : activeOrder.status === "preparing"
                          ? "33%"
                          : activeOrder.status === "out_for_delivery"
                          ? "66%"
                          : activeOrder.status === "delivered"
                          ? "100%"
                          : "0%",
                      right: dir === "rtl" ? "auto" : undefined,
                      left: dir === "rtl" ? undefined : "0%",
                    }}
                  ></div>

                  {/* Status Timeline Nodes */}
                  <div className="flex flex-col items-center space-y-2 relative">
                    <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all ${getStatusStepClass(activeOrder.status, "pending")}`}>
                      <Clock className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider">{t.statusPending}</span>
                  </div>

                  <div className="flex flex-col items-center space-y-2 relative">
                    <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all ${getStatusStepClass(activeOrder.status, "preparing")}`}>
                      <SlidersHorizontal className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider">Preparing</span>
                  </div>

                  <div className="flex flex-col items-center space-y-2 relative">
                    <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all ${getStatusStepClass(activeOrder.status, "out_for_delivery")}`}>
                      <Truck className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider">On Way</span>
                  </div>

                  <div className="flex flex-col items-center space-y-2 relative">
                    <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all ${getStatusStepClass(activeOrder.status, "delivered")}`}>
                      <PackageCheck className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider">{t.statusDelivered}</span>
                  </div>
                </div>
              </div>

              {/* Order Info & WhatsApp CTA */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 dark:bg-slate-900/50 p-5 rounded-2xl border border-slate-100 dark:border-slate-800">
                <div className="space-y-3">
                  <h4 className="font-bold text-xs text-slate-400 uppercase tracking-wider">Shipping Details</h4>
                  <div className="text-sm space-y-1.5 text-slate-700 dark:text-slate-300">
                    <p><b>Name:</b> {activeOrder.customerName}</p>
                    <p><b>Phone:</b> {activeOrder.customerPhone}</p>
                    <p><b>Delivery Zone:</b> {activeOrder.deliveryZone} ({activeOrder.deliveryFee} MAD fee)</p>
                    <p><b>Address:</b> {activeOrder.customerAddress}</p>
                  </div>
                </div>

                <div className="flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <h4 className="font-bold text-xs text-slate-400 uppercase tracking-wider">Order Summary</h4>
                    <div className="text-sm">
                      <p className="font-bold text-slate-900 dark:text-white">Total: {activeOrder.totalPrice} MAD</p>
                      <p className="text-xs text-slate-400">Paid via Cash On Delivery</p>
                    </div>
                  </div>

                  {/* Impressive WhatsApp trigger button */}
                  <button
                    onClick={handleSendWhatsApp}
                    className="flex items-center justify-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-xl text-xs shadow-md transition-all mt-4 rtl:space-x-reverse"
                  >
                    <Send className="w-4.5 h-4.5" />
                    <span>{t.whatsappOrder}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Bottom Sticky Tab Navigation Bar (Customer Mobile Layout) */}
      {screen === "store" && (
        <div className="fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 z-40 py-2.5 px-6 flex justify-between items-center shadow-lg md:hidden">
          <button
            onClick={() => {
              setStoreTab("browse");
            }}
            className={`flex flex-col items-center space-y-1 ${
              storeTab === "browse" ? "text-emerald-500 font-bold" : "text-slate-400"
            }`}
          >
            <span className="text-lg">🍎</span>
            <span className="text-[10px]">Shop</span>
          </button>
          
          <button
            onClick={() => setIsCartOpen(true)}
            className="flex flex-col items-center space-y-1 text-slate-400 relative"
          >
            <span className="text-lg">🛒</span>
            <span className="text-[10px]">Cart</span>
            {cart.length > 0 && (
              <span className="absolute top-0 right-1.5 bg-orange-500 text-white text-[9px] w-4.5 h-4.5 rounded-full flex items-center justify-center font-bold">
                {cart.reduce((sum, item) => sum + item.quantity, 0)}
              </span>
            )}
          </button>

          {activeOrder && (
            <button
              onClick={() => {
                setStoreTab("track");
              }}
              className={`flex flex-col items-center space-y-1 ${
                storeTab === "track" ? "text-emerald-500 font-bold" : "text-slate-400"
              }`}
            >
              <span className="text-lg animate-pulse">📍</span>
              <span className="text-[10px]">Track</span>
            </button>
          )}

          <button
            onClick={() => setScreen("admin")}
            className="flex flex-col items-center space-y-1 text-slate-400"
          >
            <span className="text-lg">⚙</span>
            <span className="text-[10px]">Admin</span>
          </button>
        </div>
      )}

      {/* 5. Product Details Modal Dialog */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-[999] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl shadow-xl overflow-hidden border border-slate-200 dark:border-slate-800">
            {/* Gallery Image */}
            <div className="relative h-60 bg-slate-100 dark:bg-slate-800">
              <img src={selectedProduct.image_url} alt={selectedProduct.name_en} className="w-full h-full object-cover" />
              <button
                onClick={() => setSelectedProduct(null)}
                className="absolute top-4 right-4 bg-white/80 dark:bg-slate-800/80 p-2 rounded-full text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              <div className="space-y-1">
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20 px-2.5 py-0.5 rounded-full">
                  📍 {getProdOrigin(selectedProduct)}
                </span>
                <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1.5">
                  {getProdName(selectedProduct)}
                </h3>
                <div className="flex items-center space-x-1 rtl:space-x-reverse pt-1">
                  <span className="text-xl font-black text-slate-900 dark:text-white">{selectedProduct.price_mad} MAD</span>
                  <span className="text-xs text-slate-400 font-medium">/ {selectedProduct.unit}</span>
                </div>
              </div>

              <div className="space-y-1.5 border-t border-slate-100 dark:border-slate-800 pt-3">
                <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t.description}</h5>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {getProdDesc(selectedProduct)}
                </p>
              </div>

              {/* Add to Cart Footer Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
                <div className="text-xs">
                  <p className="text-slate-400">{t.inventoryStatus}</p>
                  <p className={`font-semibold ${selectedProduct.stock < 5 ? "text-rose-500 animate-pulse" : "text-emerald-500"}`}>
                    {selectedProduct.stock} {selectedProduct.unit} {t.stockAvailable}
                  </p>
                </div>

                <button
                  onClick={() => {
                    if (selectedProduct.stock <= 0) return;
                    addToCart(selectedProduct, 1);
                    setSelectedProduct(null);
                  }}
                  disabled={selectedProduct.stock <= 0}
                  className={`px-6 py-3 rounded-2xl font-bold text-xs flex items-center space-x-2 rtl:space-x-reverse transition-all shadow-md ${
                    selectedProduct.stock <= 0
                      ? "bg-slate-200 text-slate-400 dark:bg-slate-800 cursor-not-allowed"
                      : "bg-emerald-600 hover:bg-emerald-700 text-white"
                  }`}
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>{t.addToCart}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6 & 7. Side Drawer - Shopping Cart & Checkout Map Flow */}
      {isCartOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-[999] flex justify-end">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md h-full flex flex-col shadow-2xl overflow-hidden border-l border-slate-200 dark:border-slate-800">
            {/* Drawer Header */}
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
              <h3 className="font-extrabold text-slate-900 dark:text-white flex items-center space-x-2 rtl:space-x-reverse">
                <ShoppingCart className="w-5 h-5 text-emerald-500" />
                <span>{checkoutStep === "cart" ? t.cart : checkoutStep === "info" ? t.checkout : t.orderSuccess}</span>
              </h3>
              <button
                onClick={() => {
                  setIsCartOpen(false);
                  setCheckoutStep("cart");
                }}
                className="p-1 rounded-full text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cart step content */}
            {checkoutStep === "cart" && (
              <>
                <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
                  {cart.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                      <span className="text-6xl">🛒</span>
                      <p className="text-sm font-semibold text-slate-400">{t.cartEmpty}</p>
                      <button
                        onClick={() => setIsCartOpen(false)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 py-2.5 rounded-xl text-xs"
                      >
                        {t.continueShopping}
                      </button>
                    </div>
                  ) : (
                    cart.map((item) => (
                      <div key={item.product.id} className="flex space-x-3 rtl:space-x-reverse p-3 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-900/50">
                        <img src={item.product.image_url} alt={item.product.name_en} className="w-12 h-12 object-cover rounded-lg border border-slate-100 dark:border-slate-800" />
                        <div className="flex-1 space-y-1">
                          <h6 className="font-bold text-xs text-slate-900 dark:text-white">
                            {getProdName(item.product)}
                          </h6>
                          <p className="text-xs text-slate-400">{item.product.price_mad} MAD / {item.product.unit}</p>
                          <div className="flex items-center space-x-2 rtl:space-x-reverse pt-1">
                            <button
                              onClick={() => updateCartQty(item.product.id, item.quantity - 1)}
                              className="p-1 border border-slate-200 dark:border-slate-700 rounded bg-white dark:bg-slate-800 hover:bg-slate-50"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-xs font-bold w-4 text-center">{item.quantity}</span>
                            <button
                              onClick={() => updateCartQty(item.product.id, item.quantity + 1)}
                              className="p-1 border border-slate-200 dark:border-slate-700 rounded bg-white dark:bg-slate-800 hover:bg-slate-50"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                        <div className="text-right text-xs">
                          <p className="font-extrabold text-slate-950 dark:text-slate-100">{item.product.price_mad * item.quantity} MAD</p>
                          <button
                            onClick={() => removeFromCart(item.product.id)}
                            className="text-rose-500 text-[10px] hover:underline mt-2.5"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {cart.length > 0 && (
                  <div className="p-5 border-t border-slate-200 dark:border-slate-800 space-y-4">
                    <div className="text-xs space-y-1 text-slate-500">
                      <div className="flex justify-between">
                        <span>{t.subtotal}</span>
                        <span>{cartSubtotal} MAD</span>
                      </div>
                      <div className="flex justify-between">
                        <span>{t.deliveryFee}</span>
                        <span>{fee} MAD ({zone})</span>
                      </div>
                      <div className="flex justify-between text-sm font-bold text-slate-900 dark:text-white pt-2 border-t border-slate-100 dark:border-slate-800">
                        <span>{t.total}</span>
                        <span>{cartTotal} MAD</span>
                      </div>
                    </div>

                    <button
                      onClick={() => setCheckoutStep("info")}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-2xl text-xs shadow-md transition-all flex items-center justify-center space-x-1.5 rtl:space-x-reverse"
                    >
                      <span>{t.checkout}</span>
                      {dir === "ltr" ? <ArrowRight className="w-4.5 h-4.5" /> : <ArrowLeft className="w-4.5 h-4.5" />}
                    </button>
                  </div>
                )}
              </>
            )}

            {/* Checkout step: customer details & map picker */}
            {checkoutStep === "info" && (
              <form onSubmit={handleCheckoutSubmit} className="flex-1 overflow-y-auto p-5 space-y-4 no-scrollbar">
                <div className="space-y-3">
                  <h4 className="font-bold text-xs text-slate-400 uppercase tracking-wider">{t.customerInfo}</h4>
                  
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                      {t.fullName}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ali Bouzid"
                      value={custName}
                      onChange={(e) => setCustName(e.target.value)}
                      className="w-full text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                      {t.phone}
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+212 661 234567"
                      value={custPhone}
                      onChange={(e) => setCustPhone(e.target.value)}
                      className="w-full text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                      {t.address}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Rue Taha Hussein, Res. Yasmina"
                      value={custAddress}
                      onChange={(e) => setCustAddress(e.target.value)}
                      className="w-full text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                {/* Casablanca Map Picker */}
                <div className="space-y-2">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                    {t.pinLocation}
                  </label>
                  
                  <MapLoader
                    onLocationSelected={handleLocationPicked}
                    selectedZone={zone}
                    selectedLat={lat}
                    selectedLng={lng}
                  />
                </div>

                {/* Zone Info & Fee display */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                      {t.deliveryTime}
                    </label>
                    <select
                      value={deliveryTime}
                      onChange={(e) => setDeliveryTime(e.target.value)}
                      className="w-full text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 focus:outline-none"
                    >
                      <option value="45m">45 Minutes ({t.madPerKg.replace("/ KG", "").trim()} fee active)</option>
                      <option value="2h">Scheduled (Next 2 Hours)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                      {t.paymentMethod}
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value as "cod" | "pickup")}
                      className="w-full text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 focus:outline-none"
                    >
                      <option value="cod">{t.cashOnDelivery}</option>
                      <option value="pickup">{t.storePickup}</option>
                    </select>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="flex justify-between text-xs font-bold text-slate-900 dark:text-white">
                    <span>Order Total:</span>
                    <span>{cartTotal} MAD</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setCheckoutStep("cart")}
                      className="py-3 border border-slate-200 dark:border-slate-700 text-slate-500 rounded-xl text-xs font-semibold"
                    >
                      Back to Cart
                    </button>
                    <button
                      type="submit"
                      className="py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-md"
                    >
                      {t.placeOrder}
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* Success screen inside side drawer if preferred */}
            {checkoutStep === "success" && (
              <div className="flex-grow p-6 flex flex-col justify-center items-center text-center space-y-6">
                <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-950/40 rounded-full flex items-center justify-center text-3xl animate-bounce">
                  🎉
                </div>
                <div className="space-y-1">
                  <h4 className="font-extrabold text-slate-900 dark:text-white text-lg">
                    {t.orderSuccess}
                  </h4>
                  <p className="text-xs text-slate-400">
                    Your fresh items are being packed and will arrive in Casablanca shortly.
                  </p>
                </div>

                <div className="w-full bg-slate-50 dark:bg-slate-900/60 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
                  <p className="font-bold">Estimated Delivery: 45 Minutes</p>
                  <p className="opacity-75 mt-1">Zone: {zone} | Pay {cartTotal} MAD on delivery.</p>
                </div>

                <div className="w-full space-y-2">
                  <button
                    onClick={handleSendWhatsApp}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center space-x-1.5 rtl:space-x-reverse shadow-md"
                  >
                    <Send className="w-4 h-4" />
                    <span>{t.whatsappOrder}</span>
                  </button>
                  <button
                    onClick={() => {
                      setIsCartOpen(false);
                      setCheckoutStep("cart");
                    }}
                    className="w-full border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 font-bold py-3 rounded-xl text-xs"
                  >
                    Track Live Delivery Status
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
