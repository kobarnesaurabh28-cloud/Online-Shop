import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, getUser, money } from '../api';
import useLoad from '../useLoad';

export default function Products() {
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');
  const { data, error } = useLoad(`/products?search=${encodeURIComponent(search)}`);
  const navigate = useNavigate();

  async function add(id) {
    if (!getUser()) return navigate('/login');
    try {
      await api('/cart', 'POST', { productId: id, quantity: 1 });
      setMessage('Added to cart');
    } catch (e) { setMessage(e.message); }
  }

  return (
    <>
      <h1>Products</h1>
      <input placeholder="Search by name or category" value={search} onChange={(e) => setSearch(e.target.value)} />
      <p role="status">{error || message}</p>
      {data?.length === 0 && <p>No products found.</p>}
      <div className="grid">
        {data?.map((p) => (
          <article key={p.id}>
            {p.image_url ? <img src={p.image_url} alt={p.name} /> : <div className="tile">{p.name[0]}</div>}
            <small>{p.category}</small>
            <h3>{p.name}</h3>
            <p>{p.description}</p>
            <strong>{money(p.price)}</strong>
            <button disabled={!p.stock_qty} onClick={() => add(p.id)}>{p.stock_qty ? 'Add to cart' : 'Out of stock'}</button>
          </article>
        ))}
      </div>
    </>
  );
}
