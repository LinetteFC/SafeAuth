'use client';

import { useState, useEffect } from 'react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [twoFA, setTwoFA] = useState(false);
  const [code, setCode] = useState('');
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');

    if (!token) return;

    fetch('http://localhost:3001/auth/me', {
      headers: { Authorization: token }
    })
      .then(res => {
        if (res.ok) {
          window.location.href = '/dashboard';
        }
      });

  }, []); 

  const handleLogin = async (e) => {
    e.preventDefault();

    const res = await fetch('http://localhost:3001/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (data.token) {
      localStorage.setItem('token', data.token);
      window.location.href = '/dashboard';
    } else if (data.message === '2FA required') {
      setTwoFA(true);
      setUserId(data.user_id);
    } else {
      alert(data.error || 'Error');
    }
  };

  const handleVerify2FA = async (e) => {
    e.preventDefault();

    const res = await fetch('http://localhost:3001/auth/verify-2fa', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId, code })
    });

    const data = await res.json();

    if (data.token) {
      localStorage.setItem('token', data.token);
      window.location.href = '/dashboard';
    } else {
      alert(data.error || 'Código incorrecto');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900">

      {!twoFA && (
        <form onSubmit={handleLogin} className="bg-gray-800 p-8 rounded-xl shadow-lg w-96">
          <h2 className="text-white text-2xl mb-4">SafeAuth</h2>

          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full mb-3 p-2 rounded bg-gray-700 text-white"
            placeholder="Email"
          />

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full mb-3 p-2 rounded bg-gray-700 text-white"
            placeholder="Password"
          />

          <button className="w-full bg-blue-600 hover:bg-blue-700 p-2 rounded text-white">
            Login
          </button>
        </form>
      )}

      {twoFA && (
        <form onSubmit={handleVerify2FA} className="bg-gray-800 p-8 rounded-xl shadow-lg w-96">
          <h2 className="text-white text-xl mb-4">Verificación 2FA</h2>

          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full mb-3 p-2 rounded bg-gray-700 text-white"
            placeholder="Código"
          />

          <button className="w-full bg-green-600 hover:bg-green-700 p-2 rounded text-white">
            Verificar
          </button>
        </form>
      )}

    </div>
  );
}