import { useState } from 'react';
import { api, saveSession } from '../api';

export default function Login() {
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.target));
    try {
      saveSession(await api(`/auth/${isNew ? 'register' : 'login'}`, 'POST', form));
      location.href = '/';
    } catch (err) { setError(err.message); }
  }

  return (
    <form className="box" onSubmit={submit}>
      <h1>{isNew ? 'Create account' : 'Log in'}</h1>
      {isNew && <input name="name" placeholder="Name" required />}
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Password" minLength={isNew ? 8 : undefined} required />
      <p role="alert">{error}</p>
      <button>{isNew ? 'Register' : 'Log in'}</button>
      <button type="button" className="link" onClick={() => setIsNew(!isNew)}>
        {isNew ? 'I already have an account' : 'New here? Register'}
      </button>
    </form>
  );
}
