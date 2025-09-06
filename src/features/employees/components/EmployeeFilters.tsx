import React from "react";
import MultiFilter from "@/components/MultiFilter";

interface FilterValues {
  companyName: string[];
  estatus: string[];
  employeeId: string[];
  hireDate: [string, string];
}

interface EmployeeFiltersProps {
  loading: boolean;
  filterValues: FilterValues;
  companyOptions: { label: string; value: string }[];
  estatusOptions: { label: string; value: string }[];
  idOptions: { label: string; value: string }[];
  onChange: (key: string, values: any) => void;
  onClearAll: () => void;
}

const EmployeeFilters: React.FC<EmployeeFiltersProps> = ({
  loading,
  filterValues,
  companyOptions,
  estatusOptions,
  idOptions,
  onChange,
  onClearAll
}) => {
  return (
    <MultiFilter
      loading={loading}
      filters={[
        { key: 'companyName', label: 'Empresa', options: companyOptions.length > 0 ? companyOptions : [{ label: 'Sin empresas', value: '' }] },
        { key: 'estatus', label: 'Estatus', options: estatusOptions },
        { key: 'employeeId', label: 'Identificación', options: idOptions.length > 0 ? idOptions : [{ label: 'Sin IDs', value: '' }] },
        { key: 'hireDate', label: 'Fecha de Ingreso', options: [], multi: false },
      ]}
      values={filterValues}
      onChange={onChange}
      onClearAll={onClearAll}
      className="w-full"
    />
  );
};

export default EmployeeFilters;
