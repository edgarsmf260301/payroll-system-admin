import React, { useState, useEffect } from 'react';
import { Checkbox } from '@/components/Checkbox';

interface Employee {
  _id: string;
  fullName: string;
  employeeId: string;
}

interface HolidayDetailsModalProps {
  date: Date;
  companyId: string;
  onClose: () => void;
  onSave: (worked: boolean, employeeIds: string[]) => void;
  isSunday?: boolean;
  initialEmployees?: string[];
  forceWorked?: boolean;
}

const HolidayDetailsModal: React.FC<HolidayDetailsModalProps> = ({ date, companyId, onClose, onSave, isSunday = false, initialEmployees = [], forceWorked = false }) => {
  // For Sundays or forced, always worked=true, skip the worked question
  const [worked, setWorked] = useState(isSunday || forceWorked ? true : false);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployees, setSelectedEmployees] = useState<string[]>(() => initialEmployees);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    // Fetch employees for the company
    const fetchEmployees = async () => {
      setLoading(true);
      const res = await fetch(`/api/employees?companyId=${companyId}`);
      if (res.ok) {
        const data = await res.json();
        setEmployees(data.employees || []);
      }
      setLoading(false);
    };
    fetchEmployees();
  }, [companyId]);



  const handleEmployeeToggle = (id: string) => {
    setSelectedEmployees(prev =>
      prev.includes(id) ? prev.filter(eid => eid !== id) : [...prev, id]
    );
  };

  const handleSave = () => {
    onSave(worked, selectedEmployees);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md mx-auto bg-slate-900 rounded-xl shadow-2xl border border-gray-700 p-6 flex flex-col items-center animate-fade-in-up">
        <h3 className="text-xl font-bold text-white mb-2 text-center">
          {forceWorked ? 'Días de Descanso Laborados' : (isSunday ? 'Asignar empleados a Domingo Trabajado' : 'Detalles del día feriado')}
        </h3>
        <p className="text-gray-300 mb-4 text-center">
          {date.toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
        {/* Para domingos, solo mostrar selección de empleados */}
  {isSunday || forceWorked ? (
          <div className="w-full mb-4">
            <label className="block text-gray-200 font-semibold mb-2">Selecciona los empleados que trabajaron este domingo</label>
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Buscar por nombre o cédula..."
              className="w-full mb-2 px-3 py-2 rounded-lg bg-slate-800 border border-gray-600 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {loading ? (
              <div className="text-gray-400 text-center">Cargando empleados...</div>
            ) : (
              <div className="max-h-40 overflow-y-auto border border-gray-700 rounded-lg p-2 bg-slate-800">
                {employees.filter(emp =>
                  emp.fullName.toLowerCase().includes(search.toLowerCase()) ||
                  emp.employeeId.toLowerCase().includes(search.toLowerCase())
                ).map(emp => (
                  <div key={emp._id} className="flex items-center gap-2 py-1 text-white hover:bg-blue-900/30 rounded px-2 transition">
                    <Checkbox
                      checked={selectedEmployees.includes(emp._id)}
                      onChange={checked => handleEmployeeToggle(emp._id)}
                      className="!w-5 !h-5"
                    />
                    <span>{emp.fullName} <span className="text-xs text-gray-400">({emp.employeeId})</span></span>
                  </div>
                ))}
                {employees.filter(emp =>
                  emp.fullName.toLowerCase().includes(search.toLowerCase()) ||
                  emp.employeeId.toLowerCase().includes(search.toLowerCase())
                ).length === 0 && (
                  <div className="text-gray-400 text-center py-2">No se encontraron empleados.</div>
                )}
              </div>
            )}
          </div>
        ) : (
          <>
            <div className="mb-4 w-full">
              <label className="block text-gray-200 font-semibold mb-2">¿La empresa trabajó este día?</label>
              <div className="flex gap-4 justify-center">
                <button
                  className={`px-4 py-2 rounded-lg font-bold ${worked ? 'bg-blue-700 text-white' : 'bg-gray-700 text-gray-300'} transition`}
                  onClick={() => setWorked(true)}
                  type="button"
                >Sí</button>
                <button
                  className={`px-4 py-2 rounded-lg font-bold ${!worked ? 'bg-blue-700 text-white' : 'bg-gray-700 text-gray-300'} transition`}
                  onClick={() => setWorked(false)}
                  type="button"
                >No</button>
              </div>
            </div>
            {worked && (
              <div className="w-full mb-4">
                <label className="block text-gray-200 font-semibold mb-2">¿Qué empleados trabajaron?</label>
                <input
                  type="text"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Buscar por nombre o cédula..."
                  className="w-full mb-2 px-3 py-2 rounded-lg bg-slate-800 border border-gray-600 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {loading ? (
                  <div className="text-gray-400 text-center">Cargando empleados...</div>
                ) : (
                  <div className="max-h-40 overflow-y-auto border border-gray-700 rounded-lg p-2 bg-slate-800">
                    {employees.filter(emp =>
                      emp.fullName.toLowerCase().includes(search.toLowerCase()) ||
                      emp.employeeId.toLowerCase().includes(search.toLowerCase())
                    ).map(emp => (
                      <div key={emp._id} className="flex items-center gap-2 py-1 text-white hover:bg-blue-900/30 rounded px-2 transition">
                        <Checkbox
                          checked={selectedEmployees.includes(emp._id)}
                          onChange={checked => handleEmployeeToggle(emp._id)}
                          className="!w-5 !h-5"
                        />
                        <span>{emp.fullName} <span className="text-xs text-gray-400">({emp.employeeId})</span></span>
                      </div>
                    ))}
                    {employees.filter(emp =>
                      emp.fullName.toLowerCase().includes(search.toLowerCase()) ||
                      emp.employeeId.toLowerCase().includes(search.toLowerCase())
                    ).length === 0 && (
                      <div className="text-gray-400 text-center py-2">No se encontraron empleados.</div>
                    )}
                  </div>
                )}
              </div>
            )}
          </>
        )}
        <div className="flex gap-4 mt-4 w-full">
          <button
            className="w-full py-2 rounded-lg bg-gray-700 text-white font-bold hover:bg-gray-600 transition-colors"
            onClick={onClose}
            type="button"
          >Cancelar</button>
          <button
            className="w-full py-2 rounded-lg bg-blue-700 text-white font-bold hover:bg-blue-800 transition-colors"
            onClick={handleSave}
            type="button"
          >Guardar</button>
        </div>
      </div>
      <style jsx global>{`
        .animate-fade-in-up {
          animation: fadeInUp 0.5s cubic-bezier(0.4,0,0.2,1);
        }
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(32px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

export default HolidayDetailsModal;
