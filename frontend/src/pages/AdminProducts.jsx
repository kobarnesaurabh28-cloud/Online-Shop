import { useState } from 'react';
import { api, money } from '../api';
import useLoad from '../useLoad';

const FIELDS = ['name', 'category', 'price', 'stock_qty', 'description', 'image_url'];

export default function AdminProducts() {
  const { data, error, reload } = useLoad('/products');
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState('');
  const [formKey, setFormKey] = useState(0);

  const reset = () => { setEditing(null); setFormKey((k) => k + 1); };

  async function save(e) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target));
    try {
      await api(editing ? `/admin/products/${editing.id}` : '/admin/products', editing ? 'PUT' : 'POST', body);
      setMessage('Saved'); reset(); reload();
    } catch (err) { setMessage(err.message); }
  }

  async function remove(p) {
    if (!confirm(`Remove ${p.name}?`)) return;
    try { await api(`/admin/products/${p.id}`, 'DELETE'); reload(); }
    catch (err) { setMessage(err.message); }
  }

  return (
    <>
      <h1>Manage products</h1>
      <form className="box" key={editing?.id ?? `new-${formKey}`} onSubmit={save}>
        {FIELDS.map((f) => (
          <input key={f} name={f} placeholder={f.replace('_', ' ')} defaultValue={editing?.[f] ?? ''}
            type={f === 'price' || f === 'stock_qty' ? 'number' : 'text'} step={f === 'price' ? '0.01' : undefined}
            required={!['description', 'image_url'].includes(f)} />
        ))}
        <p role="status">{error || message}</p>
        <button>{editing ? 'Update product' : 'Add product'}</button>
        {editing && <button type="button" className="link" onClick={reset}>Cancel</button>}
      </form>
      <table>
        <tbody>
          {data?.map((p) => (
            <tr key={p.id}>
              <td>{p.name}</td><td>{money(p.price)}</td><td>Stock: {p.stock_qty}</td>
              <td><button onClick={() => setEditing(p)}>Edit</button> <button onClick={() => remove(p)}>Remove</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
