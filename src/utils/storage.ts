import { INITIAL_MENU, INITIAL_ORDERS, DEFAULT_SETTINGS } from '../data/menuData';
import { MenuItem, Order, RestaurantSettings } from '../types';

const KEYS = {
  MENU: 'dc_menu_v1',
  ORDERS: 'dc_orders_v1',
  SETTINGS: 'dc_settings_v1',
};

export function loadMenu(): MenuItem[] {
  try {
    const raw = localStorage.getItem(KEYS.MENU);
    if (!raw) return INITIAL_MENU;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_MENU;
  } catch {
    return INITIAL_MENU;
  }
}

export function saveMenu(menu: MenuItem[]): void {
  localStorage.setItem(KEYS.MENU, JSON.stringify(menu));
}

export function loadOrders(): Order[] {
  try {
    const raw = localStorage.getItem(KEYS.ORDERS);
    if (!raw) return INITIAL_ORDERS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_ORDERS;
  } catch {
    return INITIAL_ORDERS;
  }
}

export function saveOrders(orders: Order[]): void {
  localStorage.setItem(KEYS.ORDERS, JSON.stringify(orders));
}

export function loadSettings(): RestaurantSettings {
  try {
    const raw = localStorage.getItem(KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: RestaurantSettings): void {
  localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
}
