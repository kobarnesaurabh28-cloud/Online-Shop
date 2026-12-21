export const getUser = () => JSON.parse(localStorage.getItem('user') || 'null');

export function saveSession({ token, user }) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
}

export async function api(path, method = 'GET', body) {
  const token = localStorage.getItem('token');
  const res = await fetch(`/api${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && token) {
    localStorage.clear();
    location.href = '/login';
  }
  if (!res.ok) throw new Error(data.error || 'Request failed. Is the backend running?');
  return data;
}

export const money = (n) => `₹${Number(n).toLocaleString('en-IN')}`;
