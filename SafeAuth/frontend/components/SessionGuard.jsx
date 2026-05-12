'use client';

import { useEffect, useState } from 'react';

import { usePathname } from 'next/navigation';

import Navbar from './Navbar';
import Sidebar from './Sidebar';

export default function SessionGuard({
  children
}) {

  const pathname = usePathname();

  const [loading, setLoading] =
    useState(true);

  const publicRoutes = [
    '/login',
    '/register'
  ];

  const isPublic =
    publicRoutes.includes(pathname);

  useEffect(() => {

    const verifySession = async () => {

      if (isPublic) {
        setLoading(false);
        return;
      }

      const token =
        localStorage.getItem('token');

      if (!token) {
        window.location.href = '/login';
        return;
      }

      try {

        const res = await fetch(
          'http://localhost:3001/auth/me',
          {
            headers: {
              Authorization: token
            }
          }
        );

        if (!res.ok) {

          localStorage.removeItem('token');
          localStorage.removeItem('user');

          window.location.href = '/login';

          return;
        }

        const user = await res.json();

        localStorage.setItem(
          'user',
          JSON.stringify(user)
        );

        setLoading(false);

      } catch (err) {

        console.error(err);

        localStorage.removeItem('token');
        localStorage.removeItem('user');

        window.location.href = '/login';
      }
    };

    verifySession();

    const interval = setInterval(() => {
      verifySession();
    }, 10000);

    return () => clearInterval(interval);

  }, [pathname]);

  if (loading) {

    return (

      <div className="flex items-center justify-center h-screen bg-gray-950">

        <div className="text-center text-white">

          <div className="animate-spin rounded-full h-14 w-14 border-b-2 border-white mx-auto mb-4"></div>

          <p className="text-lg">
            Ingresando a SafeAuth...
          </p>

        </div>

      </div>

    );
  }

  if (isPublic) {
    return children;
  }

  return (

    <div className="flex h-screen overflow-hidden bg-gray-950">

      <Sidebar />

      <div className="flex-1 flex flex-col">

        <Navbar />

        <main className="flex-1 overflow-y-auto p-6 text-white">
          {children}
        </main>

      </div>

    </div>
  );
}