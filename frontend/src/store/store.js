import { configureStore } from '@reduxjs/toolkit';
import cartReducer from './cartSlice.js';

const storageKey = 'ecommerce-cart-v1';
let items = [];
try {
  const stored = JSON.parse(localStorage.getItem(storageKey) || '[]');
  if (Array.isArray(stored)) {
    items = stored.filter((item) => Number.isInteger(item.id) && typeof item.name === 'string'
      && Number.isFinite(Number(item.price)) && Number(item.price) >= 0
      && Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= 10000);
  }
} catch {
  // Storage may be unavailable; the cart still works in memory.
}
export const store = configureStore({
  reducer: { cart: cartReducer },
  preloadedState: { cart: { items } },
});
store.subscribe(() => {
  try { localStorage.setItem(storageKey, JSON.stringify(store.getState().cart.items)); }
  catch { /* Storage is optional. */ }
});
