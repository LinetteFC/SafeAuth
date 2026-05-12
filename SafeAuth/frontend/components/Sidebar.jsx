'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Sidebar() {

  const pathname = usePathname();

  const user = JSON.parse(
    localStorage.getItem('user')
  );

  const p = user?.Preference || {};

  const isAdmin = user?.Role?.name === 'Admin';

  const links = [

    {
      section: 'GENERAL',
      items: [
        {
          title: 'Dashboard',
          href: '/dashboard',
          show: true
        }
      ]
    },

    {
      section: 'ADMINISTRACIÓN',
      items: [

        {
          title: 'Usuarios',
          href: '/admin',
          show: isAdmin || p.users_access
        },

        {
          title: 'Sesiones',
          href: '/admin/sessions',
          show: isAdmin || p.sessions_access
        },

        {
          title: 'Logs',
          href: '/admin/logs',
          show: isAdmin || p.logs_access
        },

        {
          title: 'Usuarios Online',
          href: '/admin/online',
          show: isAdmin || p.online_access
        },

        {
          title: 'Preferencias',
          href: '/admin/preferences',
          show: isAdmin || p.preferences_access
        }

      ]
    }

  ];

  return (

    <aside className="w-72 bg-gray-900 border-r border-gray-800 text-white flex flex-col">

      {/* LOGO */}
      <div className="h-16 flex items-center px-6 border-b border-gray-800">

        <h1 className="text-2xl font-bold">
          SafeAuth
        </h1>

      </div>

      {/* LINKS */}
      <div className="flex-1 overflow-y-auto p-4">

        {links.map(section => (

          <div
            key={section.section}
            className="mb-8"
          >

            <h2 className="text-xs uppercase text-gray-400 mb-3 px-3">
              {section.section}
            </h2>

            <div className="flex flex-col gap-1">

              {section.items.map(link => {

                if (!link.show) return null;

                const active =
                  pathname === link.href;

                return (

                  <Link
                    key={link.href}
                    href={link.href}
                    className={`
                      px-4 py-3 rounded-xl transition-all duration-200
                      flex items-center gap-3
                      ${active
                        ? 'bg-blue-600 text-white'
                        : 'hover:bg-gray-800 text-gray-300'
                      }
                    `}
                  >
                    {link.title}
                  </Link>

                );

              })}

            </div>

          </div>

        ))}

      </div>

    </aside>
  );
}