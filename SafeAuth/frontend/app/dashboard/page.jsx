'use client';

import { useEffect, useState } from 'react';

export default function Dashboard() {
    const [user, setUser] = useState(null);
    const [twoFactor, setTwoFactor] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('token');

        if (!token) {
            window.location.href = '/login';
            return;
        }

        fetch('http://localhost:3001/auth/me', {
            headers: {
                Authorization: token
            }
        })
            .then(res => {
                if (res.status !== 200) {
                    localStorage.removeItem('token');
                    window.location.href = '/login';
                }
                return res.json();
            })
            .then(data => {
                setUser(data);
                setTwoFactor(
                    data.Configuration?.two_factor || false
                );
            });
    }, []);

    if (!user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
                Cargando...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-900 text-white p-6">

            <div className="bg-gray-800 p-6 rounded-xl shadow-lg">
                <h1 className="text-2xl mb-4">Dashboard</h1>

                <p><strong>Usuario:</strong> {user.username}</p>
                <p><strong>Email:</strong> {user.email}</p>

                <div className="mt-4">

                    <label className="flex items-center gap-2">

                        <input
                            type="checkbox"
                            checked={twoFactor}
                            onChange={async (e) => {

                                const value = e.target.checked;

                                setTwoFactor(value);

                                const token =
                                    localStorage.getItem('token');

                                await fetch(
                                    'http://localhost:3001/auth/config',
                                    {
                                        method: 'PUT',

                                        headers: {
                                            'Content-Type': 'application/json',
                                            Authorization: token
                                        },

                                        body: JSON.stringify({
                                            two_factor: value
                                        })
                                    }
                                );

                            }}
                        />

                        Activar autenticación 2FA
                    </label>

                </div>

                <button
                    onClick={() => {
                        localStorage.removeItem('token');
                        window.location.href = '/login';
                    }}
                    className="mt-4 bg-red-600 px-4 py-2 rounded"
                >
                    Logout
                </button>
                <button
                    onClick={async () => {
                        const token = localStorage.getItem('token');

                        await fetch('http://localhost:3001/auth/logout', {
                            method: 'POST',
                            headers: { Authorization: token }
                        });

                        localStorage.removeItem('token');
                        window.location.href = '/login';
                    }}
                    className="bg-red-600 px-3 py-2 rounded"
                >
                    Cerrar sesión
                </button>
            </div>

        </div>
    );
}