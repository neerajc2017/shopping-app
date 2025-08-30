
import { create } from 'zustand';

export const useStore = create((set, get) => ({
  token: null,
  user: null,
  cart: [],
  coupon: null,
  setToken: (token) => set({ token }),
  setUser: (user) => set({ user }),
  addToCart: (item) => {
    const cart = [...get().cart];
    const idx = cart.findIndex(i => i.productId === item.productId);
    if (idx >= 0) cart[idx].qty += item.qty;
    else cart.push(item);
    set({ cart });
  },
  removeFromCart: (productId) => {
    const cart = get().cart.filter(i => i.productId !== productId);
    set({ cart });
  },
  setQty: (productId, qty) => {
    const cart = get().cart.map(i => i.productId === productId ? { ...i, qty } : i);
    set({ cart });
  },
  clearCart: () => set({ cart: [], coupon: null }),
  setCoupon: (coupon) => set({ coupon }),
}));
