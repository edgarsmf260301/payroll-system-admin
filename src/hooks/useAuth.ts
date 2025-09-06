'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export function useAuthRedirect() {
  const router = useRouter();

  useEffect(() => {
    // Prevent back button navigation after logout
    const preventBack = () => {
      window.history.forward();
    };

    const handlePopState = () => {
      window.history.forward();
    };

    // Push a dummy state to prevent back navigation
    window.history.pushState(null, '', window.location.href);
    window.addEventListener('popstate', handlePopState);

    // Clear browser cache and history
    if (window.performance && window.performance.navigation.type === 1) {
      // Page was refreshed
      window.location.replace(window.location.href);
    }

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const secureLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      
      // Clear all possible cached data
      if ('caches' in window) {
        const cacheNames = await caches.keys();
        await Promise.all(
          cacheNames.map(cacheName => caches.delete(cacheName))
        );
      }

      // Clear session storage and local storage
      sessionStorage.clear();
      localStorage.clear();

      // Replace current history entry and redirect
      window.location.replace('/login');
    } catch (error) {
      console.error('Logout error:', error);
      window.location.replace('/login');
    }
  };

  return { secureLogout };
}
