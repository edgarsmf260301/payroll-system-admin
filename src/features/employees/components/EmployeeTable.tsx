import React from "react";
import { DataTable } from "@/components/DataTable";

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

interface EmployeeTableProps {
  employees: Employee[];
  loading: boolean;
  onEdit: (employee: Employee) => void;
}

const EmployeeTable: React.FC<EmployeeTableProps> = ({ employees, loading, onEdit }) => {
  const columns = [
    {
      key: "fullName",
      label: "Nombre",
      render: (employee: Employee) => (
        <span className="text-white font-medium">{employee.fullName}</span>
      )
    },
    {
      key: "employeeId",
      label: "Identificación",
      responsive: "hidden md:table-cell"
    },
    {
      key: "hireDate",
      label: "Fecha de Ingreso",
      responsive: "hidden lg:table-cell",
      render: (employee: Employee) => new Date(employee.hireDate).toLocaleDateString('es-ES')
    },
    {
      key: "position",
      label: "Cargo",
      responsive: "hidden sm:table-cell"
    },
    {
      key: "companyName",
      label: "Empresa",
      responsive: "hidden xl:table-cell",
      render: (employee: Employee) => employee.companyName || 'N/A'
    },
    {
      key: "estatus",
      label: "Estatus",
      render: (employee: Employee) => (
        <span className="text-green-400 font-semibold">{employee.estatus || 'Laborando'}</span>
      )
    }
  ];

  return (
    <DataTable
      loading={loading}
      data={employees}
      columns={columns}
      actions={{ edit: onEdit }}
      emptyMessage="No hay empleados registrados."
      loadingMessage="Cargando empleados..."
    />
  );
};

export default EmployeeTable;
