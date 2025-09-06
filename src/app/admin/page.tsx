'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FiUsers, FiPlus, FiRefreshCw, FiLogOut, FiLock, FiUnlock, FiMail, FiCalendar } from 'react-icons/fi';

interface User {
  _id: string;
  email: string;
  loginAttempts: number;
  isLocked: boolean;
  createdAt: string;
}

export default function AdminPanel() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newUser, setNewUser] = useState({
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const router = useRouter();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/admin/users');
      if (response.ok) {
        const data = await response.json();
        setUsers(data.users);
      } else if (response.status === 401) {
        router.push('/admin-login');
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const response = await fetch('/api/admin/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newUser),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess('Usuario creado exitosamente');
        setNewUser({ email: '', password: '', confirmPassword: '' });
        setShowCreateForm(false);
        fetchUsers();
      } else {
        setError(data.error);
      }
    } catch (error) {
      setError('Error de conexión. Intente nuevamente.');
    }
  };

  const handleResetAttempts = async (userId: string) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action: 'reset-attempts' }),
      });

      if (response.ok) {
        setSuccess('Intentos de login restablecidos');
        fetchUsers();
      } else {
        setError('Error al restablecer intentos');
      }
    } catch (error) {
      setError('Error de conexión. Intente nuevamente.');
    }
  };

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
      window.location.replace('/admin-login');
    } catch (error) {
      console.error('Logout error:', error);
      window.location.replace('/admin-login');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Cargando...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl shadow-2xl border border-white/20 p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Panel de Administrador</h1>
              <p className="text-slate-300">Gestión de usuarios del sistema</p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
            >
              <FiLogOut />
              Cerrar Sesión
            </button>
          </div>
        </div>

        {/* Actions */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl shadow-2xl border border-white/20 p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-white flex items-center gap-2">
              <FiUsers />
              Usuarios ({users.length})
            </h2>
            <div className="flex gap-3">
              <button
                onClick={fetchUsers}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                <FiRefreshCw />
                Actualizar
              </button>
              <button
                onClick={() => setShowCreateForm(!showCreateForm)}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
              >
                <FiPlus />
                Nuevo Usuario
              </button>
            </div>
          </div>

          {/* Messages */}
          {error && (
            <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 bg-green-500/20 border border-green-500/50 rounded-lg text-green-200 text-sm">
              {success}
            </div>
          )}

          {/* Create User Form */}
          {showCreateForm && (
            <div className="mb-6 p-4 bg-white/5 rounded-lg border border-white/10">
              <h3 className="text-lg font-semibold text-white mb-4">Crear Nuevo Usuario</h3>
              <form onSubmit={handleCreateUser} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-200 mb-2">
                      Correo Electrónico
                    </label>
                    <input
                      type="email"
                      value={newUser.email}
                      onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                      className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="usuario@correo.com"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-200 mb-2">
                      Contraseña
                    </label>
                    <input
                      type="password"
                      value={newUser.password}
                      onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                      className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="••••••••"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-200 mb-2">
                      Confirmar Contraseña
                    </label>
                    <input
                      type="password"
                      value={newUser.confirmPassword}
                      onChange={(e) => setNewUser({ ...newUser, confirmPassword: e.target.value })}
                      className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="••••••••"
                      required
                    />
                  </div>
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                  >
                    Crear Usuario
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreateForm(false)}
                    className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Users Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/20">
                  <th className="pb-3 text-slate-200 font-medium">Usuario</th>
                  <th className="pb-3 text-slate-200 font-medium">Estado</th>
                  <th className="pb-3 text-slate-200 font-medium">Intentos</th>
                  <th className="pb-3 text-slate-200 font-medium">Creado</th>
                  <th className="pb-3 text-slate-200 font-medium">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user._id} className="border-b border-white/10">
                    <td className="py-4">
                      <div className="flex items-center gap-2 text-white">
                        <FiMail className="text-slate-400" />
                        {user.email}
                      </div>
                    </td>
                    <td className="py-4">
                      <div className="flex items-center gap-2">
                        {user.isLocked ? (
                          <>
                            <FiLock className="text-red-400" />
                            <span className="text-red-400 font-medium">Bloqueado</span>
                          </>
                        ) : (
                          <>
                            <FiUnlock className="text-green-400" />
                            <span className="text-green-400 font-medium">Activo</span>
                          </>
                        )}
                      </div>
                    </td>
                    <td className="py-4">
                      <span className={`px-2 py-1 rounded text-sm ${
                        user.loginAttempts >= 2 
                          ? 'bg-red-500/20 text-red-300' 
                          : user.loginAttempts > 0 
                          ? 'bg-yellow-500/20 text-yellow-300'
                          : 'bg-green-500/20 text-green-300'
                      }`}>
                        {user.loginAttempts}/2
                      </span>
                    </td>
                    <td className="py-4">
                      <div className="flex items-center gap-2 text-slate-300">
                        <FiCalendar className="text-slate-400" />
                        {new Date(user.createdAt).toLocaleDateString('es-ES')}
                      </div>
                    </td>
                    <td className="py-4">
                      {user.isLocked && (
                        <button
                          onClick={() => handleResetAttempts(user._id)}
                          className="flex items-center gap-1 px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded transition-colors"
                        >
                          <FiRefreshCw size={14} />
                          Restablecer
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {users.length === 0 && (
              <div className="text-center py-8 text-slate-400">
                No hay usuarios registrados
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
