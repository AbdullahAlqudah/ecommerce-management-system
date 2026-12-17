import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, errorMessage } from '../api.js';
import { Loading, Status } from '../components/Shared.jsx';
import { money } from '../utils/money.js';

export default function OrderDetails() {
  const { id } = useParams();
  const [order,setOrder] = useState(null);
  const [error,setError] = useState('');
  useEffect(() => {
    let active = true;
    api.orders.get(id).then(({data}) => { if (active) setOrder(data.data); })
      .catch((err) => { if (active) setError(errorMessage(err)); });
    return () => { active = false; };
  }, [id]);
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!order) return <Loading />;
  return <>
    <Link to="/orders" className="d-inline-block mb-3"><i className="bi bi-arrow-left" /> Back to orders</Link>
    <div className="page-heading"><div><h1>Order #{order.id}</h1><p>{order.customer?.name} Â· {order.customer?.email}</p></div><Status value={order.status} /></div>
    <section className="panel"><div className="panel-heading"><h2>Order items</h2><Link to="/order-items">Manage items</Link></div>
      <div className="table-responsive"><table className="table align-middle mb-0"><thead><tr><th>Product</th><th>Unit price</th><th>Quantity</th><th>Subtotal</th></tr></thead>
        <tbody>{order.items.map((item) => <tr key={item.id}><td>{item.product?.name}</td><td>{money(item.unit_price)}</td><td>{item.quantity}</td><td>{money(item.subtotal)}</td></tr>)}</tbody>
      </table></div><div className="p-4 text-end"><span>Total: </span><strong className="fs-4">{money(order.total)}</strong></div>
    </section>
  </>;
}
