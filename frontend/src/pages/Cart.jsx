import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, money } from '../api';
import useLoad from '../useLoad';

export default function Cart() {
  const { data, error, reload } = useLoad('/cart');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  async function change(path, method, body) {
    try { await api(path, method, body); setMessage(''); reload(); }
    catch (e) { setMessage(e.message); }
  }

  async function checkout(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const { orderId } = await api('/orders', 'POST', Object.fromEntries(new FormData(e.target)));
      navigate(`/orders/${orderId}`);
    } catch (err) { setMessage(err.message); setBusy(false); }
  }

  if (!data) return <p>{error || 'Loading...'}</p>;
  if (!data.length) return <p>Your cart is empty.</p>;
  const total = data.reduce((s, i) => s + i.price * i.quantity, 0);

  return (
    <>
      <h1>Your cart</h1>
      <table>
        <tbody>
          {data.map((i) => (
            <tr key={i.product_id}>
              <td>{i.name}</td>
              <td>{money(i.price)}</td>
              <td>
                <button disabled={i.quantity === 1} onClick={() => change(`/cart/${i.product_id}`, 'PUT', { quantity: i.quantity - 1 })}>−</button>
                {' '}{i.quantity}{' '}
                <button onClick={() => change(`/cart/${i.product_id}`, 'PUT', { quantity: i.quantity + 1 })}>+</button>
              </td>
              <td><button onClick={() => change(`/cart/${i.product_id}`, 'DELETE')}>Remove</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <form className="box" onSubmit={checkout}>
        <h2>Total: {money(total)}</h2>
        <textarea name="address" placeholder="Delivery address" minLength={10} maxLength={500} required />
        <select name="method">
          <option value="COD">Cash on Delivery</option>
          <option value="UPI">UPI (demo)</option>
          <option value="CARD">Card (demo)</option>
        </select>
        <small>Demo payment: no money is charged and no card or UPI details are collected.</small>
        <p role="alert">{message}</p>
        <button disabled={busy}>Place order</button>
      </form>
    </>
  );
}
