import { useParams } from 'react-router-dom';
import { money } from '../api';
import useLoad from '../useLoad';

const STEPS = ['PLACED', 'CONFIRMED', 'SHIPPED', 'DELIVERED'];

export default function OrderDetail() {
  const { id } = useParams();
  const { data, error } = useLoad(`/orders/${id}`);
  if (!data) return <p>{error || 'Loading...'}</p>;
  return (
    <>
      <h1>Order #{data.id}</h1>
      {data.status === 'CANCELLED' ? <p>This order was cancelled.</p> : (
        <ol className="track">
          {STEPS.map((s, i) => <li key={s} className={i <= STEPS.indexOf(data.status) ? 'done' : ''}>{s}</li>)}
        </ol>
      )}
      <ul>{data.items.map((i, n) => <li key={n}>{i.name} × {i.quantity} at {money(i.unit_price)}</li>)}</ul>
      <p>Total: <strong>{money(data.total)}</strong></p>
      <p>Payment: {data.method} ({data.payment_status})</p>
      <p>Deliver to: {data.address}</p>
    </>
  );
}
