'use client';
import { useEffect, useState } from 'react';
import PermissionGuard from '@/components/PermissionGuard';

export default function SessionsPanel() {
  const [sessions, setSessions] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('token');

    fetch('http://localhost:3001/auth/sessions', {
      headers: { Authorization: token }
    })
      .then(res => {
        if (res.status === 401) {
          localStorage.removeItem('token');
          window.location.href = '/login';
          return;
        }
        return res.json();
      })
      .then(data => {
        if (Array.isArray(data)) {
          setSessions(data);
        } else {
          setSessions([]);
        }
      });
  }, []);

  const closeSession = async (id) => {

    const token = localStorage.getItem('token');

    const res = await fetch(
      `http://localhost:3001/auth/sessions/${id}`,
      {
        method: 'DELETE',
        headers: {
          Authorization: token
        }
      }
    );

    if (res.ok) {

      setSessions(prev =>
        prev.filter(s => s.id !== id)
      );

    } else {

      const data = await res.json();

      alert(data.error || 'Error');
    }
  };

  return (
    <PermissionGuard permission="sessions_access">
      <div className="p-6 text-white">
        <h1 className="text-2xl mb-4">Sesiones activas</h1>

        <table className="w-full bg-gray-800 rounded">
          <thead>
            <tr className="bg-gray-700">
              <th>ID</th>
              <th>Usuario</th>
              <th>Email</th>
              <th>Expira</th>
              <th>Activa</th>
              <th>Acción</th>
            </tr>
          </thead>

          <tbody>
            {sessions.map(s => (
              <tr key={s.id} className="text-center border-t border-gray-700">
                <td>{s.id}</td>
                <td>{s.User?.username}</td>
                <td>{s.User?.email}</td>
                <td>{new Date(s.expires_at).toLocaleString()}</td>
                <td>{s.is_active ? '🟢' : '🔴'}</td>
                <td>
                  {s.is_active && (
                    <button
                      onClick={() => closeSession(s.id)}
                      className="bg-red-600 px-2 py-1 rounded"
                    >
                      Cerrar
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PermissionGuard>
  );
}