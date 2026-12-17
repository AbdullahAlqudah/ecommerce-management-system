import test from 'node:test';
import assert from 'node:assert/strict';
import reducer, { addToCart, removeFromCart, increaseQuantity, decreaseQuantity, clearCart, selectCartCount, selectCartTotal } from '../src/store/cartSlice.js';

test('cart combines duplicate products, calculates totals and changes quantities', () => {
  const product = { id: 1, name: 'Mouse', price: '12.50' };
  let cart = reducer(undefined, addToCart(product));
  cart = reducer(cart, addToCart(product));
  assert.equal(cart.items.length, 1);
  assert.equal(selectCartCount({ cart }), 2);
  assert.equal(selectCartTotal({ cart }), 25);
  cart = reducer(cart, increaseQuantity(1));
  assert.equal(selectCartTotal({ cart }), 37.5);
  cart = reducer(cart, decreaseQuantity(1));
  assert.equal(selectCartCount({ cart }), 2);
  cart = reducer(cart, removeFromCart(1));
  assert.equal(cart.items.length, 0);
  cart = reducer(reducer(cart, addToCart(product)), clearCart());
  assert.equal(selectCartTotal({ cart }), 0);
});
