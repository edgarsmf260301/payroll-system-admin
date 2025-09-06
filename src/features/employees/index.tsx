"use client";
import React, { useEffect, useState } from "react";
import { Button } from "@/components/Button";
import { EmployeeForm } from "./components/EmployeeForm";
import SkeletonTable from '../../components/SkeletonTable';
import EmployeeTable from './components/EmployeeTable';
import EmployeeFilters from './components/EmployeeFilters';

interface Company {
  _id: string;
  name: string;
  baseSalary: string;
  foodBonus: string;
  nightBonus: string;
  weekendWork: boolean;
  saturday: boolean;
  sunday: boolean;
}

interface Employee {
  _id: string;
  fullName: string;
  employeeId: string;
  hireDate: string;
  position: string;
  salary?: number;
  bonuses?: number;
  baseSalary?: string;
  foodBonus?: string;
  nightBonus?: string;
  weekendWork: boolean;
  companyId: string;
  companyName: string;
  createdAt: string;
  updatedAt: string;
  estatus?: string;
}

const EmployeesPage: React.FC = () => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editEmployee, setEditEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleteEmployee, setDeleteEmployee] = useState<Employee | null>(null);
  const [deleteInput, setDeleteInput] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [filterValues, setFilterValues] = useState({
    companyName: [] as string[],
    estatus: [] as string[],
    employeeId: [] as string[],
    hireDate: ['', ''] as [string, string], // [desde, hasta]
  });
  const [isLoading, setIsLoading] = useState(true);
  const [loadingStart, setLoadingStart] = useState(Date.now());
  const loadingMinTime = 1000; // 1 segundo
  let loadingTimeout: NodeJS.Timeout | null = null;

  const fetchCompanies = async () => {
    const res = await fetch("/api/companies");
    if (res.ok) {
      const data = await res.json();
      setCompanies(data.companies || []);
    }
  };

  const fetchEmployees = async () => {
    setIsLoading(true);
    setLoadingStart(Date.now());
    setLoading(true);
    const res = await fetch("/api/employees");
    if (res.ok) {
      const data = await res.json();
      setEmployees(data.employees || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCompanies();
    fetchEmployees();
  }, []);

  useEffect(() => {
    if (!isLoading) return;
    // Cuando los datos terminan de cargar, aseguramos máximo 1s de skeleton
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

  const handleEdit = (employee: Employee) => {
    // Buscar el empleado actualizado en la lista
    const latest = employees.find(e => e._id === employee._id) || employee;
    setEditEmployee(latest);
    setShowForm(true);
  };

  const handleDelete = (employeeId: string) => {
    const emp = employees.find(e => e._id === employeeId);
    if (emp) setDeleteEmployee(emp);
  };

  const confirmDelete = async () => {
    if (!deleteEmployee) return;
    setDeleteError("");
    const idNumbers = deleteEmployee.employeeId.replace(/^[VE]-/, "");
    if (deleteInput.replace(/\./g, "") !== idNumbers) {
      setDeleteError("El número de identificación no coincide.");
      return;
    }
    try {
      const res = await fetch(`/api/employees?id=${deleteEmployee._id}`, { method: 'DELETE' });
      if (res.ok) {
        setDeleteEmployee(null);
        setDeleteInput("");
        setDeleteError("");
        fetchEmployees();
      } else {
        const data = await res.json();
        setDeleteError(data.error || "Error al eliminar el empleado.");
      }
    } catch {
      setDeleteError("Error de conexión al eliminar el empleado.");
    }
  };

  // Normaliza texto: quita tildes y espacios
  function normalizeText(text: string) {
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  }

  // Opciones dinámicas para los filtros
  const companyOptions = Array.from(new Set(employees.map(e => e.companyName))).filter(Boolean).map(name => ({ label: name, value: name }));
  const estatusOptions = [
    { label: 'Laborando', value: 'Laborando' },
    { label: 'De Vacaciones', value: 'De Vacaciones' },
    { label: 'Liquidado', value: 'Liquidado' },
  ];
  const idOptions = Array.from(new Set(employees.map(e => e.employeeId))).filter(Boolean).map(id => ({ label: id, value: id }));

  // Filtros múltiples
  const filteredEmployees = employees.filter(emp => {
    const byCompany = filterValues.companyName.length === 0 || filterValues.companyName.includes(emp.companyName);
    const byEstatus = filterValues.estatus.length === 0 || filterValues.estatus.includes(emp.estatus || 'Laborando');
    const byId = filterValues.employeeId.length === 0 || filterValues.employeeId.includes(emp.employeeId);
    let byDate = true;
    if (filterValues.hireDate[0]) {
      byDate = byDate && new Date(emp.hireDate) >= new Date(filterValues.hireDate[0]);
    }
    if (filterValues.hireDate[1]) {
      byDate = byDate && new Date(emp.hireDate) <= new Date(filterValues.hireDate[1]);
    }
    return byCompany && byEstatus && byId && byDate;
  });


  return (
    <div className="p-3 sm:p-4 md:p-6 lg:p-8 w-full max-w-[1400px] mx-auto min-h-screen">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4 w-full">
        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-white">Empleados</h1>
        <Button
          className="bg-gradient-to-r from-blue-700 via-blue-600 to-blue-800 hover:from-blue-800 hover:to-blue-900 text-white font-bold py-2 px-4 md:px-6 rounded-lg shadow-lg border border-blue-900 w-full sm:w-auto flex items-center justify-center gap-2 transition-all duration-200 active:scale-95 text-base"
          onClick={() => setShowForm(true)}
        >
          <span className="hidden sm:inline">Agregar Empleado</span>
          <span className="sm:hidden">Agregar</span>
        </Button>
      </div>
      {/* Filtros múltiples */}
      <div className="hidden md:block w-full mb-4">
        <EmployeeFilters
          loading={isLoading}
          filterValues={filterValues}
          companyOptions={companyOptions}
          estatusOptions={estatusOptions}
          idOptions={idOptions}
          onChange={(key, values) => setFilterValues(prev => ({ ...prev, [key]: values }))}
          onClearAll={() => setFilterValues({ companyName: [], estatus: [], employeeId: [], hireDate: ['', ''] })}
        />
      </div>
      {/* Modal Form */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => { setShowForm(false); setEditEmployee(null); }} />
          <div className="relative z-10 w-full h-full flex items-center justify-center" onClick={e => e.stopPropagation()}>
            <EmployeeForm
              onClose={() => { setShowForm(false); setEditEmployee(null); }}
              onSuccess={() => { setShowForm(false); setEditEmployee(null); fetchEmployees(); }}
              companies={companies}
              initialData={editEmployee}
            />
          </div>
        </div>
      )}

      {/* Modal de confirmación de eliminación */}
      {deleteEmployee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => { setDeleteEmployee(null); setDeleteInput(""); setDeleteError(""); }} />
          <div className="relative z-10 w-full max-w-md mx-auto bg-slate-900 rounded-xl shadow-2xl border border-gray-700 p-6 flex flex-col items-center">
            <h3 className="text-xl font-bold text-white mb-2 text-center">¿Estás seguro que deseas eliminar este empleado?</h3>
            <p className="text-gray-300 mb-2 text-center">Esta acción no se puede deshacer.</p>
            <div className="mb-4 text-center">
              <span className="block text-base text-gray-400">Empleado:</span>
              <span className="block text-lg font-semibold text-white">{deleteEmployee.fullName}</span>
              <span className="block text-base text-gray-400 mt-1">Identificación: <span className="font-mono text-blue-300">{deleteEmployee.employeeId}</span></span>
            </div>
            <label className="block text-gray-300 text-sm mb-1 text-center">Para confirmar, escribe solo los números de la identificación:</label>
            <input
              type="text"
              value={deleteInput}
              onChange={e => setDeleteInput(e.target.value.replace(/[^\d]/g, ""))}
              className="w-full bg-slate-800 text-white border border-gray-600 rounded-lg p-3 text-center text-lg font-mono mb-2"
              placeholder="Ej: 12345678"
              maxLength={12}
              autoFocus
            />
            {deleteError && <div className="text-red-400 text-center text-sm font-medium mb-2">{deleteError}</div>}
            <div className="flex gap-4 mt-2 w-full">
              <button
                className="w-full py-2 rounded-lg bg-gray-700 text-white font-bold hover:bg-gray-600 transition-colors"
                onClick={() => { setDeleteEmployee(null); setDeleteInput(""); setDeleteError(""); }}
                type="button"
              >
                Cancelar
              </button>
              <button
                className={`w-full py-2 rounded-lg font-bold transition-colors ${deleteInput === deleteEmployee.employeeId.replace(/^[VE]-/, "") ? 'bg-red-700 text-white hover:bg-red-800' : 'bg-red-900 text-gray-400 cursor-not-allowed'}`}
                onClick={confirmDelete}
                type="button"
                disabled={deleteInput !== deleteEmployee.employeeId.replace(/^[VE]-/, "")}
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DataTable Component */}
      {isLoading ? (
        <SkeletonTable rows={6} columns={6} />
      ) : (
        <div className="fade-in">
          <EmployeeTable
            employees={filteredEmployees}
            loading={loading}
            onEdit={handleEdit}
          />
        </div>
      )}
    </div>
  );
};

export default EmployeesPage;
