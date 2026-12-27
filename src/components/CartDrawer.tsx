import React, { useState } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  CreditCard,
  MessageCircle,
  Utensils,
  Bike,
  ShoppingBag,
  AlertCircle,
} from 'lucide-react';
import { CartItem, Order, OrderMode, RestaurantSettings } from '../types';
import { buildWhatsAppOrderUrl } from '../utils/whatsapp';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  orderMode: OrderMode;
  onChangeMode: (mode: OrderMode) => void;
  tableNumber: string;
  onChangeTable: (val: string) => void;
  deliveryAddress: string;
  onChangeAddress: (val: string) => void;
  landmark: string;
  onChangeLandmark: (val: string) => void;
  pickupTime: string;
  onChangePickupTime: (val: string) => void;
  customerName: string;
  onChangeName: (val: string) => void;
  customerPhone: string;
  onChangePhone: (val: string) => void;
  settings: RestaurantSettings;
  onUpdateQty: (cartId: string, delta: number) => void;
  onRemoveItem: (cartId: string) => void;
  onProceedToPayment: (
    orderDraft: Omit<Order, 'paymentMethod' | 'paymentStatus' | 'transactionId' | 'status'>
  ) => void;
  onWhatsAppOrder: (order: Order) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cart,
  orderMode,
  onChangeMode,
  tableNumber,
  onChangeTable,
  deliveryAddress,
  onChangeAddress,
  landmark,
  onChangeLandmark,
  pickupTime,
  onChangePickupTime,
  customerName,
  onChangeName,
  customerPhone,
  onChangePhone,
  settings,
  onUpdateQty,
  onRemoveItem,
  onProceedToPayment,
  onWhatsAppOrder,
}) => {
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const subtotal = cart.reduce((sum, ci) => {
    const unit = ci.item.price + (ci.customization?.addonPrice || 0);
    return sum + unit * ci.quantity;
  }, 0);

  const gst = Math.round((subtotal * settings.gstPercent) / 100);
  const deliveryFee =
    orderMode === 'delivery' && subtotal > 0 && subtotal < settings.freeDeliveryAbove
      ? settings.deliveryFee
      : 0;
  const total = subtotal + gst + deliveryFee;

  const buildOrderDraft = (): Omit<
    Order,
    'paymentMethod' | 'paymentStatus' | 'transactionId' | 'status'
  > | null => {
    if (!settings.isOpen) {
      setError('The restaurant is currently paused for online orders.');
      return null;
    }
    if (cart.length === 0) {
      setError('Your cart is empty.');
      return null;
    }
    if (!customerName.trim()) {
      setError('Please enter your name.');
      return null;
    }
    if (customerPhone.replace(/\D/g, '').length < 10) {
      setError('Please enter a valid 10-digit phone / WhatsApp number.');
      return null;
    }
    if (orderMode === 'dine-in' && !tableNumber) {
      setError('Please select your dine-in table number.');
      return null;
    }
    if (orderMode === 'delivery' && !deliveryAddress.trim()) {
      setError('Please enter your delivery address in Shivamogga.');
      return null;
    }

    setError('');
    const orderId = `DC-${Math.floor(1050 + Math.random() * 8900)}`;

    return {
      id: orderId,
      createdAt: new Date().toISOString(),
      mode: orderMode,
      tableNumber: orderMode === 'dine-in' ? tableNumber : undefined,
      deliveryAddress: orderMode === 'delivery' ? deliveryAddress.trim() : undefined,
      landmark: orderMode === 'delivery' && landmark.trim() ? landmark.trim() : undefined,
      pickupTime: orderMode === 'takeaway' ? pickupTime : undefined,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      items: cart.map((ci) => {
        const parts: string[] = [];
        if (ci.customization?.spiceLevel) parts.push(`${ci.customization.spiceLevel} Spice`);
        if (ci.customization?.jain) parts.push('Jain');
        if (ci.customization?.addons.length) parts.push(ci.customization.addons.join(', '));
        if (ci.customization?.notes) parts.push(ci.customization.notes);

        return {
          name: ci.item.name,
          quantity: ci.quantity,
          unitPrice: ci.item.price + (ci.customization?.addonPrice || 0),
          customizationText: parts.length ? parts.join(' • ') : undefined,
        };
      }),
      subtotal,
      gst,
      deliveryFee,
      total,
    };
  };

  const handlePayOnline = () => {
    const draft = buildOrderDraft();
    if (!draft) return;
    onProceedToPayment(draft);
  };

  const handleWhatsApp = () => {
    const draft = buildOrderDraft();
    if (!draft) return;
    const order: Order = {
      ...draft,
      paymentMethod: 'whatsapp',
      paymentStatus: 'pending',
      status: 'pending',
    };
    const url = buildWhatsAppOrderUrl(settings.whatsappNumber, order);
    onWhatsAppOrder(order);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-black/50 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col bg-[#FAF6EE] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E6DCC8] bg-[#163024] px-5 py-4 text-white">
          <div>
            <h2 className="text-xl font-bold">Your Order Cart</h2>
            <p className="text-xs text-[#D6CFC0]">
              {cart.reduce((s, c) => s + c.quantity, 0)} items • MP&apos;s Doctors Cafe
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#D6CFC0] hover:bg-white/10 hover:text-white"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* Order Mode Switcher */}
          <div className="rounded-2xl border border-[#E6DCC8] bg-white p-3.5">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#5A554A]">
              Order Type
            </p>
            <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[#FAF6EE] p-1">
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
                    onClick={() => onChangeMode(m.id)}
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

            {/* Mode-specific fields */}
            <div className="mt-3 space-y-2.5">
              {orderMode === 'dine-in' && (
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#5A554A]">
                    Select Table
                  </label>
                  <select
                    value={tableNumber}
                    onChange={(e) => onChangeTable(e.target.value)}
                    className="w-full rounded-xl border border-[#E6DCC8] bg-[#FAF6EE] px-3 py-2 text-sm font-medium focus:border-[#163024] focus:outline-none"
                  >
                    {Array.from({ length: settings.tableCount }, (_, i) => `Table ${i + 1}`).map(
                      (t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      )
                    )}
                  </select>
                </div>
              )}

              {orderMode === 'delivery' && (
                <>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#5A554A]">
                      Delivery Address (Shivamogga) *
                    </label>
                    <textarea
                      rows={2}
                      value={deliveryAddress}
                      onChange={(e) => onChangeAddress(e.target.value)}
                      placeholder="House/Flat No, Street, Area (e.g. Durgigudi, Tilak Nagar)"
                      className="w-full rounded-xl border border-[#E6DCC8] bg-[#FAF6EE] px-3 py-2 text-sm focus:border-[#163024] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#5A554A]">
                      Landmark (Optional)
                    </label>
                    <input
                      type="text"
                      value={landmark}
                      onChange={(e) => onChangeLandmark(e.target.value)}
                      placeholder="Near Central Mall / Bharat Diagnostic"
                      className="w-full rounded-xl border border-[#E6DCC8] bg-[#FAF6EE] px-3 py-2 text-sm focus:border-[#163024] focus:outline-none"
                    />
                  </div>
                </>
              )}

              {orderMode === 'takeaway' && (
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#5A554A]">
                    Pickup Time
                  </label>
                  <select
                    value={pickupTime}
                    onChange={(e) => onChangePickupTime(e.target.value)}
                    className="w-full rounded-xl border border-[#E6DCC8] bg-[#FAF6EE] px-3 py-2 text-sm font-medium focus:border-[#163024] focus:outline-none"
                  >
                    <option>ASAP (15–20 mins)</option>
                    <option>In 30 mins</option>
                    <option>In 45 mins</option>
                    <option>In 1 hour</option>
                  </select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#5A554A]">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => onChangeName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full rounded-xl border border-[#E6DCC8] bg-[#FAF6EE] px-3 py-2 text-sm focus:border-[#163024] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#5A554A]">
                    WhatsApp / Phone *
                  </label>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => onChangePhone(e.target.value)}
                    placeholder="10-digit mobile"
                    className="w-full rounded-xl border border-[#E6DCC8] bg-[#FAF6EE] px-3 py-2 text-sm focus:border-[#163024] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Cart Items */}
          {cart.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D8CCB4] bg-white/70 p-8 text-center">
              <ShoppingBag className="mx-auto h-10 w-10 text-[#C59B48]" />
              <p className="mt-2 font-display text-xl font-semibold text-[#1E1B16]">
                Your plate is empty
              </p>
              <p className="mt-1 text-xs text-[#5A554A]">
                Add dishes from our North Indian, South Indian, or Indo-Chinese menu.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {cart.map((ci) => {
                const unitPrice = ci.item.price + (ci.customization?.addonPrice || 0);
                return (
                  <div
                    key={ci.cartId}
                    className="flex items-start justify-between gap-3 rounded-2xl border border-[#E6DCC8] bg-white p-3.5"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-xs border border-[#1D7A3C]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#1D7A3C]" />
                        </span>
                        <p className="truncate text-sm font-semibold text-[#1E1B16]">
                          {ci.item.name}
                        </p>
                      </div>
                      {ci.customization && (
                        <p className="mt-1 text-[11px] text-[#5A554A]">
                          {[
                            ci.customization.spiceLevel && `${ci.customization.spiceLevel} Spice`,
                            ci.customization.jain && 'Jain',
                            ...ci.customization.addons,
                            ci.customization.notes,
                          ]
                            .filter(Boolean)
                            .join(' • ')}
                        </p>
                      )}
                      <p className="mt-1 text-xs font-semibold text-[#163024]">
                        ₹{unitPrice * ci.quantity}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <div className="flex items-center rounded-lg border border-[#E6DCC8] bg-[#FAF6EE]">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(ci.cartId, -1)}
                          className="p-1.5 text-[#163024] hover:bg-[#EFE7D6]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="px-2 text-xs font-bold">{ci.quantity}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(ci.cartId, 1)}
                          className="p-1.5 text-[#163024] hover:bg-[#EFE7D6]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(ci.cartId)}
                        className="rounded-lg p-1.5 text-[#9A9284] hover:bg-red-50 hover:text-red-600"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Bill Summary */}
          {cart.length > 0 && (
            <div className="rounded-2xl border border-[#E6DCC8] bg-white p-4 text-sm">
              <div className="flex justify-between py-1 text-[#5A554A]">
                <span>Item Subtotal</span>
                <span>₹{subtotal}</span>
              </div>
              <div className="flex justify-between py-1 text-[#5A554A]">
                <span>GST ({settings.gstPercent}%)</span>
                <span>₹{gst}</span>
              </div>
              {orderMode === 'delivery' && (
                <div className="flex justify-between py-1 text-[#5A554A]">
                  <span>Delivery Fee</span>
                  <span>
                    {deliveryFee === 0 ? (
                      <span className="font-semibold text-[#1D7A3C]">FREE</span>
                    ) : (
                      `₹${deliveryFee}`
                    )}
                  </span>
                </div>
              )}
              <div className="mt-2 flex justify-between border-t border-[#E6DCC8] pt-2.5 text-base font-bold text-[#163024]">
                <span>Grand Total</span>
                <span>₹{total}</span>
              </div>
              {orderMode === 'delivery' && deliveryFee > 0 && (
                <p className="mt-1.5 text-[11px] text-[#5A554A]">
                  Add ₹{settings.freeDeliveryAbove - subtotal} more for free delivery!
                </p>
              )}
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {cart.length > 0 && (
          <div className="space-y-2.5 border-t border-[#E6DCC8] bg-white p-4">
            <button
              type="button"
              onClick={handlePayOnline}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#163024] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1E4232]"
            >
              <CreditCard className="h-4 w-4 text-[#C59B48]" />
              Pay Online (UPI / Card / Netbanking) • ₹{total}
            </button>
            <button
              type="button"
              onClick={handleWhatsApp}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1FB857]"
            >
              <MessageCircle className="h-4 w-4" />
              Order Directly on WhatsApp
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
