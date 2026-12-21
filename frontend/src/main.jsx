import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import { getUser } from './api';
import Products from './pages/Products';
import Login from './pages/Login';
import Cart from './pages/Cart';
import Orders from './pages/Orders';
import OrderDetail from './pages/OrderDetail';
import AdminProducts from './pages/AdminProducts';
import AdminOrders from './pages/AdminOrders';
import './styles.css';

function Guard({ admin, children }) {
  const user = getUser();
  if (!user) return <Navigate to="/login" />;
  if (admin && user.role !== 'admin') return <Navigate to="/" />;
  return children;
}

function Nav() {
  const user = getUser();
  const logout = () => { localStorage.clear(); location.href = '/'; };
  return (
    <nav>
      <Link to="/" className="brand">ShopEase</Link>
      <Link to="/cart">Cart</Link>
      {user && <Link to="/orders">My orders</Link>}
      {user?.role === 'admin' && <><Link to="/admin/products">Manage products</Link><Link to="/admin/orders">Manage orders</Link></>}
      {user ? <button onClick={logout}>Log out</button> : <Link to="/login">Log in</Link>}
    </nav>
  );
}

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Nav />
    <main>
      <Routes>
        <Route path="/" element={<Products />} />
        <Route path="/login" element={<Login />} />
        <Route path="/cart" element={<Guard><Cart /></Guard>} />
        <Route path="/orders" element={<Guard><Orders /></Guard>} />
        <Route path="/orders/:id" element={<Guard><OrderDetail /></Guard>} />
        <Route path="/admin/products" element={<Guard admin><AdminProducts /></Guard>} />
        <Route path="/admin/orders" element={<Guard admin><AdminOrders /></Guard>} />
      </Routes>
    </main>
  </BrowserRouter>
);
