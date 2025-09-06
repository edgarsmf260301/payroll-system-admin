'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FiMail, FiLock, FiEye, FiEyeOff } from 'react-icons/fi';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isDisabled, setIsDisabled] = useState(false);
  const [emailExists, setEmailExists] = useState(true);
  const router = useRouter();

  // Prevent back button navigation
  useEffect(() => {
    const preventBack = () => {
      window.history.forward();
    };

    const handlePopState = () => {
      window.history.forward();
    };

    window.history.pushState(null, '', window.location.href);
    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const checkEmailExists = async (emailValue: string) => {
    if (!emailValue.trim()) {
      setEmailExists(true);
      return;
    }

    try {
      const response = await fetch('/api/auth/check-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: emailValue.trim() }),
      });

      const data = await response.json();
      
      if (response.status === 404) {
        setEmailExists(false);
        setError('Usuario no registrado en el sistema');
      } else if (response.ok) {
        setEmailExists(true);
        setError('');
        
        // Check if user is locked
        if (data.isLocked) {
          setIsDisabled(true);
          setError('Cuenta bloqueada. Contacte al administrador.');
        } else {
          setIsDisabled(false);
        }
      }
    } catch (error) {
      console.error('Error checking email:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Don't allow login if email doesn't exist
    if (!emailExists) {
      setError('Usuario no registrado en el sistema');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        // Clear history and redirect securely
        window.location.replace('/inicio');
      } else {
        setError(data.error);
        
        // Check if account is locked
        if (response.status === 423) {
          setIsDisabled(true);
        }
      }
    } catch (error) {
      setError('Error de conexión. Intente nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white/10 backdrop-blur-md rounded-2xl shadow-2xl border border-white/20 p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">
              Sistema de Nómina
            </h1>
            <p className="text-slate-300">
              Ingrese sus credenciales para acceder
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-200 mb-2">
                Correo Electrónico
              </label>
              <div className="relative">
                <FiMail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={(e) => checkEmailExists(e.target.value)}
                  className={`w-full pl-10 pr-4 py-3 bg-white/10 border rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:border-transparent ${
                    !emailExists ? 'border-red-500 focus:ring-red-500' : 'border-white/20 focus:ring-blue-500'
                  }`}
                  placeholder="ejemplo@correo.com"
                  required
                  disabled={isDisabled}
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-200 mb-2">
                Contraseña
              </label>
              <div className="relative">
                <FiLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-12 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="••••••••"
                  required
                  disabled={isDisabled}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-300"
                  disabled={isDisabled}
                >
                  {showPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || isDisabled || !emailExists}
              className={`w-full py-3 px-4 rounded-lg font-medium transition-all duration-200 ${
                isDisabled
                  ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                  : !emailExists
                  ? 'bg-red-600 text-red-200 cursor-not-allowed'
                  : loading
                  ? 'bg-blue-600 text-white cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white hover:shadow-lg transform hover:-translate-y-0.5'
              }`}
            >
              {loading 
                ? 'Iniciando sesión...' 
                : isDisabled 
                ? 'Cuenta Bloqueada' 
                : !emailExists 
                ? 'Usuario No Registrado'
                : 'Iniciar Sesión'}
            </button>
          </form>

          {isDisabled && (
            <div className="mt-4 p-3 bg-yellow-500/20 border border-yellow-500/50 rounded-lg text-yellow-200 text-sm text-center">
              Su cuenta ha sido bloqueada. Contacte al administrador para restablecer el acceso.
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
