import { createSlice } from '@reduxjs/toolkit';

export const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [] },
  reducers: {
    addToCart(state, action) {
      const product = action.payload;
      const item = state.items.find((row) => row.id === product.id);
      if (item) item.quantity = Math.min(10000, item.quantity + 1);
      else state.items.push({ id: product.id, name: product.name, price: product.price, image_url: product.image_url, quantity: 1 });
    },
    removeFromCart(state, action) {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
    increaseQuantity(state, action) {
      const item = state.items.find((row) => row.id === action.payload);
      if (item) item.quantity = Math.min(10000, item.quantity + 1);
    },
    decreaseQuantity(state, action) {
      const item = state.items.find((row) => row.id === action.payload);
      if (item && item.quantity > 1) item.quantity--;
    },
    clearCart(state) {
      state.items = [];
    },
  },
});
export const { addToCart, removeFromCart, increaseQuantity, decreaseQuantity, clearCart } = cartSlice.actions;
export const selectCartItems = (state) => state.cart.items;
export const selectCartCount = (state) => state.cart.items.reduce((sum, item) => sum + item.quantity, 0);
export const selectCartTotal = (state) =>
  state.cart.items.reduce((sum, item) => sum + Math.round(Number(item.price) * 100) * item.quantity, 0) / 100;
export default cartSlice.reducer;
