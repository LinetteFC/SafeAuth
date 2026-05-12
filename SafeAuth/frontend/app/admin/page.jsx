'use client';

import { useEffect, useState } from 'react';
import PermissionGuard from '@/components/PermissionGuard';

export default function AdminPanel() {
    const [users, setUsers] = useState([]);
    const [roles, setRoles] = useState([]);
    const [token, setToken] = useState(null);

    useEffect(() => {
        const t = localStorage.getItem('token');
        setToken(t);

        if (t) {
            fetchData(t);
        }
    }, []);

    const fetchData = async (token) => {
        if (!token) return;

        const resUsers = await fetch('http://localhost:3001/auth', {
            headers: { Authorization: token }
        });

        const resRoles = await fetch('http://localhost:3001/auth/roles', {
            headers: { Authorization: token }
        });

        const usersData = await resUsers.json();
        const rolesData = await resRoles.json();

        setUsers(Array.isArray(usersData) ? usersData : []);
        setRoles(Array.isArray(rolesData) ? rolesData : []);
    };

    const updateUser = async (user) => {
        await fetch(`http://localhost:3001/auth/${user.id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                Authorization: token
            },
            body: JSON.stringify(user)
        });

        fetchData();
    };

    useEffect(() => {
        fetchData();
    }, []);

    return (
        <PermissionGuard permission="users_access">
            <div className="min-h-screen bg-gray-900 text-white p-6">

                <h1 className="text-2xl mb-6">Panel Admin</h1>

                <button
                    onClick={() => window.location.href = '/admin/logs'}
                    className="bg-purple-600 px-3 py-2 rounded mb-4"
                >
                    Ver Logs
                </button>

                <button
                    onClick={() => window.location.href = '/admin/online'}
                    className="bg-green-600 px-3 py-2 rounded mb-4"
                >
                    Ver Usuarios Online
                </button>

                <div className="bg-gray-800 rounded-xl p-4 shadow overflow-x-auto">

                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-gray-700">
                                <th>ID</th>
                                <th>Usuario</th>
                                <th>Email</th>
                                <th>Rol</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>

                        <tbody>
                            {users.map((u) => (
                                <tr key={u.id} className="border-b border-gray-700">

                                    <td>{u.id}</td>

                                    <td>
                                        <input
                                            defaultValue={u.username}
                                            onChange={(e) => u.username = e.target.value}
                                            className="bg-gray-700 p-1 rounded"
                                        />
                                    </td>

                                    <td>
                                        <input
                                            defaultValue={u.email}
                                            onChange={(e) => u.email = e.target.value}
                                            className="bg-gray-700 p-1 rounded"
                                        />
                                    </td>

                                    <td>
                                        <select
                                            defaultValue={u.role_id}
                                            onChange={(e) => u.role_id = e.target.value}
                                            className="bg-gray-700 p-1 rounded"
                                        >
                                            {roles.map(r => (
                                                <option key={r.id} value={r.id}>
                                                    {r.name}
                                                </option>
                                            ))}
                                        </select>
                                    </td>

                                    <td className="flex gap-2">
                                        <button
                                            onClick={() => updateUser(u)}
                                            className="bg-blue-600 px-2 py-1 rounded"
                                        >
                                            Guardar
                                        </button>

                                        <button
                                            onClick={async () => {
                                                await fetch(`http://localhost:3001/auth/${u.id}`, {
                                                    method: 'DELETE',
                                                    headers: { Authorization: token }
                                                });
                                                fetchData();
                                            }}
                                            className="bg-red-600 px-2 py-1 rounded"
                                        >
                                            Eliminar
                                        </button>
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