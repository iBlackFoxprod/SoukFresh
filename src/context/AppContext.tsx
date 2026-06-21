"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { Language } from "../utils/translations";

export interface Product {
  id: string;
  name_en: string;
  name_fr: string;
  name_ar: string;
  description_en: string;
  description_fr: string;
  description_ar: string;
  price_mad: number;
  stock: number; // in KG or unit
  unit: string;
  image_url: string;
  category_id: string;
  featured: boolean;
  active: boolean;
  origin_en: string;
  origin_fr: string;
  origin_ar: string;
}

export interface Category {
  id: string;
  name_en: string;
  name_fr: string;
  name_ar: string;
  icon: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type OrderStatus = "pending" | "preparing" | "out_for_delivery" | "delivered" | "cancelled";

export interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  latitude: number;
  longitude: number;
  deliveryZone: string;
  deliveryFee: number;
  totalPrice: number;
  status: OrderStatus;
  items: {
    productId: string;
    productNameEn: string;
    productNameFr: string;
    productNameAr: string;
    quantity: number;
    price: number;
  }[];
  createdAt: string;
}

interface AppContextType {
  language: Language;
  dir: "ltr" | "rtl";
  theme: "light" | "dark";
  products: Product[];
  categories: Category[];
  cart: CartItem[];
  orders: Order[];
  activeOrder: Order | null;
  setLanguage: (lang: Language) => void;
  toggleTheme: () => void;
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQty: (productId: string, qty: number) => void;
  clearCart: () => void;
  placeOrder: (orderData: {
    customerName: string;
    customerPhone: string;
    customerAddress: string;
    latitude: number;
    longitude: number;
    deliveryZone: string;
    deliveryFee: number;
  }) => Order;
  addProduct: (product: Omit<Product, "id">) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  setActiveOrder: (order: Order | null) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const initialCategories: Category[] = [
  { id: "cat1", name_en: "Fruits", name_fr: "Fruits", name_ar: "الفواكه", icon: "🍎" },
  { id: "cat2", name_en: "Vegetables", name_fr: "Légumes", name_ar: "الخضروات", icon: "🥕" },
  { id: "cat3", name_en: "Herbs", name_fr: "Herbes", name_ar: "الأعشاب", icon: "🌿" },
  { id: "cat4", name_en: "Dry Fruits", name_fr: "Fruits Secs", name_ar: "الفواكه الجافة", icon: "🥜" },
  { id: "cat5", name_en: "Dairy", name_fr: "Produits Laitiers", name_ar: "الألبان", icon: "🥚" },
  { id: "cat6", name_en: "Organic", name_fr: "Biologique", name_ar: "العضوية", icon: "🍯" },
];

const initialProducts: Product[] = [
  {
    id: "p1",
    name_en: "Avocado",
    name_fr: "Avocat",
    name_ar: "أفوكادو",
    description_en: "Creamy, rich avocados, freshly picked from organic farms in Benslimane.",
    description_fr: "Avocats crémeux et riches, fraîchement cueillis dans des fermes biologiques à Benslimane.",
    description_ar: "أفوكادو غني وكريمي، مقطوف طازجاً من مزارع عضوية في بنسليمان.",
    price_mad: 22,
    stock: 45,
    unit: "KG",
    image_url: "https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=600&auto=format&fit=crop&q=60",
    category_id: "cat1",
    featured: true,
    active: true,
    origin_en: "Benslimane Farm",
    origin_fr: "Ferme Benslimane",
    origin_ar: "مزرعة بنسليمان"
  },
  {
    id: "p2",
    name_en: "Tomatoes",
    name_fr: "Tomates",
    name_ar: "طماطم",
    description_en: "Vibrant red, juicy tomatoes from Agadir, perfect for salads and cooking.",
    description_fr: "Tomates juteuses rouge vif d'Agadir, parfaites pour les salades et la cuisine.",
    description_ar: "طماطم حمراء نضرة وعصارية من أكادير، مثالية للسلطات والطهي.",
    price_mad: 12,
    stock: 4, // low stock for alert demo
    unit: "KG",
    image_url: "https://images.unsplash.com/photo-1595855759920-86582396756a?w=600&auto=format&fit=crop&q=60",
    category_id: "cat2",
    featured: true,
    active: true,
    origin_en: "Souss Valley",
    origin_fr: "Vallée du Souss",
    origin_ar: "سهل سوس"
  },
  {
    id: "p3",
    name_en: "Apples",
    name_fr: "Pommes",
    name_ar: "تفاح",
    description_en: "Sweet and crisp red apples from the high Atlas valley of Midelt.",
    description_fr: "Pommes rouges douces et croustillantes de la haute vallée de l'Atlas de Midelt.",
    description_ar: "تفاح أحمر حلو ومقرمش من وادي الأطلس الكبير بميدلت.",
    price_mad: 18,
    stock: 85,
    unit: "KG",
    image_url: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=600&auto=format&fit=crop&q=60",
    category_id: "cat1",
    featured: true,
    active: true,
    origin_en: "Midelt Orchard",
    origin_fr: "Vergers de Midelt",
    origin_ar: "بساتين ميدلت"
  },
  {
    id: "p4",
    name_en: "Bananas",
    name_fr: "Bananes",
    name_ar: "موز",
    description_en: "Sweet bananas grown in the tropical greenhouses of Souss-Massa.",
    description_fr: "Bananes douces cultivées dans les serres tropicales de Souss-Massa.",
    description_ar: "موز حلو مزروع في الدفيئات الاستوائية في سوس ماسة.",
    price_mad: 13,
    stock: 60,
    unit: "KG",
    image_url: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=600&auto=format&fit=crop&q=60",
    category_id: "cat1",
    featured: false,
    active: true,
    origin_en: "Souss-Massa Greenhouse",
    origin_fr: "Serre Souss-Massa",
    origin_ar: "بيوت سوس ماسة المحمية"
  },
  {
    id: "p5",
    name_en: "Oranges",
    name_fr: "Oranges",
    name_ar: "برتقال",
    description_en: "Juicy, sweet oranges from Berkane, ideal for freshly squeezed juice.",
    description_fr: "Oranges juteuses et sucrées de Berkane, idéales pour les jus fraîchement pressés.",
    description_ar: "برتقال بركان الحلو والعصاري، مثالي للعصائر الطازجة.",
    price_mad: 8,
    stock: 120,
    unit: "KG",
    image_url: "https://images.unsplash.com/photo-1547514701-42782101795e?w=600&auto=format&fit=crop&q=60",
    category_id: "cat1",
    featured: true,
    active: true,
    origin_en: "Berkane Groves",
    origin_fr: "Vergers de Berkane",
    origin_ar: "بساتين بركان"
  },
  {
    id: "p6",
    name_en: "Strawberries",
    name_fr: "Fraises",
    name_ar: "فراولة",
    description_en: "Sweet red strawberries harvested from the coastal fields of Larache.",
    description_fr: "Fraises rouges sucrées récoltées dans les champs côtiers de Larache.",
    description_ar: "فراولة حمراء حلوة مقطوفة من حقول العرائش الساحلية.",
    price_mad: 25,
    stock: 15, // yellow stock (< 20KG)
    unit: "KG",
    image_url: "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=600&auto=format&fit=crop&q=60",
    category_id: "cat1",
    featured: true,
    active: true,
    origin_en: "Larache Fields",
    origin_fr: "Champs de Larache",
    origin_ar: "حقول العرائش"
  },
  {
    id: "p7",
    name_en: "Grapes",
    name_fr: "Raisins",
    name_ar: "عنب",
    description_en: "Fresh seedless table grapes from the fertile lands of Doukkala.",
    description_fr: "Raisins de table frais sans pépins des terres fertiles de Doukkala.",
    description_ar: "عنب مائدة طازج وبدون بذور من أراضي دكالة الخصبة.",
    price_mad: 20,
    stock: 35,
    unit: "KG",
    image_url: "https://images.unsplash.com/photo-1537640538966-79f369143f8f?w=600&auto=format&fit=crop&q=60",
    category_id: "cat1",
    featured: false,
    active: true,
    origin_en: "Doukkala Plains",
    origin_fr: "Plaines de Doukkala",
    origin_ar: "سهول دكالة"
  },
  {
    id: "p8",
    name_en: "Watermelon",
    name_fr: "Pastèque",
    name_ar: "دلاح",
    description_en: "Enormous, sweet watermelons grown under the Zagora desert sun.",
    description_fr: "Pastèques géantes et sucrées cultivées sous le soleil du désert de Zagora.",
    description_ar: "بطيخ أحمر (دلاح) ضخم وحلو مزروع تحت شمس زاكورة الصحراوية.",
    price_mad: 6,
    stock: 200,
    unit: "KG",
    image_url: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=600&auto=format&fit=crop&q=60",
    category_id: "cat1",
    featured: false,
    active: true,
    origin_en: "Zagora Oasis",
    origin_fr: "Oasis de Zagora",
    origin_ar: "واحة زاكورة"
  },
  {
    id: "p9",
    name_en: "Peach",
    name_fr: "Pêche",
    name_ar: "خوخ",
    description_en: "Velvety skin and sweet flesh, grown in the Sefrou mountains.",
    description_fr: "Peau veloutée et chair sucrée, cultivée dans les montagnes de Sefrou.",
    description_ar: "خوخ ذو قشرة مخملية ولب حلو، مزروع في مرتفعات صفرو.",
    price_mad: 16,
    stock: 22,
    unit: "KG",
    image_url: "https://images.unsplash.com/photo-1595124253363-c5c2942b71ba?w=600&auto=format&fit=crop&q=60",
    category_id: "cat1",
    featured: false,
    active: true,
    origin_en: "Sefrou Highlands",
    origin_fr: "Hauteurs de Sefrou",
    origin_ar: "مرتفعات صفرو"
  },
  {
    id: "p10",
    name_en: "Potato",
    name_fr: "Pomme de terre",
    name_ar: "بطاطس",
    description_en: "All-purpose local potatoes, freshly harvested from Kenitra soil.",
    description_fr: "Pommes de terre locales polyvalentes, fraîchement récoltées du sol de Kénitra.",
    description_ar: "بطاطس محلية صالحة لكافة الاستخدامات، مقطوفة طازجة من تربة القنيطرة.",
    price_mad: 7,
    stock: 310,
    unit: "KG",
    image_url: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=600&auto=format&fit=crop&q=60",
    category_id: "cat2",
    featured: false,
    active: true,
    origin_en: "Gharb Plain",
    origin_fr: "Plaine du Gharb",
    origin_ar: "سهل الغرب"
  },
  {
    id: "p11",
    name_en: "Onion",
    name_fr: "Oignon",
    name_ar: "بصل",
    description_en: "Essential Moroccan onions, pungent and fresh from the Saiss Plain.",
    description_fr: "Oignons marocains essentiels, piquants et frais de la plaine du Saïss.",
    description_ar: "بصل مغربي أساسي، ذو نكهة قوية وطازج من سهل سايس.",
    price_mad: 6,
    stock: 280,
    unit: "KG",
    image_url: "https://images.unsplash.com/photo-1508747702722-e26347b5e121?w=600&auto=format&fit=crop&q=60",
    category_id: "cat2",
    featured: false,
    active: true,
    origin_en: "Saiss Farm",
    origin_fr: "Ferme du Saïss",
    origin_ar: "مزارع سايس"
  },
  {
    id: "p12",
    name_en: "Carrots",
    name_fr: "Carottes",
    name_ar: "جزر",
    description_en: "Sweet, crunchy orange carrots from the fields of Doukkala.",
    description_fr: "Carottes oranges douces et croquantes des champs de Doukkala.",
    description_ar: "جزر برتقالي حلو ومقرمش من حقول دكالة.",
    price_mad: 8,
    stock: 110,
    unit: "KG",
    image_url: "https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=600&auto=format&fit=crop&q=60",
    category_id: "cat2",
    featured: false,
    active: true,
    origin_en: "Doukkala Fields",
    origin_fr: "Champs de Doukkala",
    origin_ar: "حقول دكالة"
  },
  {
    id: "p13",
    name_en: "Cucumber",
    name_fr: "Concombre",
    name_ar: "خيار",
    description_en: "Cool and crisp cucumbers, greenhouse grown in Agadir.",
    description_fr: "Concombres frais et croustillants, cultivés sous serre à Agadir.",
    description_ar: "خيار بارد ومقرمش، مزروع في دفيئات أكادير.",
    price_mad: 9,
    stock: 3, // red stock (< 5KG)
    unit: "KG",
    image_url: "https://images.unsplash.com/photo-1604977042946-1eecc30f269e?w=600&auto=format&fit=crop&q=60",
    category_id: "cat2",
    featured: false,
    active: true,
    origin_en: "Agadir Greenhouse",
    origin_fr: "Serres d'Agadir",
    origin_ar: "بيوت أكادير المحمية"
  },
  {
    id: "p14",
    name_en: "Lettuce",
    name_fr: "Laitue",
    name_ar: "خس",
    description_en: "Fresh green romaine lettuce, locally harvested in Zenata.",
    description_fr: "Laitue romaine verte et fraîche, récoltée localement à Zenata.",
    description_ar: "خس روماني أخضر طازج، مقطوف محلياً في زناتة.",
    price_mad: 5,
    stock: 32,
    unit: "Piece",
    image_url: "https://images.unsplash.com/photo-1556801712-76c8eb07bbc9?w=600&auto=format&fit=crop&q=60",
    category_id: "cat2",
    featured: false,
    active: true,
    origin_en: "Zenata Green Belt",
    origin_fr: "Ceinture Verte Zenata",
    origin_ar: "الحزام الأخضر زناتة"
  },
  {
    id: "p15",
    name_en: "Broccoli",
    name_fr: "Brocoli",
    name_ar: "بروكلي",
    description_en: "Nutrient-dense organic broccoli florets from Chichaoua.",
    description_fr: "Bouquets de brocoli biologique denses en nutriments de Chichaoua.",
    description_ar: "زهرات بروكلي عضوي غني بالمواد الغذائية من شيشاوة.",
    price_mad: 24,
    stock: 12, // yellow stock
    unit: "KG",
    image_url: "https://images.unsplash.com/photo-1584270354949-c26b0d5b4a0c?w=600&auto=format&fit=crop&q=60",
    category_id: "cat6",
    featured: false,
    active: true,
    origin_en: "Chichaoua Farm",
    origin_fr: "Ferme Chichaoua",
    origin_ar: "مزرعة شيشاوة"
  },
  {
    id: "p16",
    name_en: "Pepper",
    name_fr: "Poivron",
    name_ar: "فلفل",
    description_en: "Mixed colorful bell peppers, crispy and fresh from Souss.",
    description_fr: "Mélange de poivrons colorés, croustillants et frais du Souss.",
    description_ar: "فلفل حلو ملون ومشكل، مقرمش وطازج من مزارع سوس.",
    price_mad: 11,
    stock: 45,
    unit: "KG",
    image_url: "https://images.unsplash.com/photo-1563565312-3a211f9fe3ad?w=600&auto=format&fit=crop&q=60",
    category_id: "cat2",
    featured: false,
    active: true,
    origin_en: "Souss Valley",
    origin_fr: "Vallée du Souss",
    origin_ar: "سهل سوس"
  }
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>("en");
  const [dir, setDir] = useState<"ltr" | "rtl">("ltr");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);

