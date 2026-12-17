import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { api, allRecords, errorMessage } from '../api.js';
import { Loading, ProductImage, Status } from '../components/Shared.jsx';
import { money } from '../utils/money.js';
import { addToCart } from '../store/cartSlice.js';
import { useNotice } from '../context/notice.js';

const configs = {
  users: { title: 'Customers', singular: 'customer', fields: [['name','Name'],['email','Email','email'],['password','Password','password']], columns: [['name','Name'],['email','Email'],['orders_count','Orders']] },
  categories: { title: 'Categories', singular: 'category', fields: [['name','Name'],['description','Description','textarea'],['image','Image','file']], columns: [['name','Category'],['description','Description'],['products_count','Products']], image: true },
  products: { title: 'Products', singular: 'product', fields: [['name','Name'],['category_id','Category','categories'],['description','Description','textarea'],['price','Price (JOD)','number'],['image','Image','file']], columns: [['name','Product'],['category','Category'],['price','Price']], image: true },
  orders: { title: 'Orders', singular: 'order', fields: [['user_id','Customer','users'],['status','Status','statuses']], columns: [['id','Order'],['customer','Customer'],['status','Status'],['total','Total']] },
  orderItems: { title: 'Order items', singular: 'order item', fields: [['order_id','Order','orders'],['product_id','Product','products'],['quantity','Quantity','number'],['unit_price','Unit price (optional)','number']], columns: [['order_id','Order'],['product','Product'],['quantity','Quantity'],['unit_price','Unit price'],['subtotal','Subtotal']] },
};
const emptyForm = (config) => Object.fromEntries(config.fields.map(([name]) => [name, name === 'status' ? 'pending' : name === 'quantity' ? '1' : '']));
const renderCell = (row, property) => {
  if (['category','customer','product'].includes(property)) return row[property]?.name || 'â€”';
  if (['price','total','subtotal','unit_price'].includes(property)) return money(row[property]);
  if (property === 'status') return <Status value={row.status} />;
  if (property === 'id' || property === 'order_id') return <Link to={`/orders/${row[property]}`}>#{row[property]}</Link>;
  return row[property] ?? 'â€”';
};

