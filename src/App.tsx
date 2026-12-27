import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  ShoppingBag,
  Phone,
  MessageCircle,
  MapPin,
  Clock,
  Star,
  Utensils,
  Bike,
  Shield,
  Plus,
  Minus,
  Sparkles,
  ExternalLink,
  CheckCircle2,
  SlidersHorizontal,
} from 'lucide-react';
import {
  CartItem,
  ItemCustomization,
  MenuItem,
  Order,
  OrderMode,
  RestaurantSettings,
} from './types';
import {
  loadMenu,
  loadOrders,
  loadSettings,
  saveMenu,
  saveOrders,
  saveSettings,
} from './utils/storage';
import { buildWhatsAppDirectUrl } from './utils/whatsapp';
import { CustomizeModal } from './components/CustomizeModal';
import { CartDrawer } from './components/CartDrawer';
import { PaymentGatewayModal } from './components/PaymentGatewayModal';
import { AdminPortal } from './components/AdminPortal';

export function App() {
  const [view, setView] = useState<'store' | 'admin'>(() =>
    window.location.hash === '#admin' ? 'admin' : 'store'
  );

  const [menu, setMenu] = useState<MenuItem[]>(loadMenu);
  const [orders, setOrders] = useState<Order[]>(loadOrders);
  const [settings, setSettings] = useState<RestaurantSettings>(loadSettings);

  // Storefront state
  const [orderMode, setOrderMode] = useState<OrderMode>('dine-in');
  const [tableNumber, setTableNumber] = useState('Table 1');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [landmark, setLandmark] = useState('');
  const [pickupTime, setPickupTime] = useState('ASAP (15–20 mins)');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [bestsellersOnly, setBestsellersOnly] = useState(false);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [paymentDraft, setPaymentDraft] = useState<Omit<
    Order,
    'paymentMethod' | 'paymentStatus' | 'transactionId' | 'status'
  > | null>(null);
  const [waSuccessOrder, setWaSuccessOrder] = useState<Order | null>(null);
  const [lightboxPhoto, setLightboxPhoto] = useState<{
    src: string;
    title: string;
    subtitle: string;
  } | null>(null);

  const SPACE_PHOTOS = [
    {
      src: '/images/space-thali.jpg',
      title: 'Authentic North Indian Thali',
      subtitle: 'Freshly served at our table with phulkas, curries, dal & rice',
      featured: true,
    },
    {
      src: '/images/space-dining-1.jpg',
      title: 'Forest-Green Booth Seating',
      subtitle: 'Comfortable family booths & marble-top dining tables',
    },
    {
      src: '/images/space-dining-2.jpg',
      title: 'Warm Ambient Dining Hall',
      subtitle: 'Pendant lighting & indoor greenery walls',
    },
    {
      src: '/images/space-floral.jpg',
      title: 'Floral Welcome Arch',
      subtitle: 'Bright, welcoming atmosphere for family & friends',
    },
    {
      src: '/images/space-decor.jpg',
      title: 'Botanical Ceiling & Lights',
      subtitle: 'Modern architectural lighting & lush greenery accents',
    },
    {
      src: '/images/space-exterior.jpg',
      title: 'Our Storefront on RMR Road',
      subtitle: 'Opposite Bharat Diagnostic Centre, Durgigudi, Shivamogga',
    },
  ];

  useEffect(() => {
    saveMenu(menu);
  }, [menu]);

  useEffect(() => {
    saveOrders(orders);
  }, [orders]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(menu.map((m) => m.category)))],
    [menu]
  );

  const filteredMenu = useMemo(() => {
    const q = search.trim().toLowerCase();
    return menu.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (bestsellersOnly && !item.bestseller) return false;
      if (
        q &&
        !item.name.toLowerCase().includes(q) &&
        !item.subcategory.toLowerCase().includes(q) &&
        !item.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [menu, selectedCategory, bestsellersOnly, search]);

  const groupedMenu = useMemo(() => {
    const groups: Record<string, MenuItem[]> = {};
    filteredMenu.forEach((item) => {
      const key = `${item.category} — ${item.subcategory}`;
      if (!groups[key]) groups[key] = [];
      groups[key].push(item);
    });
    return Object.entries(groups);
  }, [filteredMenu]);

  const cartCount = cart.reduce((s, c) => s + c.quantity, 0);
  const cartSubtotal = cart.reduce(
    (s, c) => s + (c.item.price + (c.customization?.addonPrice || 0)) * c.quantity,
    0
  );

  const addToCart = (item: MenuItem, customization?: ItemCustomization) => {
    if (!item.available) return;
    setCart((prev) => {
      if (!customization) {
        const existing = prev.find(
          (ci) => ci.item.id === item.id && !ci.customization
        );
        if (existing) {
          return prev.map((ci) =>
            ci.cartId === existing.cartId
              ? { ...ci, quantity: ci.quantity + 1 }
              : ci
          );
        }
      }
      return [
        ...prev,
        {
          cartId: `${item.id}-${Date.now()}-${Math.random()}`,
          item,
          quantity: 1,
          customization,
        },
      ];
    });
  };

  const getItemQtyInCart = (itemId: string) =>
    cart
      .filter((ci) => ci.item.id === itemId)
      .reduce((s, ci) => s + ci.quantity, 0);

  const updateCartQty = (cartId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((ci) =>
          ci.cartId === cartId ? { ...ci, quantity: ci.quantity + delta } : ci
        )
        .filter((ci) => ci.quantity > 0)
    );
  };

  const decrementSimpleItem = (itemId: string) => {
    const target = [...cart].reverse().find((ci) => ci.item.id === itemId);
    if (target) updateCartQty(target.cartId, -1);
  };

  const removeCartItem = (cartId: string) => {
    setCart((prev) => prev.filter((ci) => ci.cartId !== cartId));
  };

  const handlePaymentComplete = (finalOrder: Order) => {
    setOrders((prev) => [finalOrder, ...prev]);
    setCart([]);
  };

  const handleWhatsAppOrder = (order: Order) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
    setIsCartOpen(false);
    setWaSuccessOrder(order);
  };

  const directWaUrl = buildWhatsAppDirectUrl(
    settings.whatsappNumber,
    "Hello MP's Doctors Cafe & Restaurant! I would like to inquire / place an order."
  );

  if (view === 'admin') {
    return (
      <div className="min-h-screen bg-[#FAF6EE]">
        <AdminPortal
          menu={menu}
          orders={orders}
          settings={settings}
          onUpdateMenu={setMenu}
          onUpdateOrders={setOrders}
          onUpdateSettings={setSettings}
          onExit={() => {
            window.location.hash = '';
            setView('store');
          }}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF6EE] pb-24 text-[#1E1B16] md:pb-12">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-[#E6DCC8] bg-[#FAF6EE]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border-2 border-[#C59B48] bg-white shadow-sm">
              <img
                src="/images/logo.png"
                alt="MP's Doctors Cafe & Restaurant Logo"
                className="h-full w-full scale-110 object-cover"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-lg font-bold tracking-tight text-[#163024] sm:text-xl">
                  MP&apos;s Doctors Cafe
                </span>
                <span
                  className={`hidden rounded-full px-2 py-0.5 text-[10px] font-bold uppercase sm:inline-block ${
                    settings.isOpen
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-red-100 text-red-700'
                  }`}
                >
                  {settings.isOpen ? 'Open Now' : 'Paused'}
                </span>
              </div>
              <p className="text-[11px] text-[#5A554A]">
                RMR Road, Durgigudi • Shivamogga
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Phone linked to WhatsApp */}
            <a
              href={directWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 rounded-xl border border-[#25D366]/40 bg-[#25D366]/10 px-3 py-2 text-xs font-semibold text-[#15803D] transition hover:bg-[#25D366]/20 md:inline-flex"
              title="Chat on WhatsApp"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>{settings.phone}</span>
            </a>

            <button
              type="button"
              onClick={() => {
                window.location.hash = 'admin';
                setView('admin');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6DCC8] bg-white px-3 py-2 text-xs font-semibold text-[#1E1B16] transition hover:border-[#C59B48]"
            >
              <Shield className="h-3.5 w-3.5 text-[#C59B48]" />
              <span className="hidden sm:inline">Admin Portal</span>
            </button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#163024] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#1E4232]"
            >
              <ShoppingBag className="h-4 w-4 text-[#C59B48]" />
              <span>Cart ({cartCount})</span>
              {cartSubtotal > 0 && (
                <span className="hidden border-l border-white/20 pl-2 sm:inline">
                  ₹{cartSubtotal}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#163024] text-[#FAF6EE]">
        {/* Subtle decorative Indian arch & lattice motif */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 20%, #C59B48 1.5px, transparent 1.5px), radial-gradient(circle at 80% 60%, #C59B48 1.5px, transparent 1.5px)',
            backgroundSize: '36px 36px',
          }}
        />
        <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:py-14">
          <div className="lg:col-span-7">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#C59B48]/40 bg-white/5 px-3.5 py-1 text-xs font-medium text-[#E9D39D]">
              <span className="inline-flex items-center gap-1">
                <Star className="h-3.5 w-3.5 fill-[#C59B48] text-[#C59B48]" />
                4.3 / 5 (705+ Google Reviews)
              </span>
              <span>•</span>
              <span>100% Pure Vegetarian</span>
            </div>

            <div className="mt-4 flex items-center gap-4">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-[#C59B48] bg-white shadow-lg sm:h-20 sm:w-20">
                <img
                  src="/images/logo.png"
                  alt="MP's Doctors Cafe Logo"
                  className="h-full w-full scale-110 object-cover"
                />
              </div>
              <h1 className="text-4xl leading-tight font-bold text-white sm:text-5xl">
                MP&apos;s Doctors Cafe &amp; Restaurant
              </h1>
            </div>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#D6CFC0] sm:text-base">
              Shivamogga&apos;s multi-cuisine vegetarian destination — from rich North
              Indian Paneer curries, Tandoori platters, and Dum Biryanis to South
              Indian meals and fiery Indo-Chinese starters.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-[#E5DEC9]">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5">
                <Clock className="h-3.5 w-3.5 text-[#C59B48]" />
                7:00 AM – 11:00 PM
              </span>
              <a
                href="https://www.google.com/maps/search/?api=1&query=MPs+Doctors+Cafe+RMR+Road+Shivamogga"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 transition hover:bg-white/20"
              >
                <MapPin className="h-3.5 w-3.5 text-[#C59B48]" />
                RMR Road, opp. Bharat Diagnostic Centre, Durgigudi
                <ExternalLink className="h-3 w-3 opacity-75" />
              </a>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#menu-section"
                className="rounded-xl bg-[#C59B48] px-5 py-2.5 text-sm font-bold text-[#163024] shadow-sm transition hover:bg-[#D4AD5C]"
              >
                Explore Full Menu
              </a>
              <a
                href={directWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[#25D366]/60 bg-[#25D366]/15 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#25D366]/25"
              >
                <MessageCircle className="h-4 w-4 text-[#25D366]" />
                WhatsApp Order ({settings.phone})
              </a>
            </div>
          </div>

          {/* Interactive Order Mode Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[#C59B48]/30 bg-[#FAF6EE] p-5 text-[#1E1B16] shadow-2xl">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#8C6A24]">
                Start Your Order
              </p>
              <h2 className="mt-0.5 text-2xl font-bold text-[#163024]">
                How would you like to order?
              </h2>

              <div className="mt-4 grid grid-cols-3 gap-1.5 rounded-xl bg-[#EFE7D6] p-1">
                {[
                  { id: 'dine-in' as const, label: 'Dine-In', icon: Utensils },
                  { id: 'delivery' as const, label: 'Delivery', icon: Bike },
                  { id: 'takeaway' as const, label: 'Takeaway', icon: ShoppingBag },
                ].map((m) => {
                  const Icon = m.icon;
                  const active = orderMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setOrderMode(m.id)}
                      className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                        active
                          ? 'bg-[#163024] text-white shadow-xs'
                          : 'text-[#5A554A] hover:text-[#1E1B16]'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {m.label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 space-y-3">
                {orderMode === 'dine-in' && (
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#5A554A]">
                      Select Your Table Number
                    </label>
                    <select
                      value={tableNumber}
                      onChange={(e) => setTableNumber(e.target.value)}
                      className="w-full rounded-xl border border-[#E6DCC8] bg-white px-3 py-2.5 text-sm font-medium focus:border-[#163024] focus:outline-none"
                    >
                      {Array.from(
                        { length: settings.tableCount },
                        (_, i) => `Table ${i + 1}`
                      ).map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                )}

                {orderMode === 'delivery' && (
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#5A554A]">
                      Delivery Area / Address in Shivamogga
                    </label>
                    <input
                      type="text"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="e.g., 3rd Cross, Durgigudi, Shivamogga"
                      className="w-full rounded-xl border border-[#E6DCC8] bg-white px-3 py-2.5 text-sm focus:border-[#163024] focus:outline-none"
                    />
                    <p className="mt-1 text-[11px] text-[#5A554A]">
                      Free delivery on orders above ₹{settings.freeDeliveryAbove} • ₹
                      {settings.deliveryFee} otherwise
                    </p>
                  </div>
                )}

                {orderMode === 'takeaway' && (
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#5A554A]">
                      Preferred Pickup Time
                    </label>
                    <select
                      value={pickupTime}
                      onChange={(e) => setPickupTime(e.target.value)}
                      className="w-full rounded-xl border border-[#E6DCC8] bg-white px-3 py-2.5 text-sm font-medium focus:border-[#163024] focus:outline-none"
                    >
                      <option>ASAP (15–20 mins)</option>
                      <option>In 30 mins</option>
                      <option>In 45 mins</option>
                      <option>In 1 hour</option>
                    </select>
                  </div>
                )}

                <div className="flex items-center justify-between rounded-xl border border-[#E6DCC8] bg-white px-3.5 py-2.5 text-xs">
                  <span className="text-[#5A554A]">Direct Phone &amp; WhatsApp</span>
                  <a
                    href={directWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-[#15803D] hover:underline"
                  >
                    {settings.phone} →
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Space Gallery Section */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E6DCC8] pb-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#8C6A24]">
              Dine With Us in Shivamogga
            </p>
            <h2 className="mt-0.5 text-3xl font-bold text-[#163024] sm:text-4xl">
              Our Space &amp; Dining Experience
            </h2>
          </div>
          <p className="text-xs text-[#5A554A]">
            Click any photo to view full size • RMR Road, Durgigudi
          </p>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SPACE_PHOTOS.map((photo) => (
            <button
              key={photo.src}
              type="button"
              onClick={() => setLightboxPhoto(photo)}
              className="group relative overflow-hidden rounded-2xl border border-[#E6DCC8] bg-white text-left shadow-xs transition hover:border-[#C59B48] hover:shadow-md"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#EFE7D6]">
                <img
                  src={photo.src}
                  alt={photo.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-3.5">
                <p className="font-sans text-sm font-bold text-[#163024]">
                  {photo.title}
                </p>
                <p className="mt-0.5 text-xs text-[#5A554A]">{photo.subtitle}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Menu Section */}
      <main id="menu-section" className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
        {/* Search & Filters */}
        <div className="sticky top-[61px] z-20 -mx-4 border-b border-[#E6DCC8] bg-[#FAF6EE]/95 px-4 py-3 backdrop-blur-md sm:mx-0 sm:rounded-2xl sm:border sm:px-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[220px] flex-1">
              <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7A7265]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search paneer, biryani, manchurian, thali, lassi..."
                className="w-full rounded-xl border border-[#E6DCC8] bg-white py-2.5 pr-4 pl-10 text-sm focus:border-[#163024] focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setBestsellersOnly((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition ${
                bestsellersOnly
                  ? 'border-[#C59B48] bg-[#C59B48]/20 text-[#163024]'
                  : 'border-[#E6DCC8] bg-white text-[#5A554A] hover:border-[#C59B48]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-[#C59B48]" />
              Bestsellers
            </button>
          </div>

          {/* Category Pills */}
          <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  selectedCategory === cat
                    ? 'bg-[#163024] text-white shadow-xs'
                    : 'border border-[#E6DCC8] bg-white text-[#5A554A] hover:border-[#C59B48]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Menu Groups */}
        <div className="mt-6 space-y-10">
          {groupedMenu.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D8CCB4] bg-white p-12 text-center">
              <SlidersHorizontal className="mx-auto h-8 w-8 text-[#C59B48]" />
              <p className="mt-3 font-display text-2xl font-bold text-[#163024]">
                No dishes match &ldquo;{search}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setSelectedCategory('All');
                  setBestsellersOnly(false);
                }}
                className="mt-3 rounded-xl bg-[#163024] px-4 py-2 text-xs font-semibold text-white"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            groupedMenu.map(([groupTitle, items]) => (
              <section key={groupTitle}>
                <div className="mb-4 flex items-baseline justify-between border-b border-[#E6DCC8] pb-2">
                  <h2 className="text-2xl font-bold text-[#163024] sm:text-3xl">
                    {groupTitle}
                  </h2>
                  <span className="text-xs font-semibold text-[#7A7265]">
                    {items.length} items
                  </span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((item) => {
                    const qty = getItemQtyInCart(item.id);
                    return (
                      <div
                        key={item.id}
                        className={`flex flex-col justify-between rounded-2xl border bg-white p-4 transition ${
                          item.available
                            ? 'border-[#E6DCC8] hover:border-[#C59B48] hover:shadow-md'
                            : 'border-[#E6DCC8]/60 opacity-60'
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span
                                className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-xs border border-[#1D7A3C]"
                                title="Pure Vegetarian"
                              >
                                <span className="h-2 w-2 rounded-full bg-[#1D7A3C]" />
                              </span>
                              {item.bestseller && (
                                <span className="rounded-md bg-[#C59B48]/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#8C6A24]">
                                  Bestseller
                                </span>
                              )}
                            </div>
                            <span className="text-base font-bold text-[#163024]">
                              ₹{item.price}
                            </span>
                          </div>

                          <h3 className="mt-2 font-sans text-base font-bold text-[#1E1B16]">
                            {item.name}
                          </h3>
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#5A554A]">
                            {item.description}
                          </p>
                        </div>

                        <div className="mt-4 flex items-center justify-between pt-2">
                          <span className="text-[11px] font-medium text-[#7A7265]">
                            {!item.available
                              ? 'Currently Out of Stock'
                              : item.customizable
                                ? 'Customizable'
                                : 'Standard Preparation'}
                          </span>

                          {!item.available ? (
                            <span className="rounded-lg bg-stone-100 px-3 py-1.5 text-xs font-semibold text-stone-500">
                              Unavailable
                            </span>
                          ) : qty > 0 && !item.customizable ? (
                            <div className="flex items-center rounded-xl border border-[#163024] bg-[#163024] text-white">
                              <button
                                type="button"
                                onClick={() => decrementSimpleItem(item.id)}
                                className="px-2.5 py-1.5 hover:bg-white/10"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="px-2 text-xs font-bold">{qty}</span>
                              <button
                                type="button"
                                onClick={() => addToCart(item)}
                                className="px-2.5 py-1.5 hover:bg-white/10"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                item.customizable
                                  ? setCustomizingItem(item)
                                  : addToCart(item)
                              }
                              className="inline-flex items-center gap-1 rounded-xl border border-[#163024] bg-[#FAF6EE] px-3.5 py-1.5 text-xs font-bold text-[#163024] transition hover:bg-[#163024] hover:text-white"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              {qty > 0 ? `Add (${qty})` : 'Add'}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))
          )}
        </div>
      </main>

      {/* Location & Phone-to-WhatsApp Footer */}
      <footer className="mt-16 border-t border-[#E6DCC8] bg-[#163024] text-[#FAF6EE]">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-[#C59B48] bg-white shadow-sm">
                <img
                  src="/images/logo.png"
                  alt="MP's Doctors Cafe Logo"
                  className="h-full w-full scale-110 object-cover"
                />
              </div>
              <h3 className="text-2xl font-bold text-white">
                MP&apos;s Doctors Cafe &amp; Restaurant
              </h3>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#D6CFC0]">
              Authentic North Indian, South Indian &amp; Indo-Chinese vegetarian
              dining in the heart of Shivamogga.
            </p>
            <p className="mt-3 text-xs text-[#C59B48]">FSSAI Lic. No. 21224147000208</p>
          </div>

          <div>
            <h4 className="font-sans text-xs font-bold uppercase tracking-wider text-[#C59B48]">
              Visit Us
            </h4>
            <p className="mt-2 text-sm text-[#E5DEC9]">
              RMR Road, opposite Bharat Diagnostic Centre, Durgigudi, Shivamogga,
              Karnataka 577201
            </p>
            <p className="mt-1 text-xs text-[#D6CFC0]">Open Daily: 7:00 AM – 11:00 PM</p>
            <a
              href="https://www.google.com/maps/search/?api=1&query=MPs+Doctors+Cafe+RMR+Road+Shivamogga"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#C59B48] hover:underline"
            >
              <MapPin className="h-3.5 w-3.5" />
              Open in Google Maps →
            </a>
          </div>

          <div>
            <h4 className="font-sans text-xs font-bold uppercase tracking-wider text-[#C59B48]">
              Phone &amp; WhatsApp Ordering
            </h4>
            <div className="mt-3 flex flex-col gap-2.5">
              <a
                href={directWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#1FB857]"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp {settings.phone}
              </a>
              <a
                href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20"
              >
                <Phone className="h-4 w-4 text-[#C59B48]" />
                Call {settings.phone}
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile Sticky Cart Bar */}
      {cartCount > 0 && !isCartOpen && (
        <div className="fixed right-4 bottom-4 left-4 z-30 md:hidden">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="flex w-full items-center justify-between rounded-2xl bg-[#163024] px-5 py-3.5 text-white shadow-2xl"
          >
            <div className="text-left">
              <p className="text-xs text-[#D6CFC0]">{cartCount} items added</p>
              <p className="text-base font-bold">₹{cartSubtotal} + GST</p>
            </div>
            <span className="rounded-xl bg-[#C59B48] px-4 py-2 text-xs font-bold text-[#163024]">
              View Cart →
            </span>
          </button>
        </div>
      )}

      {/* Floating WhatsApp Button (Desktop) */}
      <a
        href={directWaUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed right-6 bottom-6 z-30 hidden h-13 w-13 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl transition hover:scale-105 md:flex"
        title={`WhatsApp ${settings.phone}`}
      >
        <MessageCircle className="h-6 w-6" />
      </a>

      {/* Modals & Drawers */}
      {customizingItem && (
        <CustomizeModal
          item={customizingItem}
          onClose={() => setCustomizingItem(null)}
          onConfirm={(customization) => {
            addToCart(customizingItem, customization);
            setCustomizingItem(null);
          }}
        />
      )}

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        orderMode={orderMode}
        onChangeMode={setOrderMode}
        tableNumber={tableNumber}
        onChangeTable={setTableNumber}
        deliveryAddress={deliveryAddress}
        onChangeAddress={setDeliveryAddress}
        landmark={landmark}
        onChangeLandmark={setLandmark}
        pickupTime={pickupTime}
        onChangePickupTime={setPickupTime}
        customerName={customerName}
        onChangeName={setCustomerName}
        customerPhone={customerPhone}
        onChangePhone={setCustomerPhone}
        settings={settings}
        onUpdateQty={updateCartQty}
        onRemoveItem={removeCartItem}
        onProceedToPayment={(draft) => {
          setIsCartOpen(false);
          setPaymentDraft(draft);
        }}
        onWhatsAppOrder={handleWhatsAppOrder}
      />

      {paymentDraft && (
        <PaymentGatewayModal
          orderDraft={paymentDraft}
          settings={settings}
          onClose={() => setPaymentDraft(null)}
          onPaymentComplete={handlePaymentComplete}
        />
      )}

      {waSuccessOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl border border-[#E6DCC8] bg-white p-6 text-center shadow-2xl">
            <CheckCircle2 className="mx-auto h-12 w-12 text-[#25D366]" />
            <h3 className="mt-3 text-2xl font-bold text-[#163024]">
              WhatsApp Order Logged!
            </h3>
            <p className="mt-1 text-xs text-[#5A554A]">
              Order ID <span className="font-mono font-bold">{waSuccessOrder.id}</span> (₹
              {waSuccessOrder.total}) has been recorded and opened in WhatsApp.
            </p>
            <button
              type="button"
              onClick={() => setWaSuccessOrder(null)}
              className="mt-5 w-full rounded-xl bg-[#163024] py-2.5 text-sm font-semibold text-white"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {lightboxPhoto && (
        <div
          onClick={() => setLightboxPhoto(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl overflow-hidden rounded-2xl border border-[#C59B48]/40 bg-[#163024] shadow-2xl"
          >
            <img
              src={lightboxPhoto.src}
              alt={lightboxPhoto.title}
              className="max-h-[75vh] w-full object-contain bg-black"
            />
            <div className="flex items-center justify-between px-5 py-3.5 text-white">
              <div>
                <p className="font-display text-xl font-bold">{lightboxPhoto.title}</p>
                <p className="text-xs text-[#D6CFC0]">{lightboxPhoto.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                className="rounded-xl bg-[#C59B48] px-4 py-1.5 text-xs font-bold text-[#163024]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
