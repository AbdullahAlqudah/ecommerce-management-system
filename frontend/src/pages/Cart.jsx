import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { selectCartItems, selectCartCount, selectCartTotal, increaseQuantity, decreaseQuantity, removeFromCart, clearCart } from '../store/cartSlice.js';
import { ProductImage } from '../components/Shared.jsx';
import { money } from '../utils/money.js';

export default function Cart() {
  const items = useSelector(selectCartItems);
  const count = useSelector(selectCartCount);
  const total = useSelector(selectCartTotal);
  const dispatch = useDispatch();
  return <>
    <div className="page-heading"><div><h1>Shopping Cart</h1><p>{count} items in your cart</p></div><Link to="/products" className="btn btn-outline-primary">Browse products</Link></div>
    {items.length === 0 ? <section className="panel empty-cart"><i className="bi bi-bag display-5" /><h2>Your cart is empty</h2><Link to="/products" className="btn btn-primary">View products</Link></section>
      : <div className="cart-grid"><section className="panel table-responsive"><table className="table align-middle mb-0"><thead><tr><th>Product</th><th>Unit price</th><th>Quantity</th><th>Subtotal</th><th /></tr></thead>
        <tbody>{items.map((item) => <tr key={item.id}>
          <td><div className="d-flex align-items-center gap-2"><ProductImage row={item} /><span>{item.name}</span></div></td>
          <td>{money(item.price)}</td><td><div className="quantity"><button className="btn btn-sm btn-light" aria-label="Decrease quantity" disabled={item.quantity <= 1} onClick={() => dispatch(decreaseQuantity(item.id))}>âˆ’</button>
            <span>{item.quantity}</span><button className="btn btn-sm btn-light" aria-label="Increase quantity" onClick={() => dispatch(increaseQuantity(item.id))}>+</button></div></td>
          <td>{money(Number(item.price) * item.quantity)}</td><td><button className="btn btn-sm btn-outline-danger" onClick={() => dispatch(removeFromCart(item.id))} aria-label={`Remove ${item.name}`}><i className="bi bi-trash" /></button></td>
        </tr>)}</tbody>
      </table></section><section className="panel p-4 summary"><h2>Cart total</h2><p className="muted">{count} items</p><strong className="fs-3">{money(total)}</strong><button className="btn btn-outline-danger mt-4" onClick={() => { if (window.confirm('Clear your cart?')) dispatch(clearCart()); }}>Clear cart</button></section></div>}
  </>;
}
