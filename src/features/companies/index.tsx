"use client";
import React, { useEffect, useState } from "react";
import { Button } from "@/components/Button";
import { CompanyForm } from "./components/CompanyForm";
import { DataTable } from "@/components/DataTable";
import MultiFilter from '@/components/MultiFilter';
import SkeletonTable from '../../components/SkeletonTable';

interface Company {
  _id: string;
  name: string;
  rif: string;
  baseSalary: string;
  foodBonus: string;
  nightBonus: string;
  weekendWork: boolean;
  saturday: boolean;
  sunday: boolean;
}

const CompaniesPage: React.FC = () => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editCompany, setEditCompany] = useState<Company | null>(null);
  const [deleteCompany, setDeleteCompany] = useState<Company | null>(null);
  const [deleteInput, setDeleteInput] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [blockDelete, setBlockDelete] = useState<string | null>(null);
  const [filterValues, setFilterValues] = useState({
    name: [] as string[],
    rif: [] as string[],
  });
  const [isLoading, setIsLoading] = useState(true);
  const [loadingStart, setLoadingStart] = useState(Date.now());
  const loadingMinTime = 1000; // 1 segundo
  let loadingTimeout: NodeJS.Timeout | null = null;

  const fetchCompanies = async () => {
    setIsLoading(true);
    setLoadingStart(Date.now());
    setLoading(true);
    const res = await fetch("/api/companies");
    if (res.ok) {
      const data = await res.json();
      setCompanies(data.companies || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCompanies();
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

  const handleDelete = async (company: Company) => {
    setDeleteError("");
    setDeleteInput("");
    setBlockDelete(null);
    // Consultar si la empresa tiene empleados
    const res = await fetch(`/api/employees?companyId=${company._id}`);
    if (res.ok) {
      const data = await res.json();
      if (data.employees && data.employees.length > 0) {
        setBlockDelete("Lo lamento, no se permite la eliminación de Empresas que aún tengan empleados registrados.");
        setDeleteCompany(company);
        return;
      }
    }
    setDeleteCompany(company);
  };

  const confirmDelete = async () => {
    if (!deleteCompany) return;
    setDeleteError("");
    if (deleteInput.trim() !== deleteCompany.rif.trim()) {
      setDeleteError("El RIF no coincide exactamente.");
      return;
    }
    try {
      const res = await fetch(`/api/companies?rif=${deleteCompany.rif}`, { method: 'DELETE' });
      if (res.ok) {
        setDeleteCompany(null);
        setDeleteInput("");
        setDeleteError("");
        setBlockDelete(null);
        fetchCompanies();
      } else {
        const data = await res.json();
        setDeleteError(data.error || "Error al eliminar la empresa.");
      }
    } catch {
      setDeleteError("Error de conexión al eliminar la empresa.");
    }
  };

  // Opciones dinámicas para los filtros
  const nameOptions = Array.from(new Set(companies.map(c => c.name))).filter(Boolean).map(name => ({ label: name, value: name }));
  const rifOptions = Array.from(new Set(companies.map(c => c.rif))).filter(Boolean).map(rif => ({ label: rif, value: rif }));

  // Filtros múltiples
  const filteredCompanies = companies.filter(company => {
    const byName = filterValues.name.length === 0 || filterValues.name.includes(company.name);
    const byRif = filterValues.rif.length === 0 || filterValues.rif.includes(company.rif);
    return byName && byRif;
  });

  // Definir columnas fuera del return
  const columns = [
    {
      key: "name",
      label: "Nombre",
      render: (company) => (
        <span className="text-white font-medium">{company.name}</span>
      )
    },
    {
      key: "rif",
      label: "RIF"
    },
    {
      key: "baseSalary",
      label: "Salario Base",
      responsive: "hidden lg:table-cell"
    },
    {
      key: "foodBonus",
      label: "Bono Alimenticio",
      responsive: "hidden xl:table-cell"
    },
    {
      key: "nightBonus",
      label: "Bono Nocturno",
      responsive: "hidden 2xl:table-cell"
    },
    {
      key: "weekendWork",
      label: "Fines de Semana",
      responsive: "hidden xl:table-cell",
      render: (company) => {
        if (company.weekendWork) {
          const days = [];
          if (company.saturday) days.push("Sábado");
          if (company.sunday) days.push("Domingo");
          return days.join(", ");
        }
        return "No";
      }
    }
  ];

  return (
    <div className="p-4 md:p-8 w-full max-w-[1400px] mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4 w-full">
        <h1 className="text-2xl md:text-3xl font-bold text-white">Empresas</h1>
        <Button
          className="bg-gradient-to-r from-blue-700 via-blue-600 to-blue-800 hover:from-blue-800 hover:to-blue-900 text-white font-bold py-2 px-4 md:px-6 rounded-lg shadow-lg border border-blue-900 w-full md:w-auto"
          onClick={() => setShowForm(true)}
        >
           Agregar Empresa
        </Button>
      </div>
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowForm(false)} />
          <div className="relative z-10 w-full h-full flex items-center justify-center" onClick={e => e.stopPropagation()}>
            <CompanyForm onClose={() => setShowForm(false)} onSuccess={fetchCompanies} />
          </div>
        </div>
      )}
      {editCompany && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setEditCompany(null)} />
          <div className="relative z-10 w-full h-full flex items-center justify-center" onClick={e => e.stopPropagation()}>
            <CompanyForm onClose={() => setEditCompany(null)} onSuccess={() => { setEditCompany(null); fetchCompanies(); }} initialData={editCompany} />
          </div>
        </div>
      )}
      {deleteCompany && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => { setDeleteCompany(null); setDeleteInput(""); setDeleteError(""); setBlockDelete(null); }} />
          <div className="relative z-10 w-full max-w-md mx-auto bg-slate-900 rounded-xl shadow-2xl border border-gray-700 p-6 flex flex-col items-center">
            {blockDelete ? (
              <>
                <h3 className="text-xl font-bold text-white mb-2 text-center">No se puede eliminar la empresa</h3>
                <p className="text-red-400 text-center text-base font-medium mb-4">{blockDelete}</p>
                <button
                  className="w-full py-2 rounded-lg bg-gray-700 text-white font-bold hover:bg-gray-600 transition-colors mt-2"
                  onClick={() => { setDeleteCompany(null); setDeleteInput(""); setDeleteError(""); setBlockDelete(null); }}
                  type="button"
                >
                  Cerrar
                </button>
              </>
            ) : (
              <>
                <h3 className="text-xl font-bold text-white mb-2 text-center">¿Estás seguro que deseas eliminar esta empresa?</h3>
                <p className="text-gray-300 mb-2 text-center">Esta acción no se puede deshacer.</p>
                <div className="mb-4 text-center">
                  <span className="block text-base text-gray-400">Empresa:</span>
                  <span className="block text-lg font-semibold text-white">{deleteCompany.name}</span>
                  <span className="block text-base text-gray-400 mt-1">RIF: <span className="font-mono text-blue-300">{deleteCompany.rif}</span></span>
                </div>
                <label className="block text-gray-300 text-sm mb-1 text-center">Para confirmar, escribe el RIF exacto de la empresa:</label>
                <input
                  type="text"
                  value={deleteInput}
                  onChange={e => setDeleteInput(e.target.value.toUpperCase())}
                  className="w-full bg-slate-800 text-white border border-gray-600 rounded-lg p-3 text-center text-lg font-mono mb-2"
                  placeholder="Ej: J-12345678-9"
                  maxLength={15}
                  autoFocus
                />
                {deleteError && <div className="text-red-400 text-center text-sm font-medium mb-2">{deleteError}</div>}
                <div className="flex gap-4 mt-2 w-full">
                  <button
                    className="w-full py-2 rounded-lg bg-gray-700 text-white font-bold hover:bg-gray-600 transition-colors"
                    onClick={() => { setDeleteCompany(null); setDeleteInput(""); setDeleteError(""); setBlockDelete(null); }}
                    type="button"
                  >
                    Cancelar
                  </button>
                  <button
                    className={`w-full py-2 rounded-lg font-bold transition-colors ${deleteInput.trim() === deleteCompany.rif.trim() ? 'bg-red-700 text-white hover:bg-red-800' : 'bg-red-900 text-gray-400 cursor-not-allowed'}`}
                    onClick={confirmDelete}
                    type="button"
                    disabled={deleteInput.trim() !== deleteCompany.rif.trim()}
                  >
                    Confirmar
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
      {/* Filtros múltiples */}
      <div className="hidden md:block w-full mb-4">
        <MultiFilter
          filters={[
            { key: 'name', label: 'Nombre', options: nameOptions },
            { key: 'rif', label: 'RIF', options: rifOptions },
          ]}
          values={filterValues}
          onChange={(key, values) => setFilterValues(prev => ({ ...prev, [key]: values }))}
          onClearAll={() => setFilterValues({ name: [], rif: [] })}
          className="w-full"
          loading={isLoading}
        />
      </div>
      {isLoading ? (
        <SkeletonTable rows={6} columns={columns.length} />
      ) : (
        <div className="fade-in">
          <DataTable
            loading={loading}
            data={filteredCompanies}
            columns={columns}
            actions={{
              edit: (company) => setEditCompany(company)
              // delete: handleDelete // ELIMINAR OCULTO TEMPORALMENTE
            }}
            emptyMessage="No hay empresas registradas."
            loadingMessage="Cargando empresas..."
          />
        </div>
      )}
    </div>
  );
};

export default CompaniesPage;