  // Initialize state from local storage or defaults on client load
  useEffect(() => {
    const storedLang = localStorage.getItem("sf_lang") as Language;
    if (storedLang) {
      setLanguageState(storedLang);
      setDir(storedLang === "ar" ? "rtl" : "ltr");
    }

    const storedTheme = localStorage.getItem("sf_theme") as "light" | "dark";
    if (storedTheme) {
      setTheme(storedTheme);
      if (storedTheme === "dark") {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    } else {
      // Default to light for clean presentation
      document.documentElement.classList.remove("dark");
    }

    const storedProducts = localStorage.getItem("sf_products");
    if (storedProducts) {
      setProducts(JSON.parse(storedProducts));
    } else {
      setProducts(initialProducts);
      localStorage.setItem("sf_products", JSON.stringify(initialProducts));
    }

    const storedCart = localStorage.getItem("sf_cart");
    if (storedCart) {
      setCart(JSON.parse(storedCart));
    }

    const storedOrders = localStorage.getItem("sf_orders");
    if (storedOrders) {
      setOrders(JSON.parse(storedOrders));
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    const newDir = lang === "ar" ? "rtl" : "ltr";
    setDir(newDir);
    localStorage.setItem("sf_lang", lang);
    document.documentElement.dir = newDir;
    document.documentElement.lang = lang;
  };

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    localStorage.setItem("sf_theme", newTheme);
    if (newTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  const addToCart = (product: Product, quantity = 1) => {
    const existingIndex = cart.findIndex((item) => item.product.id === product.id);
    let newCart = [...cart];

    if (existingIndex > -1) {
      newCart[existingIndex].quantity += quantity;
    } else {
      newCart.push({ product, quantity });
    }

    setCart(newCart);
    localStorage.setItem("sf_cart", JSON.stringify(newCart));
  };

  const removeFromCart = (productId: string) => {
    const newCart = cart.filter((item) => item.product.id !== productId);
    setCart(newCart);
    localStorage.setItem("sf_cart", JSON.stringify(newCart));
  };

  const updateCartQty = (productId: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(productId);
      return;
    }
    const newCart = cart.map((item) => {
      if (item.product.id === productId) {
        return { ...item, quantity: qty };
      }
      return item;
    });
    setCart(newCart);
    localStorage.setItem("sf_cart", JSON.stringify(newCart));
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem("sf_cart");
  };

  const placeOrder = (orderData: {
    customerName: string;
    customerPhone: string;
    customerAddress: string;
    latitude: number;
    longitude: number;
    deliveryZone: string;
    deliveryFee: number;
  }) => {
    const subtotal = cart.reduce((acc, item) => acc + item.product.price_mad * item.quantity, 0);
    const totalPrice = subtotal + orderData.deliveryFee;

    const newOrder: Order = {
      id: "sf_order_" + Math.floor(1000 + Math.random() * 9000), // e.g. #4521 style
      customerName: orderData.customerName,
      customerPhone: orderData.customerPhone,
      customerAddress: orderData.customerAddress,
      latitude: orderData.latitude,
      longitude: orderData.longitude,
      deliveryZone: orderData.deliveryZone,
      deliveryFee: orderData.deliveryFee,
      totalPrice,
      status: "pending",
      items: cart.map((item) => ({
        productId: item.product.id,
        productNameEn: item.product.name_en,
        productNameFr: item.product.name_fr,
        productNameAr: item.product.name_ar,
        quantity: item.quantity,
        price: item.product.price_mad,
      })),
      createdAt: new Date().toISOString(),
    };

    // Update inventory stock based on purchased amounts
    const updatedProducts = products.map((prod) => {
      const cartItem = cart.find((c) => c.product.id === prod.id);
      if (cartItem) {
        const remainingStock = Math.max(0, prod.stock - cartItem.quantity);
        return { ...prod, stock: remainingStock };
      }
      return prod;
    });

    setProducts(updatedProducts);
    localStorage.setItem("sf_products", JSON.stringify(updatedProducts));

    const updatedOrders = [newOrder, ...orders];
    setOrders(updatedOrders);
    localStorage.setItem("sf_orders", JSON.stringify(updatedOrders));

    setActiveOrder(newOrder);
    clearCart();

    return newOrder;
  };

  const addProduct = (prodData: Omit<Product, "id">) => {
    const newProduct: Product = {
      ...prodData,
      id: "p_" + Date.now(),
    };
    const updated = [...products, newProduct];
    setProducts(updated);
    localStorage.setItem("sf_products", JSON.stringify(updated));
  };

  const updateProduct = (prod: Product) => {
    const updated = products.map((p) => (p.id === prod.id ? prod : p));
    setProducts(updated);
    localStorage.setItem("sf_products", JSON.stringify(updated));
  };

  const deleteProduct = (id: string) => {
    const updated = products.filter((p) => p.id !== id);
    setProducts(updated);
    localStorage.setItem("sf_products", JSON.stringify(updated));
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    const updated = orders.map((order) => {
      if (order.id === orderId) {
        const updatedOrder = { ...order, status };
        if (activeOrder && activeOrder.id === orderId) {
          setActiveOrder(updatedOrder);
        }
        return updatedOrder;
      }
      return order;
    });
    setOrders(updated);
    localStorage.setItem("sf_orders", JSON.stringify(updated));
  };

  return (
    <AppContext.Provider
      value={{
        language,
        dir,
        theme,
        products,
        categories: initialCategories,
        cart,
        orders,
        activeOrder,
        setLanguage,
        toggleTheme,
        addToCart,
        removeFromCart,
        updateCartQty,
        clearCart,
        placeOrder,
        addProduct,
        updateProduct,
        deleteProduct,
        updateOrderStatus,
        setActiveOrder,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
};
