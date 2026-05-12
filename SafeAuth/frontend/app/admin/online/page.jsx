'use client';

import { useEffect, useState } from 'react';
import PermissionGuard from '@/components/PermissionGuard';

export default function OnlineUsers() {
  const [users, setUsers] = useState([]);
  const [token, setToken] = useState(null);

  useEffect(() => {
    const t = localStorage.getItem('token');
    setToken(t);

    if (t) fetchOnline(t);
  }, []);

  const fetchOnline = async (token) => {
    const res = await fetch('http://localhost:3001/auth/online', {
      headers: { Authorization: token }
    });

    const data = await res.json();
    setUsers(Array.isArray(data) ? data : []);
  };

  return (
    <PermissionGuard permission="online_access">
      <div className="min-h-screen bg-gray-900 text-white p-6">

        <h1 className="text-2xl mb-6">Usuarios Online</h1>

        <div className="bg-gray-800 rounded-xl p-4 shadow">

          {users.length === 0 ? (
            <p>No hay usuarios activos</p>
          ) : (
            <ul className="space-y-3">
              {users.map(u => (
                <li key={u.id} className="flex justify-between bg-gray-700 p-3 rounded">

                  <div>
                    <p className="font-bold">{u.username}</p>
                    <p className="text-sm text-gray-400">{u.email}</p>
                  </div>

                  <span className="text-green-400 font-bold">
                    Online
                  </span>

                </li>
              ))}
            </ul>
          )}

        </div>

      </div>
    </PermissionGuard>
  );
}