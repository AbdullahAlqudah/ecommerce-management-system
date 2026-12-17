import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, errorMessage } from '../api.js';
import { Loading, Status } from '../components/Shared.jsx';
import { money } from '../utils/money.js';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    api.dashboard().then((response) => { if (active) setData(response.data); })
      .catch((err) => { if (active) setError(errorMessage(err)); });
    return () => { active = false; };
  }, []);
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!data) return <Loading />;
  const stats = [
    ['Customers',data.total_users,'people'], ['Categories',data.total_categories,'grid'],
    ['Products',data.total_products,'box-seam'], ['Orders',data.total_orders,'receipt'],
    ['Revenue',money(data.total_revenue),'cash-stack'],
  ];
  return <>
    <div className="page-heading"><div><h1>Dashboard</h1><p>Store performance at a glance.</p></div><Link className="btn btn-primary" to="/products">Manage products</Link></div>
    <div className="metric-grid">{stats.map(([label,value,icon]) => <div className="metric-card" key={label}>
      <span className="metric-icon"><i className={`bi bi-${icon}`} /></span><span className="muted">{label}</span><strong>{value}</strong>
    </div>)}</div>
    <section className="panel mt-4"><div className="panel-heading"><h2>Latest orders</h2><Link to="/orders">View all orders <i className="bi bi-arrow-right" /></Link></div>
      <div className="table-responsive"><table className="table align-middle mb-0"><thead><tr><th>Order</th><th>Customer</th><th>Status</th><th>Total</th></tr></thead>
        <tbody>{data.latest_orders.map((order) => <tr key={order.id}>
          <td><Link to={`/orders/${order.id}`}>#{order.id}</Link></td><td>{order.customer?.name}</td><td><Status value={order.status} /></td><td>{money(order.total)}</td>
        </tr>)}</tbody></table>{!data.latest_orders.length && <p className="p-3">No orders yet.</p>}</div>
    </section>
  </>;
}
