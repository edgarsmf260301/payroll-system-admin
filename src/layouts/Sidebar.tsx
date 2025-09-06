'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FiLogOut } from 'react-icons/fi';
import { SettingsModal } from '@/features/settings/components/SettingsModal';

const navItems = [
  { href: '/inicio', label: 'Inicio' },
  { href: '/companies', label: 'Empresas' },
  { href: '/employees', label: 'Empleados' },
  { href: '/deductions', label: 'Deducciones' },
  {
    label: 'Gestionar',
    children: [
      { href: '/payroll', label: 'Nómina' },
      { href: '/vacations', label: 'Vacaciones' },
      { href: '/settlements', label: 'Liquidaciones' },
    ],
  },
  { href: '/settings', label: 'Configuración' },
];

export const Sidebar: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [showHamburger, setShowHamburger] = useState(false);
  const [manageOpen, setManageOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const router = useRouter();

  const handleLogout = async () => {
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

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setShowHamburger(true);
      } else {
        setShowHamburger(false);
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <>
      {/* Botón hamburguesa mejorado para móvil */}
      {showHamburger && !open && (
        <button
          className="md:hidden fixed top-4 left-4 z-50 p-3 rounded-lg bg-slate-800/90 backdrop-blur-sm text-white focus:outline-none shadow-lg border border-slate-700 transition-all duration-200 active:scale-95 touch-manipulation"
          aria-label="Abrir menú"
          onClick={() => setOpen(true)}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      )}

      {/* Sidebar responsive mejorado para móvil y tablet */}
      <aside
        className={`
          fixed md:static top-0 left-0 h-full md:h-screen w-72 sm:w-80 md:w-64 bg-slate-900/95 backdrop-blur-sm text-white flex flex-col z-40
          transform transition-transform duration-300 ease-out
          ${open ? 'translate-x-0' : '-translate-x-full'}
          md:translate-x-0 md:flex md:w-64 md:shadow-none shadow-2xl border-r border-slate-700
        `}
        style={{ minHeight: '100vh' }}
      >
        <div className="p-4 sm:p-6 text-xl sm:text-2xl font-bold border-b border-gray-700 flex items-center justify-between">
          <span>Sistema Nomina</span>
          {/* Botón cerrar solo visible en móvil cuando el menú está abierto */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-gray-700 transition-colors duration-200"
            onClick={() => setOpen(false)}
            aria-label="Cerrar menú"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <nav className="flex-1 flex flex-col p-3 sm:p-4">
          <ul className="space-y-2 sm:space-y-4 flex-1">
            {navItems.filter(item => item.label !== 'Configuración').map((item) => (
              <li key={item.label}>
                {item.children ? (
                  <div>
                    <button
                      className="w-full text-left py-3 px-4 rounded-lg hover:bg-gray-700/50 active:bg-gray-700 transition-all duration-200 flex items-center justify-between touch-manipulation"
                      onClick={() => setManageOpen((v) => !v)}
                      aria-expanded={manageOpen}
                      aria-controls="submenu-gestionar"
                    >
                      <span>{item.label}</span>
                      <svg className={`w-4 h-4 ml-2 transition-transform duration-300 ${manageOpen ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                    <div
                      id="submenu-gestionar"
                      className={`overflow-hidden transition-all duration-300 ${manageOpen ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'}`}
                      style={{ willChange: 'max-height, opacity' }}
                    >
                      <ul className="ml-4 mt-2 space-y-2">
                        {item.children.map((sub) => (
                          <li key={sub.href}>
                            <Link
                              href={sub.href}
                              className="block py-3 px-4 rounded-lg hover:bg-gray-700/50 active:bg-gray-700 transition-all duration-200 touch-manipulation"
                              onClick={() => {
                                setOpen(false);
                                setManageOpen(false);
                              }}
                            >
                              {sub.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ) : (
                  <Link
                    href={item.href}
                    className="block py-3 px-4 rounded-lg hover:bg-gray-700/50 active:bg-gray-700 transition-all duration-200 touch-manipulation"
                    onClick={() => setOpen(false)}
                  >
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
          <div className="pt-4 border-t border-gray-700 space-y-2">
            <button
              className="flex items-center gap-2 py-3 px-4 rounded-lg hover:bg-red-700/50 active:bg-red-700 transition-all duration-200 w-full text-left touch-manipulation text-red-300 hover:text-red-200"
              onClick={handleLogout}
            >
              <FiLogOut />
              Cerrar Sesión
            </button>
            <button
              className="block py-3 px-4 rounded-lg hover:bg-gray-700/50 active:bg-gray-700 transition-all duration-200 w-full text-left touch-manipulation"
              onClick={() => setSettingsOpen(true)}
            >
              Configuración
            </button>
          </div>
        </nav>
      </aside>
      {settingsOpen && <SettingsModal onCloseAction={() => setSettingsOpen(false)} />}
      {/* Overlay mejorado para cerrar el menú en móvil/tablet */}
      {open && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 md:hidden transition-opacity duration-300"
          onClick={() => setOpen(false)}
        />
      )}
    </>
  );
};