export default function Manage({ resource }) {
  const config = configs[resource];
  const [rows, setRows] = useState([]);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm(config));
  const [file, setFile] = useState(null);
  const [options, setOptions] = useState({});
  const [saving, setSaving] = useState(false);
  const notify = useNotice();
  const dispatch = useDispatch();

  useEffect(() => {
    let active = true;
    api[resource].list(page).then(({ data }) => {
      if (active) { setRows(data.data); setLastPage(data.meta.last_page); setLoading(false); }
    }).catch((err) => { if (active) { setError(errorMessage(err)); setLoading(false); } });
    return () => { active = false; };
  }, [resource, page, revision]);

  async function open(row = null) {
    setFormError(''); setFile(null);
    setForm(row ? Object.fromEntries(config.fields.map(([name]) => [name, ['password','image'].includes(name) ? '' : row[name] ?? ''])) : emptyForm(config));
    setEditing({ row });
    setOptions({});
    setSaving(true);
    try {
      const types = config.fields.map((field) => field[2]).filter((type) => ['categories','users','orders','products'].includes(type));
      const results = await Promise.all(types.map(async (type) => [type, await allRecords(type)]));
      setOptions(Object.fromEntries(results));
    } catch (err) { setFormError(errorMessage(err)); }
    finally { setSaving(false); }
  }
  function refresh(nextPage = page) {
    setError(''); setLoading(true); setPage(nextPage); setRevision((value) => value + 1);
  }
  async function submit(event) {
    event.preventDefault(); setSaving(true); setFormError('');
    try {
      const payload = {};
      for (const [name] of config.fields) {
        if (name === 'image' || ((name === 'password' || name === 'unit_price') && !form[name])) continue;
        payload[name] = form[name];
      }
      let body = payload;
      if (config.image) {
        body = new FormData();
        for (const [key,value] of Object.entries(payload)) body.append(key, String(value));
        if (file) body.append('image', file);
      }
      if (editing.row) await api[resource].update(editing.row.id, body);
      else await api[resource].create(body);
      setEditing(null); notify(`${config.singular} saved successfully.`); refresh(editing.row ? page : 1);
    } catch (err) { setFormError(errorMessage(err)); }
    finally { setSaving(false); }
  }
  async function remove(row) {
    if (!window.confirm(`Delete this ${config.singular}?`)) return;
    setError('');
    try {
      await api[resource].remove(row.id); notify('Record deleted.'); refresh(rows.length === 1 && page > 1 ? page - 1 : page);
    } catch (err) { setError(errorMessage(err)); }
  }

  return <>
    <div className="page-heading"><div><h1>{config.title}</h1><p>Manage your {config.title.toLowerCase()}.</p></div>
      <button className="btn btn-primary" onClick={() => open()}><i className="bi bi-plus-lg me-2" />Add {config.singular}</button>
    </div>
    {error && <div className="alert alert-danger">{error}</div>}
    <section className="panel">
      {loading ? <Loading /> : <div className="table-responsive"><table className="table align-middle mb-0">
        <thead><tr>{config.image && <th>Image</th>}{config.columns.map(([key,label]) => <th key={key}>{label}</th>)}<th className="text-end">Actions</th></tr></thead>
        <tbody>{rows.map((row) => <tr key={row.id}>{config.image && <td><ProductImage row={row} /></td>}
          {config.columns.map(([key]) => <td key={key}>{renderCell(row,key)}</td>)}
          <td><div className="actions">
            {resource === 'products' && <button className="btn btn-sm btn-outline-primary" onClick={() => { dispatch(addToCart(row)); notify('Added to cart.'); }}><i className="bi bi-bag-plus" /> Add</button>}
            {resource === 'orders' && <Link className="btn btn-sm btn-outline-secondary" to={`/orders/${row.id}`}>Details</Link>}
            <button className="btn btn-sm btn-outline-secondary" onClick={() => open(row)}>Edit</button>
            <button className="btn btn-sm btn-outline-danger" onClick={() => remove(row)}>Delete</button>
          </div></td>
        </tr>)}</tbody>
      </table>{rows.length === 0 && <p className="p-4 text-center text-secondary">No records found.</p>}</div>}
      <div className="pagination-bar"><button className="btn btn-outline-secondary btn-sm" disabled={loading || page <= 1} onClick={() => refresh(page - 1)}>Previous</button><span>Page {page} of {lastPage}</span><button className="btn btn-outline-secondary btn-sm" disabled={loading || page >= lastPage} onClick={() => refresh(page + 1)}>Next</button></div>
    </section>
    {editing && <div className="dialog-overlay" onClick={(event) => { if (event.target === event.currentTarget && !saving) setEditing(null); }}>
      <section className="dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
        <div className="panel-heading"><h2 id="dialog-title">{editing.row ? 'Edit' : 'Add'} {config.singular}</h2><button className="btn-close" disabled={saving} onClick={() => setEditing(null)} aria-label="Close" /></div>
        <form className="p-4" onSubmit={submit}>
          {formError && <div className="alert alert-danger">{formError}</div>}
          {config.fields.map(([name,label,type = 'text']) => {
            const change = (event) => setForm((previous) => ({...previous,[name]:event.target.value}));
            const required = !['description','image','unit_price'].includes(name) && !(name === 'password' && editing.row);
            return <div className="mb-3" key={name}><label className="form-label" htmlFor={name}>{label}</label>
              {type === 'file' ? <><input className="form-control" type="file" id={name} accept="image/jpeg,image/png,image/webp" onChange={(event) => setFile(event.target.files[0] || null)} />
                {editing.row?.image_url && <small className="text-secondary">Leave blank to keep the existing image.</small>}</>
              : type === 'textarea' ? <textarea className="form-control" id={name} value={form[name]} onChange={change} rows="3" />
              : ['categories','products','users','orders','statuses'].includes(type) ? <select className="form-select" id={name} required={required} value={form[name]} onChange={change}>
                <option value="">Select {label.toLowerCase()}</option>
                {type === 'statuses' ? ['pending','paid','shipped','cancelled'].map((status) => <option key={status} value={status}>{status}</option>)
                  : (options[type] || []).map((row) => <option key={row.id} value={row.id}>{row.name || `#${row.id} - ${row.customer?.name || ''}`}</option>)}
              </select>
              : <input className="form-control" id={name} type={type} value={form[name]} required={required} onChange={change}
                min={name === 'quantity' ? 1 : type === 'number' ? 0 : undefined} step={type === 'number' ? (name === 'quantity' ? '1' : '0.01') : undefined} minLength={name === 'password' ? 8 : undefined} />}
            </div>;
          })}
          <div className="d-flex justify-content-end gap-2"><button type="button" className="btn btn-light" disabled={saving} onClick={() => setEditing(null)}>Cancel</button><button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Please waitâ€¦' : 'Save'}</button></div>
        </form>
      </section>
    </div>}
  </>;
}
