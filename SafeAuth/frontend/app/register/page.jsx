'use client';

import { useState } from 'react';

export default function Register() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleRegister = async (e) => {
    e.preventDefault();

    const res = await fetch('http://localhost:3001/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password })
    });

    const data = await res.json();

    if (res.ok) {
      alert('Usuario creado correctamente');
      window.location.href = '/login';
    } else {
      alert(data.error || 'Error al registrar');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900">
      <form
        onSubmit={handleRegister}
        className="bg-gray-800 p-8 rounded-xl shadow-lg w-96"
      >
        <h2 className="text-white text-2xl mb-4">Crear cuenta</h2>

        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="w-full mb-3 p-2 rounded bg-gray-700 text-white"
          placeholder="Username"
        />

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

        <button className="w-full bg-green-600 hover:bg-green-700 p-2 rounded text-white">
          Registrarse
        </button>

        <p className="text-gray-400 mt-4 text-sm text-center">
          ¿Ya tienes cuenta? <a href="/login" className="text-blue-400">Login</a>
        </p>
      </form>
    </div>
  );
}