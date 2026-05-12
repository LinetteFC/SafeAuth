'use client';

export default function Navbar() {

  const logout = async () => {

    const token =
      localStorage.getItem('token');

    await fetch(
      'http://localhost:3001/auth/logout',
      {
        method: 'POST',
        headers: {
          Authorization: token
        }
      }
    );

    localStorage.removeItem('token');
    localStorage.removeItem('user');

    window.location.href = '/login';
  };

  return (

    <div className="h-16 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-6">

      <h1 className="text-white font-bold text-xl">
        SafeAuth
      </h1>

      <button
        onClick={logout}
        className="bg-red-600 px-4 py-2 rounded text-white"
      >
        Cerrar sesión
      </button>

    </div>

  );
}