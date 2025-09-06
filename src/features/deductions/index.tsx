'use client';
import React, { useEffect, useState } from 'react';
import DeductionForm from './components/DeductionForm';
import { DataTable } from '@/components/DataTable';
import MultiFilter from '@/components/MultiFilter';
import SkeletonTable from '@/components/SkeletonTable';

const columns = [
  { key: 'date', label: 'Fecha', render: (item: any) => new Date(item.date).toLocaleDateString() },
  { key: 'companyName', label: 'Empresa' },
  { key: 'employeeName', label: 'Empleado' },
  {
    key: 'type',
    label: 'Tipo de deducción',
    render: (item: any) => (
      <span className={
        item.type === 'justificada'
          ? 'text-green-400 font-semibold'
          : 'text-red-400 font-semibold'
      }>
        {item.type === 'justificada' ? 'Suspensión Justificada' : 'Falta Injustificada'}
      </span>
    )
  },
];

const Deductions: React.FC = () => {
  const [deductions, setDeductions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editDeduction, setEditDeduction] = useState<any | null>(null);
  const [filterValues, setFilterValues] = useState({
    companyName: [] as string[],
    employeeName: [] as string[],
    type: [] as string[],
  });
  const [deleteDeduction, setDeleteDeduction] = useState<any | null>(null);
  const [deleteInput, setDeleteInput] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [loadingStart, setLoadingStart] = useState(Date.now());
  const loadingMinTime = 1000; // 1 segundo
  let loadingTimeout: NodeJS.Timeout | null = null;

  const fetchDeductions = async () => {
    setIsLoading(true);
    setLoadingStart(Date.now());
    setLoading(true);
    const res = await fetch('/api/deductions');
    const data = await res.json();
    setDeductions(data.deductions || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchDeductions();
  }, []);

  useEffect(() => {
    if (!isLoading) return;
    const elapsed = Date.now() - loadingStart;
    if (elapsed < loadingMinTime) {
      loadingTimeout = setTimeout(() => setIsLoading(false), loadingMinTime - elapsed);
    } else {
      setIsLoading(false);
    }
    return () => {
      if (loadingTimeout) clearTimeout(loadingTimeout);
    };
  }, [loadingStart, isLoading]);

  // Opciones dinámicas para los filtros
  const companyOptions = Array.from(new Set(deductions.map(d => d.companyName))).filter(Boolean).map(name => ({ label: name, value: name }));
  const employeeOptions = Array.from(new Set(deductions.map(d => d.employeeName))).filter(Boolean).map(name => ({ label: name, value: name }));
  const typeOptions = [
    { label: 'Suspensión Justificada', value: 'justificada' },
    { label: 'Falta Injustificada', value: 'injustificada' },
  ];

  // Filtros múltiples
  const filteredDeductions = deductions.filter(ded => {
    const byCompany = filterValues.companyName.length === 0 || filterValues.companyName.includes(ded.companyName);
    const byEmployee = filterValues.employeeName.length === 0 || filterValues.employeeName.includes(ded.employeeName);
    const byType = filterValues.type.length === 0 || filterValues.type.includes(ded.type);
    return byCompany && byEmployee && byType;
  });

  return (
    <div className="p-4 md:p-8 w-full max-w-[1400px] mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4 w-full">
        <h1 className="text-2xl md:text-3xl font-bold text-white">Deducciones</h1>
        <button
          className="bg-gradient-to-r from-blue-700 via-blue-600 to-blue-800 hover:from-blue-800 hover:to-blue-900 text-white font-bold py-2 px-4 md:px-6 rounded-lg shadow-lg border border-blue-900 w-full md:w-auto"
          onClick={() => { setShowModal(true); setEditDeduction(null); }}
        >
          Agregar Deducción
        </button>
      </div>
      {(showModal || editDeduction) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => { setShowModal(false); setEditDeduction(null); }} />
          <div className="relative z-10 w-full h-full flex items-center justify-center" onClick={e => e.stopPropagation()}>
            <DeductionForm
              onClose={() => { setShowModal(false); setEditDeduction(null); }}
              onSuccess={() => { setShowModal(false); setEditDeduction(null); fetchDeductions(); }}
              initialData={editDeduction}
            />
          </div>
        </div>
      )}
      {/* Filtros múltiples */}
      <div className="hidden md:block w-full mb-4">
        <MultiFilter
          filters={[
            { key: 'companyName', label: 'Empresa', options: companyOptions },
            { key: 'employeeName', label: 'Empleado', options: employeeOptions },
            { key: 'type', label: 'Tipo de deducción', options: typeOptions },
          ]}
          values={filterValues}
          onChange={(key, values) => setFilterValues(prev => ({ ...prev, [key]: values }))}
          onClearAll={() => setFilterValues({ companyName: [], employeeName: [], type: [] })}
          className="w-full"
          loading={isLoading}
        />
      </div>
      <div className="mt-2">
        {isLoading ? (
          <SkeletonTable rows={6} columns={columns.length} />
        ) : (
          <div className="fade-in">
            <DataTable
              loading={loading}
              data={filteredDeductions}
              columns={columns}
              actions={{
                edit: (item: any) => setEditDeduction(item),
                // delete: (item: any) => { setDeleteDeduction(item); setDeleteInput(""); setDeleteError(""); }
              }}
              emptyMessage="No hay deducciones registradas."
            />
          </div>
        )}
      </div>
      {/* Modal de confirmación de eliminación */}
      {/*
      {deleteDeduction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => { setDeleteDeduction(null); setDeleteInput(""); setDeleteError(""); }} />
          <div className="relative z-10 w-full max-w-md mx-auto bg-slate-900 rounded-xl shadow-2xl border border-gray-700 p-6 flex flex-col items-center">
            <h3 className="text-xl font-bold text-white mb-2 text-center">¿Estás seguro que deseas eliminar esta deducción?</h3>
            <p className="text-gray-300 mb-2 text-center">Esta acción no se puede deshacer.</p>
            <div className="mb-4 text-center">
              <span className="block text-base text-gray-400">Empresa:</span>
              <span className="block text-lg font-semibold text-white">{deleteDeduction.companyName}</span>
              <span className="block text-base text-gray-400 mt-1">Empleado: <span className="font-mono text-blue-300">{deleteDeduction.employeeName}</span></span>
            </div>
            <label className="block text-gray-300 text-sm mb-1 text-center">Para confirmar, escribe el nombre exacto de la empresa:</label>
            <input
              type="text"
              value={deleteInput}
              onChange={e => setDeleteInput(e.target.value)}
              className="w-full bg-slate-800 text-white border border-gray-600 rounded-lg p-3 text-center text-lg font-mono mb-2"
              placeholder="Nombre de la empresa"
              autoFocus
            />
            {deleteError && <div className="text-red-400 text-center text-sm font-medium mb-2">{deleteError}</div>}
            <div className="flex gap-4 mt-2 w-full">
              <button
                className="w-full py-2 rounded-lg bg-gray-700 text-white font-bold hover:bg-gray-600 transition-colors"
                onClick={() => { setDeleteDeduction(null); setDeleteInput(""); setDeleteError(""); }}
                type="button"
              >
                Cancelar
              </button>
              <button
                className={`w-full py-2 rounded-lg font-bold transition-colors ${deleteInput.trim() === deleteDeduction.companyName.trim() ? 'bg-red-700 text-white hover:bg-red-800' : 'bg-red-900 text-gray-400 cursor-not-allowed'}`}
                onClick={async () => {
                  setDeleteError("");
                  if (deleteInput.trim() !== deleteDeduction.companyName.trim()) {
                    setDeleteError("El nombre de la empresa no coincide exactamente.");
                    return;
                  }
                  try {
                    const res = await fetch(`/api/deductions?id=${deleteDeduction._id}`, { method: 'DELETE' });
                    if (res.ok) {
                      setDeleteDeduction(null);
                      setDeleteInput("");
                      setDeleteError("");
                      fetchDeductions();
                    } else {
                      const data = await res.json();
                      setDeleteError(data.error || "Error al eliminar la deducción.");
                    }
                  } catch {
                    setDeleteError("Error de conexión al eliminar la deducción.");
                  }
                }}
                type="button"
                disabled={deleteInput.trim() !== deleteDeduction.companyName.trim()}
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
      */}
    </div>
  );
};

export default Deductions;
