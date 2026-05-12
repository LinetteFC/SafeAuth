'use client';

import { useEffect, useState } from 'react';
import PermissionGuard from '@/components/PermissionGuard';

export default function LogsPage() {
  const [logs, setLogs] = useState([]);
  const [token, setToken] = useState(null);

  useEffect(() => {
    const t = localStorage.getItem('token');
    setToken(t);

    if (t) fetchLogs(t);
  }, []);

  const fetchLogs = async (token) => {
    const res = await fetch('http://localhost:3001/auth/logs', {
      headers: { Authorization: token }
    });

    const data = await res.json();

    setLogs(Array.isArray(data) ? data : []);
  };

  return (
    <PermissionGuard permission="logs_access">
      <div className="min-h-screen bg-gray-900 text-white p-6">

        <h1 className="text-2xl mb-6">Logs de Seguridad</h1>

        <div className="bg-gray-800 rounded-xl p-4 shadow overflow-x-auto">

          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-gray-700">
                <th>Usuario</th>
                <th>Acción</th>
                <th>IP</th>
                <th>Navegador</th>
                <th>Fecha</th>
              </tr>
            </thead>

            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-b border-gray-700">

                  <td>
                    {log.User?.username || 'Desconocido'}
                  </td>

                  <td className="text-blue-400">
                    {log.action}
                  </td>

                  <td>{log.ip_address}</td>

                  <td className="truncate max-w-xs">
                    {log.user_agent}
                  </td>

                  <td>
                    {new Date(log.created_at).toLocaleString()}
                  </td>

                </tr>
              ))}
            </tbody>

          </table>

        </div>

      </div>
    </PermissionGuard>
  );
}