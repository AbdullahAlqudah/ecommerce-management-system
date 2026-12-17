import { NavLink, Navigate, Route, Routes } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectCartCount } from './store/cartSlice.js';
import Dashboard from './pages/Dashboard.jsx';
import Manage from './pages/Manage.jsx';
import OrderDetails from './pages/OrderDetails.jsx';
import Cart from './pages/Cart.jsx';

const links = [
  ['/','Dashboard','speedometer2'],
  ['/products','Products','box-seam'],
  ['/categories','Categories','grid'],
  ['/users','Customers','people'],
  ['/orders','Orders','receipt'],
  ['/order-items','Order Items','list-check'],
];

export default function App() {
  const count = useSelector(selectCartCount);
  return <div className="app-shell">
    <aside className="sidebar">
      <NavLink to="/" className="brand"><i className="bi bi-shop-window" /> MarketDesk</NavLink>
      <nav aria-label="Primary navigation">
        {links.map(([url, label, icon]) => <NavLink end={url === '/'} className="nav-item" to={url} key={url}>
          <i className={`bi bi-${icon}`} />{label}
        </NavLink>)}
      </nav>
    </aside>
    <div className="workspace">
      <header className="topbar"><span className="workspace-label">Store management</span>
        <NavLink className="cart-link" to="/cart"><i className="bi bi-bag" /> Cart <span className="badge rounded-pill text-bg-primary">{count}</span></NavLink>
      </header>
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/products" element={<Manage key="products" resource="products" />} />
          <Route path="/categories" element={<Manage key="categories" resource="categories" />} />
          <Route path="/users" element={<Manage key="users" resource="users" />} />
          <Route path="/orders" element={<Manage key="orders" resource="orders" />} />
          <Route path="/orders/:id" element={<OrderDetails />} />
          <Route path="/order-items" element={<Manage key="orderItems" resource="orderItems" />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer>MarketDesk Â· E-commerce management system</footer>
    </div>
  </div>;
}
