'use client';

import { useState } from 'react';

export default function DebugAdminPage() {
  const [debugInfo, setDebugInfo] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const checkAdmin = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/debug/admin');
      const data = await response.json();
      setDebugInfo(data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const recreateAdmin = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/init-admin', { method: 'POST' });
      const data = await response.json();
      alert(data.message || 'Admin recreado');
      checkAdmin(); // Refresh the data
    } catch (error) {
      console.error('Error:', error);
      alert('Error al recrear admin');
    } finally {
      setLoading(false);
    }
  };

  const testLogin = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/auth/admin-login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: 'sistemacontablemf@gmail.com',
          password: 'Mf21012025'
        }),
      });
      const data = await response.json();
      if (response.ok) {
        alert('Login exitoso!');
      } else {
        alert(`Error: ${data.error}`);
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Debug Admin Panel</h1>
        
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Acciones</h2>
          <div className="flex gap-4">
            <button
              onClick={checkAdmin}
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Cargando...' : 'Verificar Admin'}
            </button>
            <button
              onClick={recreateAdmin}
              disabled={loading}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
            >
              {loading ? 'Cargando...' : 'Recrear Admin'}
            </button>
            <button
              onClick={testLogin}
              disabled={loading}
              className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 disabled:opacity-50"
            >
              {loading ? 'Cargando...' : 'Probar Login'}
            </button>
          </div>
        </div>

        {debugInfo && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Información de Debug</h2>
            <pre className="bg-gray-100 p-4 rounded text-sm overflow-auto">
              {JSON.stringify(debugInfo, null, 2)}
            </pre>
          </div>
        )}

        <div className="bg-white rounded-lg shadow p-6 mt-6">
          <h2 className="text-xl font-semibold mb-4">Credenciales Esperadas</h2>
          <div className="space-y-2">
            <p><strong>Email:</strong> sistemacontablemf@gmail.com</p>
            <p><strong>Password:</strong> Mf21012025</p>
          </div>
        </div>
      </div>
    </div>
  );
}
