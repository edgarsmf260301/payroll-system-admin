'use client';

import { FiUsers, FiHome, FiDollarSign } from 'react-icons/fi';

export default function InicioPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Welcome Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-4">
            Bienvenido al Sistema de Nómina
          </h1>
          <p className="text-slate-300 text-lg">
            Gestiona empleados, empresas y nóminas de manera eficiente
          </p>
        </div>

        {/* Quick Access Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <a
            href="/employees"
            className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 hover:bg-white/20 transition-all duration-300 group"
          >
            <div className="flex items-center justify-center w-16 h-16 bg-blue-600/20 rounded-full mb-4 group-hover:bg-blue-600/30 transition-colors">
              <FiUsers className="w-8 h-8 text-blue-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Empleados</h3>
            <p className="text-slate-300">Gestionar empleados del sistema</p>
          </a>

          <a
            href="/companies"
            className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 hover:bg-white/20 transition-all duration-300 group"
          >
            <div className="flex items-center justify-center w-16 h-16 bg-green-600/20 rounded-full mb-4 group-hover:bg-green-600/30 transition-colors">
              <FiHome className="w-8 h-8 text-green-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Empresas</h3>
            <p className="text-slate-300">Administrar empresas registradas</p>
          </a>

          <a
            href="/payroll"
            className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 hover:bg-white/20 transition-all duration-300 group"
          >
            <div className="flex items-center justify-center w-16 h-16 bg-purple-600/20 rounded-full mb-4 group-hover:bg-purple-600/30 transition-colors">
              <FiDollarSign className="w-8 h-8 text-purple-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Nómina</h3>
            <p className="text-slate-300">Procesar y generar nóminas</p>
          </a>
        </div>

        {/* Welcome Message */}
        <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 backdrop-blur-md rounded-2xl p-8 border border-white/20 text-center">
          <h2 className="text-2xl font-bold text-white mb-4">
            ¡Sistema listo para usar!
          </h2>
          <p className="text-slate-300 text-lg">
            El sistema de nómina está configurado y funcionando correctamente. 
            Selecciona una opción para comenzar.
          </p>
        </div>
      </div>
    </div>
  );
}
