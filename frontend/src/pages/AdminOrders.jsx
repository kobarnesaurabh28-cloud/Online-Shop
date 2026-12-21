import { useState } from 'react';
import { api, money } from '../api';
import useLoad from '../useLoad';

const NEXT = { PLACED: ['CONFIRMED', 'CANCELLED'], CONFIRMED: ['SHIPPED', 'CANCELLED'], SHIPPED: ['DELIVERED'] };

export default function AdminOrders() {
  const { data, error, reload } = useLoad('/admin/orders');
  const [message, setMessage] = useState('');

  async function update(id, status) {
    try { await api(`/admin/orders/${id}/status`, 'PUT', { status }); setMessage(''); reload(); }
    catch (e) { setMessage(e.message); }
  }

  if (!data) return <p>{error || 'Loading...'}</p>;
  return (
    <>
      <h1>Manage orders</h1>
      <p role="alert">{message}</p>
      <table>
        <tbody>
          {data.map((o) => (
            <tr key={o.id}>
              <td>#{o.id}</td><td>{o.customer}</td><td>{money(o.total)}</td>
              <td>{o.method} ({o.payment_status})</td><td>{o.status}</td>
              <td>{NEXT[o.status]?.map((s) => <button key={s} onClick={() => update(o.id, s)}>{s}</button>)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
