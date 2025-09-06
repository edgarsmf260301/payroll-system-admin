'use client';

import React, { useState, useEffect } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

interface Company {
  _id: string;
  name: string;
}

interface Employee {
  _id: string;
  fullName: string;
  employeeId: string;
}

interface DeductionFormProps {
  onClose?: () => void;
  onSuccess?: () => void;
  initialData?: any;
}

const DEDUCTION_TYPES = [
  { value: 'justificada', label: 'Suspensión Justificada' },
  { value: 'injustificada', label: 'Falta Injustificada' },
];

const DeductionForm: React.FC<DeductionFormProps> = ({ onClose, onSuccess, initialData }) => {
  const [date, setDate] = useState<Date | null>(initialData?.date ? new Date(initialData.date) : new Date());
  const [companies, setCompanies] = useState<Company[]>([]);
  const [selectedCompany, setSelectedCompany] = useState<string>(initialData?.companyId || '');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<string>(initialData?.employeeId || '');
  const [deductionType, setDeductionType] = useState(initialData?.type || '');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  // Cargar empresas al montar
  useEffect(() => {
    fetch('/api/companies')
      .then(res => res.json())
      .then(data => setCompanies(data.companies || []));
  }, []);

  // Cargar empleados al seleccionar empresa
  useEffect(() => {
    if (selectedCompany) {
      fetch(`/api/employees?companyId=${selectedCompany}`)
        .then(res => res.json())
        .then(data => setEmployees(data.employees || []));
    } else {
      setEmployees([]);
      setSelectedEmployee('');
    }
  }, [selectedCompany]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!date || !selectedCompany || !selectedEmployee || !deductionType) {
      setError('Todos los campos son obligatorios.');
      return;
    }
    setLoading(true);
    try {
      let res, data;
      if (initialData?._id) {
        // Modo edición
        res = await fetch('/api/deductions', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            _id: initialData._id,
            date: date.toISOString().slice(0,10),
            companyId: selectedCompany,
            employeeId: selectedEmployee,
          }),
        });
      } else {
        // Modo registro
        res = await fetch('/api/deductions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            date: date.toISOString().slice(0,10),
            companyId: selectedCompany,
            employeeId: selectedEmployee,
            type: deductionType,
          }),
        });
      }
      data = await res.json();
      if (data.ok) {
        setSuccess(initialData ? 'Deducción actualizada exitosamente.' : 'Deducción registrada exitosamente.');
        setDate(new Date());
        setSelectedCompany('');
        setSelectedEmployee('');
        setDeductionType('');
        if (onSuccess) onSuccess();
        if (onClose) onClose();
      } else {
        setError(data.error || 'Error al guardar la deducción.');
      }
    } catch (err) {
      setError('Error de red o del servidor.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="max-w-xl mx-auto bg-slate-900 rounded-lg shadow-xl p-6 space-y-6 relative border border-gray-700" onSubmit={handleSubmit}>
      {onClose && (
        <button
          type="button"
          className="absolute top-3 right-3 text-gray-400 hover:text-gray-200 text-2xl font-bold focus:outline-none"
          onClick={onClose}
          aria-label="Cerrar"
        >
          ×
        </button>
      )}
      <h2 className="text-2xl font-bold mb-2 text-white">{initialData ? 'Editar deducción' : 'Registrar Deducción'}</h2>
      <div>
        <label className="block font-semibold mb-1 text-gray-200">Fecha</label>
        <div className="w-full">
          <DatePicker
            selected={date}
            onChange={setDate}
            dateFormat="dd/MM/yyyy"
            className="w-full bg-slate-800 text-white border border-gray-600 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400"
            calendarClassName="bg-slate-900 text-white border border-gray-700 rounded-lg shadow-xl"
            popperClassName="z-50"
            placeholderText="dd/mm/aaaa"
            showPopperArrow={false}
            locale="es"
            wrapperClassName="w-full"
          />
        </div>
      </div>
      <div>
        <label className="block font-semibold mb-1 text-gray-200">Empresa</label>
        <select
          className="w-full bg-slate-800 text-white border border-gray-600 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400"
          value={selectedCompany}
          onChange={e => setSelectedCompany(e.target.value)}
          required
        >
          <option value="">Selecciona una empresa</option>
          {companies.map(c => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block font-semibold mb-1 text-gray-200">Empleado</label>
        <select
          className="w-full bg-slate-800 text-white border border-gray-600 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400"
          value={selectedEmployee}
          onChange={e => setSelectedEmployee(e.target.value)}
          required
          disabled={!selectedCompany}
        >
          <option value="">Selecciona un empleado</option>
          {employees.map(e => (
            <option key={e._id} value={e.employeeId}>{e.fullName} ({e.employeeId})</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block font-semibold mb-1 text-gray-200">Tipo de deducción</label>
        <div className="flex gap-4">
          {DEDUCTION_TYPES.map(type => (
            <button
              type="button"
              key={type.value}
              className={`px-4 py-2 rounded font-semibold border transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500
                ${deductionType === type.value ? 'bg-blue-700 text-white border-blue-800' : 'bg-slate-800 text-gray-200 border-gray-600 hover:bg-blue-900 hover:text-white'}
                ${initialData ? 'opacity-60 cursor-not-allowed' : ''}`}
              onClick={() => { if (!initialData) setDeductionType(type.value); }}
              disabled={!!initialData}
            >
              {type.label}
            </button>
          ))}
        </div>
      </div>
      {error && <div className="text-red-400 font-semibold">{error}</div>}
      {success && <div className="text-green-400 font-semibold">{success}</div>}
      <button
        type="submit"
        className="w-full py-2 rounded-lg font-bold bg-blue-700 text-white hover:bg-blue-800 transition-colors disabled:opacity-60 mt-2"
        disabled={loading}
      >
        {loading ? 'Guardando...' : 'Guardar deducción'}
      </button>
    </form>
  );
};

export default DeductionForm; 