import { Order, OrderMode } from '../types';

export function cleanPhoneForWa(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function buildWhatsAppDirectUrl(whatsappNumber: string, prefillText?: string): string {
  const clean = cleanPhoneForWa(whatsappNumber);
  const base = `https://wa.me/${clean}`;
  if (!prefillText) return base;
  return `${base}?text=${encodeURIComponent(prefillText)}`;
}

export function formatOrderModeLabel(mode: OrderMode): string {
  if (mode === 'dine-in') return 'Dine-In';
  if (mode === 'delivery') return 'Home Delivery';
  return 'Takeaway / Pickup';
}

export function buildWhatsAppOrderUrl(whatsappNumber: string, order: Order): string {
  const lines: string[] = [
    `*NEW ORDER — MP's Doctors Cafe & Restaurant*`,
    `Order ID: *${order.id}*`,
    `Order Type: *${formatOrderModeLabel(order.mode)}*`,
  ];

  if (order.mode === 'dine-in' && order.tableNumber) {
    lines.push(`Table: *${order.tableNumber}*`);
  } else if (order.mode === 'delivery' && order.deliveryAddress) {
    lines.push(`Delivery Address: ${order.deliveryAddress}`);
    if (order.landmark) lines.push(`Landmark: ${order.landmark}`);
  } else if (order.mode === 'takeaway' && order.pickupTime) {
    lines.push(`Pickup Time: *${order.pickupTime}*`);
  }

  lines.push(`Customer: ${order.customerName} (${order.customerPhone})`);
  lines.push('');
  lines.push('*Order Items:*');
  order.items.forEach((it, idx) => {
    const custom = it.customizationText ? ` _(${it.customizationText})_` : '';
    lines.push(`${idx + 1}. ${it.name} x ${it.quantity} — ₹${it.unitPrice * it.quantity}${custom}`);
  });

  lines.push('');
  lines.push(`Subtotal: ₹${order.subtotal}`);
  lines.push(`GST: ₹${order.gst}`);
  if (order.deliveryFee > 0) {
    lines.push(`Delivery Fee: ₹${order.deliveryFee}`);
  }
  lines.push(`*Grand Total: ₹${order.total}*`);
  lines.push(
    `Payment: ${order.paymentMethod.toUpperCase()} (${order.paymentStatus === 'paid' ? 'PAID' : 'Pay on Delivery / Counter'})`
  );
  if (order.transactionId) {
    lines.push(`Transaction Ref: ${order.transactionId}`);
  }

  return buildWhatsAppDirectUrl(whatsappNumber, lines.join('\n'));
}

export function buildCustomerStatusWhatsAppUrl(order: Order): string {
  const statusMap: Record<Order['status'], string> = {
    pending: 'received and is pending confirmation',
    confirmed: 'confirmed! Our kitchen is getting started.',
    preparing: 'being freshly prepared by our chefs.',
    ready:
      order.mode === 'delivery'
        ? 'packed and out for delivery!'
        : order.mode === 'dine-in'
          ? `ready and being served to ${order.tableNumber || 'your table'}!`
          : 'ready for pickup at the counter!',
    completed: 'completed. Thank you for dining with MP’s Doctors Cafe & Restaurant!',
    cancelled: 'cancelled. Please call us for any assistance.',
  };

  const msg = `Hello ${order.customerName},\n\nYour order *${order.id}* (₹${order.total}) at *MP's Doctors Cafe & Restaurant, Shivamogga* is ${statusMap[order.status]}\n\nThank you!`;
  return buildWhatsAppDirectUrl(order.customerPhone, msg);
}
