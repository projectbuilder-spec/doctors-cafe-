import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  Smartphone,
  CreditCard,
  Building2,
  Banknote,
  CheckCircle2,
  Loader2,
  MessageCircle,
  Lock,
} from 'lucide-react';
import { Order, PaymentMethod, RestaurantSettings } from '../types';
import { buildWhatsAppOrderUrl } from '../utils/whatsapp';

interface PaymentGatewayModalProps {
  orderDraft: Omit<Order, 'paymentMethod' | 'paymentStatus' | 'transactionId' | 'status'>;
  settings: RestaurantSettings;
  onClose: () => void;
  onPaymentComplete: (finalOrder: Order) => void;
}

export const PaymentGatewayModal: React.FC<PaymentGatewayModalProps> = ({
  orderDraft,
  settings,
  onClose,
  onPaymentComplete,
}) => {
  const [method, setMethod] = useState<PaymentMethod>('upi');
  const [upiApp, setUpiApp] = useState<'qr' | 'gpay' | 'phonepe' | 'paytm'>('qr');
  const [upiIdInput, setUpiIdInput] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [bank, setBank] = useState('State Bank of India');
  const [processing, setProcessing] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');

  const handlePay = () => {
    setError('');
    if (method === 'card') {
      const digits = cardNumber.replace(/\s/g, '');
      if (digits.length < 12 || !cardExpiry || cardCvv.length < 3) {
        setError('Please enter valid card details to proceed.');
        return;
      }
    }

    setProcessing(true);
    setTimeout(() => {
      const isCash = method === 'cash';
      const txnId = isCash
        ? undefined
        : `${method.toUpperCase()}${Math.floor(1000000000 + Math.random() * 9000000000)}`;

      const finalOrder: Order = {
        ...orderDraft,
        paymentMethod: method,
        paymentStatus: isCash ? 'pending' : 'paid',
        transactionId: txnId,
        status: isCash ? 'pending' : 'confirmed',
      };

      setProcessing(false);
      setCompletedOrder(finalOrder);
      onPaymentComplete(finalOrder);
    }, 1100);
  };

  if (completedOrder) {
    const waUrl = buildWhatsAppOrderUrl(settings.whatsappNumber, completedOrder);
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
        <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#E6DCC8] bg-[#FAF6EE] shadow-2xl">
          <div className="bg-[#163024] px-6 py-6 text-center text-white">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
            <h3 className="mt-3 text-2xl font-bold">
              {completedOrder.paymentStatus === 'paid'
                ? 'Payment Successful!'
                : 'Order Confirmed!'}
            </h3>
            <p className="mt-1 text-xs text-[#D6CFC0]">
              Order ID: <span className="font-semibold text-white">{completedOrder.id}</span>
            </p>
          </div>

          <div className="space-y-4 p-6">
            <div className="rounded-xl border border-[#E6DCC8] bg-white p-4 text-sm">
              <div className="flex justify-between py-1">
                <span className="text-[#5A554A]">Mode</span>
                <span className="font-semibold capitalize text-[#1E1B16]">
                  {completedOrder.mode}
                  {completedOrder.tableNumber ? ` (${completedOrder.tableNumber})` : ''}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-[#5A554A]">Amount</span>
                <span className="font-bold text-[#163024]">₹{completedOrder.total}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-[#5A554A]">Payment Status</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                    completedOrder.paymentStatus === 'paid'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {completedOrder.paymentStatus === 'paid'
                    ? 'PAID ONLINE'
                    : 'PAY AT COUNTER / COD'}
                </span>
              </div>
              {completedOrder.transactionId && (
                <div className="flex justify-between py-1">
                  <span className="text-[#5A554A]">Transaction ID</span>
                  <span className="font-mono text-xs text-[#1E1B16]">
                    {completedOrder.transactionId}
                  </span>
                </div>
              )}
            </div>

            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1FB857]"
            >
              <MessageCircle className="h-4 w-4" />
              Send Order Receipt to Restaurant WhatsApp
            </a>

            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-xl border border-[#163024] bg-white px-4 py-2.5 text-sm font-semibold text-[#163024] transition hover:bg-[#163024]/5"
            >
              Back to Menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#E6DCC8] bg-white shadow-2xl">
        {/* Gateway Header */}
        <div className="flex items-center justify-between bg-[#163024] px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border-2 border-[#C59B48] bg-white shadow-sm">
              <img
                src="/images/logo.png"
                alt="MP's Doctors Cafe Logo"
                className="h-full w-full scale-110 object-cover"
              />
            </div>
            <div>
              <p className="text-sm font-semibold">MP&apos;s Doctors Cafe &amp; Restaurant</p>
              <p className="flex items-center gap-1 text-[11px] text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                256-bit Secure Checkout • {orderDraft.id}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-[10px] uppercase tracking-wider text-[#D6CFC0]">Total</p>
              <p className="text-lg font-bold text-[#C59B48]">₹{orderDraft.total}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-[#D6CFC0] hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-12">
          {/* Method Tabs */}
          <div className="border-b border-[#E6DCC8] bg-[#FAF6EE] p-3 md:col-span-4 md:border-r md:border-b-0">
            <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-[#5A554A]">
              Payment Options
            </p>
            <div className="grid grid-cols-2 gap-1.5 md:grid-cols-1">
              {[
                { id: 'upi' as const, label: 'UPI / QR Code', icon: Smartphone },
                { id: 'card' as const, label: 'Card (Visa/MC)', icon: CreditCard },
                { id: 'netbanking' as const, label: 'Netbanking', icon: Building2 },
                {
                  id: 'cash' as const,
                  label: orderDraft.mode === 'delivery' ? 'Cash on Delivery' : 'Pay at Counter',
                  icon: Banknote,
                },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = method === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setMethod(opt.id);
                      setError('');
                    }}
                    className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition ${
                      active
                        ? 'bg-[#163024] text-white shadow-sm'
                        : 'text-[#1E1B16] hover:bg-[#EFE7D6]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Method Body */}
          <div className="p-5 md:col-span-8">
            {method === 'upi' && (
              <div className="space-y-4">
                <div className="flex gap-2">
                  {[
                    { id: 'qr' as const, label: 'Scan QR' },
                    { id: 'gpay' as const, label: 'GPay' },
                    { id: 'phonepe' as const, label: 'PhonePe' },
                    { id: 'paytm' as const, label: 'Paytm' },
                  ].map((app) => (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => setUpiApp(app.id)}
                      className={`flex-1 rounded-lg border py-1.5 text-xs font-semibold transition ${
                        upiApp === app.id
                          ? 'border-[#163024] bg-[#163024]/5 text-[#163024]'
                          : 'border-[#E6DCC8] text-[#5A554A]'
                      }`}
                    >
                      {app.label}
                    </button>
                  ))}
                </div>

                {upiApp === 'qr' ? (
                  <div className="flex flex-col items-center rounded-xl border border-[#E6DCC8] bg-[#FAF6EE] p-4 text-center">
                    {/* Crisp SVG QR pattern representing restaurant UPI */}
                    <div className="rounded-xl border border-[#E6DCC8] bg-white p-3">
                      <svg viewBox="0 0 100 100" className="h-28 w-28 text-[#163024]">
                        <rect x="6" y="6" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="5" />
                        <rect x="13" y="13" width="12" height="12" fill="currentColor" />
                        <rect x="68" y="6" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="5" />
                        <rect x="75" y="13" width="12" height="12" fill="currentColor" />
                        <rect x="6" y="68" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="5" />
                        <rect x="13" y="75" width="12" height="12" fill="currentColor" />
                        <path
                          d="M40 10h8v8h-8zm12 0h8v12h-8zm-12 16h12v8H40zm16 10h8v8h-8zm-46 10h12v8H10zm20 0h10v10H30zm18 0h10v8H48zm16 0h14v10H64zm20 0h10v8H84zM40 60h12v12H40zm18 4h10v8H58zm16 0h16v10H74zM42 78h14v12H42zm20 6h10v10H62zm16-4h12v14H78z"
                          fill="currentColor"
                        />
                      </svg>
                    </div>
                    <p className="mt-2.5 text-xs font-semibold text-[#1E1B16]">
                      Scan with any UPI App
                    </p>
                    <p className="text-[11px] text-[#5A554A]">
                      UPI ID: <span className="font-mono font-semibold">{settings.upiId}</span>
                    </p>
                  </div>
                ) : (
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#5A554A]">
                      Enter your UPI ID (optional for instant request)
                    </label>
                    <input
                      type="text"
                      value={upiIdInput}
                      onChange={(e) => setUpiIdInput(e.target.value)}
                      placeholder="yourname@okaxis / 9845XXXXXX@ybl"
                      className="w-full rounded-xl border border-[#E6DCC8] px-3.5 py-2.5 text-sm focus:border-[#163024] focus:outline-none"
                    />
                  </div>
                )}
              </div>
            )}

            {method === 'card' && (
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#5A554A]">
                    Card Number
                  </label>
                  <input
                    type="text"
                    maxLength={19}
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="4532 •••• •••• 8821"
                    className="w-full rounded-xl border border-[#E6DCC8] px-3.5 py-2.5 text-sm focus:border-[#163024] focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#5A554A]">
                      Expiry (MM/YY)
                    </label>
                    <input
                      type="text"
                      maxLength={5}
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      placeholder="09/28"
                      className="w-full rounded-xl border border-[#E6DCC8] px-3.5 py-2.5 text-sm focus:border-[#163024] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#5A554A]">
                      CVV
                    </label>
                    <input
                      type="password"
                      maxLength={4}
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      placeholder="•••"
                      className="w-full rounded-xl border border-[#E6DCC8] px-3.5 py-2.5 text-sm focus:border-[#163024] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {method === 'netbanking' && (
              <div className="space-y-3">
                <label className="block text-xs font-semibold text-[#5A554A]">
                  Select Your Bank
                </label>
                <select
                  value={bank}
                  onChange={(e) => setBank(e.target.value)}
                  className="w-full rounded-xl border border-[#E6DCC8] bg-white px-3.5 py-2.5 text-sm focus:border-[#163024] focus:outline-none"
                >
                  <option>State Bank of India</option>
                  <option>HDFC Bank</option>
                  <option>ICICI Bank</option>
                  <option>Canara Bank</option>
                  <option>Axis Bank</option>
                  <option>Karnataka Bank</option>
                </select>
              </div>
            )}

            {method === 'cash' && (
              <div className="rounded-xl border border-[#E6DCC8] bg-[#FAF6EE] p-4 text-sm text-[#1E1B16]">
                <p className="font-semibold">
                  {orderDraft.mode === 'delivery'
                    ? 'Cash / UPI on Delivery'
                    : 'Pay at Restaurant Counter'}
                </p>
                <p className="mt-1 text-xs text-[#5A554A]">
                  Your order will be sent to the kitchen immediately. Pay ₹{orderDraft.total} via
                  cash or UPI upon{' '}
                  {orderDraft.mode === 'delivery' ? 'delivery' : 'serving / pickup'}.
                </p>
              </div>
            )}

            {error && <p className="mt-3 text-xs font-medium text-red-600">{error}</p>}

            <button
              type="button"
              disabled={processing}
              onClick={handlePay}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#163024] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1E4232] disabled:opacity-70"
            >
              {processing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Processing Payment...
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4 text-[#C59B48]" />
                  {method === 'cash'
                    ? `Confirm Order • ₹${orderDraft.total}`
                    : `Pay ₹${orderDraft.total} Now`}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
