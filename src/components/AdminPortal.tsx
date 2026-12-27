import React, { useMemo, useState } from 'react';
import {
  Shield,
  ClipboardList,
  UtensilsCrossed,
  Settings as SettingsIcon,
  LogOut,
  Search,
  Plus,
  MessageCircle,
  CheckCircle2,
  Clock,
  IndianRupee,
  TrendingUp,
  Lock,
} from 'lucide-react';
import { MenuItem, Order, OrderStatus, RestaurantSettings } from '../types';
import { buildCustomerStatusWhatsAppUrl } from '../utils/whatsapp';

interface AdminPortalProps {
  menu: MenuItem[];
  orders: Order[];
  settings: RestaurantSettings;
  onUpdateMenu: (menu: MenuItem[]) => void;
  onUpdateOrders: (orders: Order[]) => void;
  onUpdateSettings: (settings: RestaurantSettings) => void;
  onExit: () => void;
}

const STATUS_BADGE: Record<OrderStatus, string> = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-blue-100 text-blue-800',
  preparing: 'bg-purple-100 text-purple-800',
  ready: 'bg-emerald-100 text-emerald-800',
  completed: 'bg-stone-200 text-stone-700',
  cancelled: 'bg-red-100 text-red-700',
};

export const AdminPortal: React.FC<AdminPortalProps> = ({
  menu,
  orders,
  settings,
  onUpdateMenu,
  onUpdateOrders,
  onUpdateSettings,
  onExit,
}) => {
  const [authenticated, setAuthenticated] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [activeTab, setActiveTab] = useState<'orders' | 'menu' | 'settings'>('orders');

  // Orders filter
  const [orderFilter, setOrderFilter] = useState<'all' | OrderStatus>('all');

  // Menu manager state
  const [menuSearch, setMenuSearch] = useState('');
  const [menuCategory, setMenuCategory] = useState('All');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newDish, setNewDish] = useState({
    name: '',
    price: '',
    category: 'North Indian Curries',
    subcategory: 'Chef Specials',
    description: '',
  });

  // Settings form
  const [settingsDraft, setSettingsDraft] = useState<RestaurantSettings>(settings);
  const [settingsSaved, setSettingsSaved] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === settings.adminPin) {
      setAuthenticated(true);
      setPinError('');
    } else {
      setPinError('Incorrect PIN. Default demo PIN is 1234.');
    }
  };

  const stats = useMemo(() => {
    const valid = orders.filter((o) => o.status !== 'cancelled');
    const revenue = valid.reduce((s, o) => s + o.total, 0);
    const activeCount = orders.filter((o) =>
      ['pending', 'confirmed', 'preparing', 'ready'].includes(o.status)
    ).length;
    const paidOnline = valid.filter((o) => o.paymentStatus === 'paid').length;
    return { revenue, totalOrders: orders.length, activeCount, paidOnline };
  }, [orders]);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(menu.map((m) => m.category)))],
    [menu]
  );

  const filteredMenu = useMemo(() => {
    return menu.filter((item) => {
      const matchCat = menuCategory === 'All' || item.category === menuCategory;
      const q = menuSearch.toLowerCase();
      const matchQ =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.subcategory.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [menu, menuCategory, menuSearch]);

  const updateOrderStatus = (id: string, status: OrderStatus) => {
    onUpdateOrders(orders.map((o) => (o.id === id ? { ...o, status } : o)));
  };

  const toggleItemAvailable = (id: string) => {
    onUpdateMenu(
      menu.map((m) => (m.id === id ? { ...m, available: !m.available } : m))
    );
  };

  const updateItemPrice = (id: string, newPrice: number) => {
    if (Number.isNaN(newPrice) || newPrice < 1) return;
    onUpdateMenu(menu.map((m) => (m.id === id ? { ...m, price: newPrice } : m)));
  };

  const handleAddDish = (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = Number(newDish.price);
    if (!newDish.name.trim() || Number.isNaN(priceNum) || priceNum <= 0) return;

    const item: MenuItem = {
      id: `custom-${Date.now()}`,
      name: newDish.name.trim(),
      price: priceNum,
      category: newDish.category,
      subcategory: newDish.subcategory.trim() || 'Specials',
      description: newDish.description.trim() || 'Freshly prepared at MP’s Doctors Cafe.',
      customizable: true,
      available: true,
      bestseller: false,
    };

    onUpdateMenu([item, ...menu]);
    setNewDish({
      name: '',
      price: '',
      category: 'North Indian Curries',
      subcategory: 'Chef Specials',
      description: '',
    });
    setShowAddForm(false);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings(settingsDraft);
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 2500);
  };

  if (!authenticated) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center px-4 py-12">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm rounded-2xl border border-[#E6DCC8] bg-white p-7 shadow-xl"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#163024] text-[#C59B48]">
            <Lock className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-center text-2xl font-bold text-[#163024]">
            Admin Portal
          </h2>
          <p className="mt-1 text-center text-xs text-[#5A554A]">
            MP&apos;s Doctors Cafe &amp; Restaurant • Shivamogga
          </p>

          <div className="mt-6">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#5A554A]">
              Enter Staff PIN
            </label>
            <input
              type="password"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="••••"
              className="w-full rounded-xl border border-[#E6DCC8] bg-[#FAF6EE] px-4 py-3 text-center text-lg tracking-widest focus:border-[#163024] focus:outline-none"
              autoFocus
            />
            <p className="mt-2 text-center text-[11px] text-[#7A7265]">
              Demo PIN: <span className="font-mono font-semibold">1234</span>
            </p>
            {pinError && (
              <p className="mt-2 text-center text-xs font-medium text-red-600">{pinError}</p>
            )}
          </div>

          <button
            type="submit"
            className="mt-5 w-full rounded-xl bg-[#163024] py-3 text-sm font-semibold text-white transition hover:bg-[#1E4232]"
          >
            Unlock Dashboard
          </button>
          <button
            type="button"
            onClick={onExit}
            className="mt-2.5 w-full rounded-xl py-2 text-xs font-semibold text-[#5A554A] hover:text-[#163024]"
          >
            ← Back to Customer Storefront
          </button>
        </form>
      </div>
    );
  }

  const visibleOrders =
    orderFilter === 'all' ? orders : orders.filter((o) => o.status === orderFilter);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E6DCC8] bg-[#163024] p-5 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#C59B48] text-[#163024]">
            <Shield className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Restaurant Admin Portal</h1>
            <p className="text-xs text-[#D6CFC0]">
              Live Order Queue, Menu Pricing &amp; WhatsApp Linkage
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
        >
          <LogOut className="h-4 w-4" />
          Exit to Storefront
        </button>
      </div>

      {/* KPI Cards */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#E6DCC8] bg-white p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5A554A]">
            <span>Total Revenue</span>
            <IndianRupee className="h-4 w-4 text-[#C59B48]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#163024]">₹{stats.revenue}</p>
        </div>
        <div className="rounded-2xl border border-[#E6DCC8] bg-white p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5A554A]">
            <span>Active Kitchen</span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#163024]">{stats.activeCount}</p>
        </div>
        <div className="rounded-2xl border border-[#E6DCC8] bg-white p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5A554A]">
            <span>Total Orders</span>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#163024]">{stats.totalOrders}</p>
        </div>
        <div className="rounded-2xl border border-[#E6DCC8] bg-white p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5A554A]">
            <span>Paid Online</span>
            <CheckCircle2 className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#163024]">{stats.paidOnline}</p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="mt-5 flex gap-2 border-b border-[#E6DCC8] pb-3">
        {[
          { id: 'orders' as const, label: 'Live Orders', icon: ClipboardList },
          { id: 'menu' as const, label: `Menu Manager (${menu.length})`, icon: UtensilsCrossed },
          { id: 'settings' as const, label: 'WhatsApp & Settings', icon: SettingsIcon },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                active
                  ? 'bg-[#163024] text-white'
                  : 'bg-white text-[#5A554A] hover:bg-[#EFE7D6]'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: ORDERS */}
      {activeTab === 'orders' && (
        <div className="mt-5 space-y-4">
          <div className="flex flex-wrap gap-2">
            {(['all', 'pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'] as const).map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setOrderFilter(st)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                    orderFilter === st
                      ? 'bg-[#163024] text-white'
                      : 'border border-[#E6DCC8] bg-white text-[#5A554A]'
                  }`}
                >
                  {st}
                </button>
              )
            )}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {visibleOrders.map((order) => (
              <div
                key={order.id}
                className="flex flex-col justify-between rounded-2xl border border-[#E6DCC8] bg-white p-5 shadow-xs"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-[#163024]">
                        {order.id}
                      </span>
                      <span className="rounded-md bg-[#FAF6EE] px-2 py-0.5 text-xs font-semibold capitalize text-[#1E1B16]">
                        {order.mode}
                        {order.tableNumber ? ` • ${order.tableNumber}` : ''}
                      </span>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                        STATUS_BADGE[order.status]
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <p className="mt-2 text-sm font-semibold text-[#1E1B16]">
                    {order.customerName} •{' '}
                    <span className="font-normal text-[#5A554A]">{order.customerPhone}</span>
                  </p>
                  {order.deliveryAddress && (
                    <p className="mt-0.5 text-xs text-[#5A554A]">
                      Address: {order.deliveryAddress}
                      {order.landmark ? ` (${order.landmark})` : ''}
                    </p>
                  )}
                  {order.pickupTime && (
                    <p className="mt-0.5 text-xs text-[#5A554A]">
                      Pickup: {order.pickupTime}
                    </p>
                  )}

                  <ul className="mt-3 space-y-1 border-t border-b border-[#F0E8D8] py-2.5 text-xs">
                    {order.items.map((it, i) => (
                      <li key={i} className="flex justify-between">
                        <span>
                          {it.quantity}× {it.name}
                          {it.customizationText && (
                            <span className="text-[#7A7265]"> ({it.customizationText})</span>
                          )}
                        </span>
                        <span className="font-semibold">₹{it.unitPrice * it.quantity}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-2.5 flex items-center justify-between text-sm">
                    <span className="text-xs text-[#5A554A]">
                      {order.paymentMethod.toUpperCase()} •{' '}
                      <span
                        className={
                          order.paymentStatus === 'paid'
                            ? 'font-semibold text-emerald-700'
                            : 'font-semibold text-amber-700'
                        }
                      >
                        {order.paymentStatus.toUpperCase()}
                      </span>
                    </span>
                    <span className="text-base font-bold text-[#163024]">
                      Total: ₹{order.total}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 pt-2">
                  {order.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => updateOrderStatus(order.id, 'confirmed')}
                      className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      Confirm Order
                    </button>
                  )}
                  {order.status === 'confirmed' && (
                    <button
                      type="button"
                      onClick={() => updateOrderStatus(order.id, 'preparing')}
                      className="rounded-lg bg-purple-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-purple-700"
                    >
                      Start Preparing
                    </button>
                  )}
                  {order.status === 'preparing' && (
                    <button
                      type="button"
                      onClick={() => updateOrderStatus(order.id, 'ready')}
                      className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      Mark Ready
                    </button>
                  )}
                  {order.status === 'ready' && (
                    <button
                      type="button"
                      onClick={() => updateOrderStatus(order.id, 'completed')}
                      className="rounded-lg bg-[#163024] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1E4232]"
                    >
                      Complete
                    </button>
                  )}
                  {!['completed', 'cancelled'].includes(order.status) && (
                    <button
                      type="button"
                      onClick={() => updateOrderStatus(order.id, 'cancelled')}
                      className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      Cancel
                    </button>
                  )}

                  <a
                    href={buildCustomerStatusWhatsAppUrl(order)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-[#25D366] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1FB857]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Notify Customer
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: MENU MANAGER */}
      {activeTab === 'menu' && (
        <div className="mt-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-1 flex-wrap items-center gap-2">
              <div className="relative min-w-[220px] flex-1">
                <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#7A7265]" />
                <input
                  type="text"
                  value={menuSearch}
                  onChange={(e) => setMenuSearch(e.target.value)}
                  placeholder="Search dish name..."
                  className="w-full rounded-xl border border-[#E6DCC8] bg-white py-2 pr-3 pl-9 text-sm focus:border-[#163024] focus:outline-none"
                />
              </div>
              <select
                value={menuCategory}
                onChange={(e) => setMenuCategory(e.target.value)}
                className="rounded-xl border border-[#E6DCC8] bg-white px-3 py-2 text-sm focus:border-[#163024] focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#163024] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E4232]"
            >
              <Plus className="h-4 w-4" />
              Add New Dish
            </button>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleAddDish}
              className="grid gap-3 rounded-2xl border border-[#C59B48] bg-white p-4 sm:grid-cols-4"
            >
              <input
                type="text"
                required
                placeholder="Dish Name"
                value={newDish.name}
                onChange={(e) => setNewDish({ ...newDish, name: e.target.value })}
                className="rounded-xl border border-[#E6DCC8] px-3 py-2 text-sm"
              />
              <input
                type="number"
                required
                min={1}
                placeholder="Price (₹)"
                value={newDish.price}
                onChange={(e) => setNewDish({ ...newDish, price: e.target.value })}
                className="rounded-xl border border-[#E6DCC8] px-3 py-2 text-sm"
              />
              <select
                value={newDish.category}
                onChange={(e) => setNewDish({ ...newDish, category: e.target.value })}
                className="rounded-xl border border-[#E6DCC8] px-3 py-2 text-sm"
              >
                {categories
                  .filter((c) => c !== 'All')
                  .map((c) => (
                    <option key={c}>{c}</option>
                  ))}
              </select>
              <button
                type="submit"
                className="rounded-xl bg-[#163024] px-4 py-2 text-sm font-semibold text-white"
              >
                Save Dish
              </button>
              <input
                type="text"
                placeholder="Short description..."
                value={newDish.description}
                onChange={(e) => setNewDish({ ...newDish, description: e.target.value })}
                className="rounded-xl border border-[#E6DCC8] px-3 py-2 text-sm sm:col-span-4"
              />
            </form>
          )}

          <div className="overflow-hidden rounded-2xl border border-[#E6DCC8] bg-white">
            <div className="max-h-[60vh] overflow-y-auto">
              <table className="w-full text-left text-sm">
                <thead className="sticky top-0 bg-[#FAF6EE] text-xs font-semibold uppercase text-[#5A554A]">
                  <tr>
                    <th className="px-4 py-3">Dish</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Price (₹)</th>
                    <th className="px-4 py-3">Availability</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0E8D8]">
                  {filteredMenu.map((item) => (
                    <tr key={item.id} className="hover:bg-[#FAF6EE]/60">
                      <td className="px-4 py-3 font-medium text-[#1E1B16]">
                        {item.name}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#5A554A]">
                        {item.category} • {item.subcategory}
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          value={item.price}
                          onChange={(e) => updateItemPrice(item.id, Number(e.target.value))}
                          className="w-20 rounded-lg border border-[#E6DCC8] px-2 py-1 text-sm font-semibold"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => toggleItemAvailable(item.id)}
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            item.available
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {item.available ? 'In Stock' : 'Out of Stock'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: SETTINGS */}
      {activeTab === 'settings' && (
        <form
          onSubmit={handleSaveSettings}
          className="mt-5 max-w-2xl space-y-4 rounded-2xl border border-[#E6DCC8] bg-white p-6"
        >
          <div className="flex items-center justify-between rounded-xl bg-[#FAF6EE] p-4">
            <div>
              <p className="text-sm font-bold text-[#1E1B16]">
                Accepting Online Orders
              </p>
              <p className="text-xs text-[#5A554A]">
                Toggle off to temporarily pause Dine-In / Delivery checkout
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setSettingsDraft((s) => ({ ...s, isOpen: !s.isOpen }))
              }
              className={`rounded-full px-4 py-1.5 text-xs font-bold ${
                settingsDraft.isOpen
                  ? 'bg-emerald-600 text-white'
                  : 'bg-red-600 text-white'
              }`}
            >
              {settingsDraft.isOpen ? 'OPEN' : 'PAUSED'}
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#5A554A]">
                Display Phone Number
              </label>
              <input
                type="text"
                value={settingsDraft.phone}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, phone: e.target.value })
                }
                className="w-full rounded-xl border border-[#E6DCC8] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#5A554A]">
                Linked WhatsApp Number (with country code)
              </label>
              <input
                type="text"
                value={settingsDraft.whatsappNumber}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    whatsappNumber: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-[#E6DCC8] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#5A554A]">
                Merchant UPI ID
              </label>
              <input
                type="text"
                value={settingsDraft.upiId}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, upiId: e.target.value })
                }
                className="w-full rounded-xl border border-[#E6DCC8] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#5A554A]">
                Admin PIN
              </label>
              <input
                type="text"
                value={settingsDraft.adminPin}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, adminPin: e.target.value })
                }
                className="w-full rounded-xl border border-[#E6DCC8] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#5A554A]">
                Delivery Fee (₹)
              </label>
              <input
                type="number"
                value={settingsDraft.deliveryFee}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    deliveryFee: Number(e.target.value),
                  })
                }
                className="w-full rounded-xl border border-[#E6DCC8] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#5A554A]">
                Free Delivery Above (₹)
              </label>
              <input
                type="number"
                value={settingsDraft.freeDeliveryAbove}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    freeDeliveryAbove: Number(e.target.value),
                  })
                }
                className="w-full rounded-xl border border-[#E6DCC8] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              className="rounded-xl bg-[#163024] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1E4232]"
            >
              Save Settings
            </button>
            {settingsSaved && (
              <span className="text-xs font-semibold text-emerald-700">
                ✓ Settings saved &amp; synced!
              </span>
            )}
          </div>
        </form>
      )}
    </div>
  );
};
