'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function PermissionGuard({
  children,
  permission
}) {

  const router = useRouter();

  useEffect(() => {

    const user = JSON.parse(
      localStorage.getItem('user')
    );

    // ADMIN BYPASS
    if (user?.Role?.name === 'Admin') {
      return;
    }

    const allowed =
      user?.Preference?.[permission];

    if (!allowed) {
      router.push('/dashboard');
    }

  }, []);

  return children;
}