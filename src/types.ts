export type OrderMode = 'dine-in' | 'delivery' | 'takeaway';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'completed'
  | 'cancelled';

export type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'cash' | 'whatsapp';

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: string;
  subcategory: string;
  description: string;
  customizable?: boolean;
  available: boolean;
  bestseller?: boolean;
}

export interface ItemCustomization {
  spiceLevel?: 'Mild' | 'Medium' | 'Spicy';
  jain?: boolean;
  addons: string[];
  addonPrice: number;
  notes?: string;
}

export interface CartItem {
  cartId: string;
  item: MenuItem;
  quantity: number;
  customization?: ItemCustomization;
}

export interface Order {
  id: string;
  createdAt: string;
  mode: OrderMode;
  tableNumber?: string;
  deliveryAddress?: string;
  landmark?: string;
  pickupTime?: string;
  customerName: string;
  customerPhone: string;
  items: {
    name: string;
    quantity: number;
    unitPrice: number;
    customizationText?: string;
  }[];
  subtotal: number;
  gst: number;
  deliveryFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'paid' | 'pending';
  transactionId?: string;
  status: OrderStatus;
}

export interface RestaurantSettings {
  isOpen: boolean;
  phone: string;
  whatsappNumber: string;
  upiId: string;
  deliveryFee: number;
  freeDeliveryAbove: number;
  gstPercent: number;
  tableCount: number;
  adminPin: string;
}
