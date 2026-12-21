import { Link } from 'react-router-dom';
import { money } from '../api';
import useLoad from '../useLoad';

export default function Orders() {
  const { data, error } = useLoad('/orders');
  if (!data) return <p>{error || 'Loading...'}</p>;
  return (
    <>
      <h1>My orders</h1>
      {!data.length && <p>No orders yet.</p>}
      <table>
        <tbody>
          {data.map((o) => (
            <tr key={o.id}>
              <td><Link to={`/orders/${o.id}`}>Order #{o.id}</Link></td>
              <td>{new Date(o.created_at).toLocaleDateString('en-IN')}</td>
              <td>{money(o.total)}</td>
              <td>{o.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
