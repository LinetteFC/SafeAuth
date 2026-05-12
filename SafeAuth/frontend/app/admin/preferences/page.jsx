'use client';

import { useEffect, useState } from 'react';
import PermissionGuard from '@/components/PermissionGuard';

export default function PreferencesPage() {

    const [users, setUsers] = useState([]);

    const [selectedUser, setSelectedUser] = useState(null);

    const [preferences, setPreferences] = useState({
        dashboard_access: false,
        sessions_access: false,
        logs_access: false,
        users_access: false,
        can_read: false,
        can_create: false,
        can_edit: false,
        can_delete: false
    });

    useEffect(() => {

        const token = localStorage.getItem('token');

        fetch('http://localhost:3001/auth', {
            headers: {
                Authorization: token
            }
        })
        .then(res => res.json())
        .then(data => setUsers(data));

    }, []);

    const loadPreferences = async (userId) => {

        setSelectedUser(userId);

        const token = localStorage.getItem('token');

        const res = await fetch(
            `http://localhost:3001/auth/preferences/${userId}`,
            {
                headers: {
                    Authorization: token
                }
            }
        );

        const data = await res.json();

        setPreferences({
            dashboard_access: data.dashboard_access || false,
            sessions_access: data.sessions_access || false,
            logs_access: data.logs_access || false,
            users_access: data.users_access || false,
            can_read: data.can_read || false,
            can_create: data.can_create || false,
            can_edit: data.can_edit || false,
            can_delete: data.can_delete || false
        });
    };

    const updateCheckbox = (field, value) => {

        setPreferences(prev => ({
            ...prev,
            [field]: value
        }));

    };

    const save = async () => {

        const token = localStorage.getItem('token');

        await fetch(
            `http://localhost:3001/auth/preferences/${selectedUser}`,
            {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: token
                },
                body: JSON.stringify(preferences)
            }
        );

        alert('Permisos actualizados');
    };

    return (
        <PermissionGuard permission="users_access">

            <div className="p-6 text-white">

                <h1 className="text-2xl mb-6">
                    Permisos por usuario
                </h1>

                <select
                    className="bg-gray-800 p-2 rounded mb-6"
                    onChange={(e) =>
                        loadPreferences(e.target.value)
                    }
                >

                    <option>
                        Selecciona usuario
                    </option>

                    {users.map(u => (
                        <option
                            key={u.id}
                            value={u.id}
                        >
                            {u.username}
                        </option>
                    ))}

                </select>

                <div className="bg-gray-800 p-4 rounded space-y-4">

                    {Object.keys(preferences).map(field => (

                        <label
                            key={field}
                            className="flex items-center gap-3"
                        >

                            <input
                                type="checkbox"
                                checked={preferences[field]}
                                onChange={(e) =>
                                    updateCheckbox(
                                        field,
                                        e.target.checked
                                    )
                                }
                            />

                            <span>{field}</span>

                        </label>

                    ))}

                </div>

                {selectedUser && (
                    <button
                        onClick={save}
                        className="bg-blue-600 px-4 py-2 rounded mt-6"
                    >
                        Guardar permisos
                    </button>
                )}

            </div>

        </PermissionGuard>
    );
}