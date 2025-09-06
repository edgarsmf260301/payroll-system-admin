import React from 'react';

interface CompanyOption {
  label: string;
  value: string;
}

interface CompanyStepProps {
  companies: CompanyOption[];
  selectedCompany: string;
  loading: boolean;
  onSelect: (companyId: string) => void;
}

const CompanyStep: React.FC<CompanyStepProps> = ({ companies, selectedCompany, loading, onSelect }) => (
  <div className="flex flex-col gap-6 items-center animate-fade-in-up">
    <label className="block text-gray-200 font-semibold mb-2 text-center">Selecciona la Empresa</label>
    <select
      className="w-full bg-slate-900 text-white border border-gray-600 rounded-lg px-4 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
      value={selectedCompany}
      onChange={e => onSelect(e.target.value)}
      disabled={loading}
    >
      <option value="">{loading ? 'Cargando empresas...' : 'Selecciona una empresa'}</option>
      {companies.map((c) => (
        <option key={c.value} value={c.value}>{c.label}</option>
      ))}
    </select>
  </div>
);

export default CompanyStep;
