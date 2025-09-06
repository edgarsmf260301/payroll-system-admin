"use client";
import React, { useState, useEffect } from 'react';
import PayrollSelector from './components/PayrollSelector';
import type { EmployeeData } from "./payrollCalculator";

interface Company {
  _id: string;
  name: string;
}

interface Selection {
  companyId: string;
  start: Date;
  end: Date;
  holidays: Date[];
  holidayDetails: Record<string, { worked: boolean; employees: string[] }>;
  sundays: Date[];
  sundayDetails: Record<string, { worked: boolean; employees: string[] }>;
  restDays: Date[];
  restDayDetails: Record<string, { employees: string[] }>;
}
const Payroll: React.FC = () => {
  const [selection, setSelection] = useState<Selection | null>(null);
  const [pdfReady, setPdfReady] = useState(false);
  const [pdfFileName, setPdfFileName] = useState<string>("");
  const [companyData, setCompanyData] = useState<any>(null);

  useEffect(() => {
    if (selection?.companyId) {
      fetch(`/api/companies`)
        .then(res => res.ok ? res.json() : null)
        .then(data => {
          if (data && data.companies && data.companies.length > 0) {
            // Buscar por _id
            const found = data.companies.find((c: any) => c._id === selection.companyId);
            if (found) setCompanyData(found);
            else setCompanyData(data.companies[0]);
          }
        });
    }
  }, [selection?.companyId]);

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-4">Nómina</h1>
      {!selection && (
        <PayrollSelector
          onConfirm={async (companyId, start, end, holidays, holidayDetails, sundays, sundayDetails, restDays, restDayDetails) => {
            // Obtener tasas dinámicamente
            const rateRes = await fetch('/api/rate');
            const rateData = await rateRes.json();
            const config = {
              faov: rateData.faov ? parseFloat(String(rateData.faov).replace(',', '.')) : 0,
              ivss: rateData.ivss ? parseFloat(String(rateData.ivss).replace(',', '.')) : 0,
              inces: rateData.inces ? parseFloat(String(rateData.inces).replace(',', '.')) : 0
            };
            const tasa = rateData.value ? parseFloat(String(rateData.value).replace(',', '.')) : 1;
            const ayudaSocial = rateData.socialAssistance ? parseFloat(String(rateData.socialAssistance).replace(',', '.')) : 0;
            setSelection({ companyId, start, end, holidays, holidayDetails, sundays, sundayDetails, restDays, restDayDetails });
            // Importar dinámicamente los módulos de cálculo y PDF
            const [payrollCalculator, payrollPDF] = await Promise.all([
              import("./payrollCalculator"),
              import("./payrollPDF")
            ]);
            // Obtener empleados de la empresa
            const res = await fetch(`/api/employees?companyId=${companyId}`);
            const data = await res.json();
            // Filtrar empleados: solo los que ingresaron antes o durante el periodo
            const employees = (data.employees || []).filter((emp: any) => {
              if (!emp.hireDate) return false;
              const hireDate = new Date(emp.hireDate);
              return hireDate <= end;
            });
            // Obtener empresas para buscar la seleccionada si companyData no está listo
            let empresaObj = companyData;
            if (!empresaObj) {
              const companiesRes = await fetch(`/api/companies`);
              const companiesData = await companiesRes.json();
              empresaObj = companiesData.companies.find((c: any) => c._id === companyId);
            }
            const empresa = empresaObj
              ? {
                  nombre: empresaObj.name,
                  rif: empresaObj.rif,
                  salarioBase: empresaObj.baseSalary,
                  bonoNocturno: empresaObj.nightBonus,
                  trabajaSabado: empresaObj.saturday,
                  trabajaDomingo: empresaObj.sunday
                }
              : { nombre: '', rif: '', salarioBase: '', bonoNocturno: '', trabajaSabado: true, trabajaDomingo: true };

            // Función para parsear montos correctamente (coma decimal)
            function parseMonto(monto: any) {
              if (typeof monto === 'number') return monto;
              if (typeof monto === 'string') {
                // Si el valor es solo coma decimal, convertir correctamente
                return parseFloat(monto.replace(/\./g, '').replace(',', '.')) || 0;
              }
              return 0;
            }

            // Calcular días laborados y de descanso según el período y la configuración de la empresa
            function calcularDiasLaborados(inicio: Date, fin: Date, trabajaSabado: boolean, trabajaDomingo: boolean, diasFeriadoTrabajados: number = 0) {
              // Calcular semanas completas de lunes a domingo
              const msPorDia = 24 * 60 * 60 * 1000;
              let start = new Date(inicio);
              let end = new Date(fin);
              // Ajustar start al lunes más cercano anterior o igual
              let startDay = start.getDay();
              if (startDay !== 1) {
                start.setDate(start.getDate() - ((startDay + 6) % 7));
              }
              // Ajustar end al domingo más cercano posterior o igual
              let endDay = end.getDay();
              if (endDay !== 0) {
                end.setDate(end.getDate() + (7 - endDay));
              }
              const totalDias = Math.floor((fin.getTime() - inicio.getTime()) / msPorDia) + 1;
              const semanasCompletas = Math.floor((end.getTime() - start.getTime()) / (msPorDia * 7));
              let diasDescanso = semanasCompletas * 2;
              // No sumar días de descanso extra por días sueltos fuera de semanas completas
              // Restar días feriado trabajados
              return totalDias - diasDescanso - diasFeriadoTrabajados;
            }

            function calcularDiasDescanso(inicio: Date, fin: Date, trabajaSabado: boolean, trabajaDomingo: boolean) {
              // Si el periodo es menor a 7 días, 0 días de descanso
              // Si el periodo es de 7 a 13 días, solo 2 días de descanso
              // Si el periodo es de 14 a 20 días, 4 días de descanso, etc.
              const msPorDia = 24 * 60 * 60 * 1000;
              const totalDias = Math.floor((fin.getTime() - inicio.getTime()) / msPorDia) + 1;
              if (totalDias < 7) return 0;
              const semanasCompletas = Math.floor(totalDias / 7);
              if (semanasCompletas === 0) return 2;
              return semanasCompletas * 2;
            }

            // Calcular días feriados trabajados y no trabajados para cada empleado
            function calcularDiasFeriado(empId: string) {
              let trabajados = 0;
              let noTrabajados = 0;
              if (holidays && holidayDetails) {
                holidays.forEach(h => {
                  const key = h.toISOString().slice(0, 10);
                  const det = holidayDetails[key];
                  if (!det) {
                    noTrabajados++;
                  } else if (det.worked) {
                    if (det.employees.includes(empId)) {
                      trabajados++;
                    }
                  } else {
                    noTrabajados++;
                  }
                });
              }
              return { trabajados, noTrabajados };
            }

            // Calcular domingos trabajados para cada empleado
            function calcularDomingosTrabajados(empId: string) {
              let trabajados = 0;
              if (sundays && sundayDetails) {
                sundays.forEach(s => {
                  const key = s.toISOString().slice(0, 10);
                  const det = sundayDetails[key];
                  if (det && det.worked && det.employees.includes(empId)) {
                    trabajados++;
                  }
                });
              }
              return trabajados;
            }

            // Calcular días de descanso trabajados y no trabajados para cada empleado
            function calcularDiasDescansoTrabajados(empId: string, totalDescanso: number) {
              let trabajados = 0;
              if (restDays && restDayDetails) {
                restDays.forEach(r => {
                  const key = r.toISOString().slice(0, 10);
                  const det = restDayDetails[key];
                  if (det && det.employees.includes(empId)) {
                    trabajados++;
                  }
                });
              }
              // No trabajados = total - trabajados
              return { trabajados, noTrabajados: Math.max(0, totalDescanso - trabajados) };
            }

            const payrollData = await Promise.all(employees.map(async (emp: any) => {
              // Usar baseSalary y nightBonus personalizados si existen, si no usar salary y 0
              const salarioBase = emp.baseSalary !== undefined && emp.baseSalary !== '' ? parseMonto(emp.baseSalary) : (emp.salary !== undefined ? parseMonto(emp.salary) : 0);
              const bonoNocturno = emp.nightBonus !== undefined && emp.nightBonus !== '' ? parseMonto(emp.nightBonus) : 0;
              const bonoAlimentacion = emp.foodBonus !== undefined && emp.foodBonus !== '' ? parseMonto(emp.foodBonus) : 0;
              
              // Obtener faltas injustificadas del empleado en el período de nómina
              const deductionsRes = await fetch(`/api/deductions?companyId=${companyId}&employeeId=${emp.employeeId}&startDate=${start.toISOString().slice(0,10)}&endDate=${end.toISOString().slice(0,10)}&type=injustificada`);
              const deductionsData = await deductionsRes.json();
              const faltasInjustificadas = deductionsData.ok ? deductionsData.deductions.length : 0;
              // Calcular días feriados trabajados y no trabajados
              const { trabajados: diasFeriadoTrabajados, noTrabajados: diasFeriadoNoTrabajados } = calcularDiasFeriado(emp._id || emp.employeeId);
              // Calcular domingos trabajados
              const domingosTrabajados = calcularDomingosTrabajados(emp._id || emp.employeeId);
              // Ajustar periodo según fecha de ingreso
              const fechaIngreso = new Date(emp.hireDate);
              const periodoInicio = start < fechaIngreso ? fechaIngreso : start;
              const periodoFin = end;
              // Calcular días de descanso total y trabajados/no trabajados SOLO en el rango real del empleado
              const diasDescansoTotal = calcularDiasDescanso(periodoInicio, periodoFin, empresa.trabajaSabado, empresa.trabajaDomingo);
              const { trabajados: diasDescansoTrabajados, noTrabajados: diasDescansoNoTrabajados } = calcularDiasDescansoTrabajados(emp._id || emp.employeeId, diasDescansoTotal);
              // Calcular días laborados reales (total días - feriados trabajados - domingos trabajados - días de descanso trabajados)
              const msPorDia = 24 * 60 * 60 * 1000;
              const totalDias = Math.floor((periodoFin.getTime() - periodoInicio.getTime()) / msPorDia) + 1;
              const diasLaborados = totalDias - diasDescansoTotal - diasFeriadoTrabajados - domingosTrabajados;
              const empleado: EmployeeData = {
                nombre: emp.fullName,
                cedula: emp.employeeId,
                cargo: emp.position,
                fechaIngreso: emp.hireDate,
                salarioBase,
                bonoNocturno,
                bonoAlimentacion,
                domingosTrabajados,
                diasFeriadoTrabajados,
                diasFeriadoNoTrabajados,
                deduccionesInjustificadas: faltasInjustificadas,
                diasLaborados,
                diasDescansoTrabajados,
                diasDescansoNoTrabajados,
                periodoInicio: periodoInicio.toISOString().slice(0,10),
                periodoFin: periodoFin.toISOString().slice(0,10)
              };
              const recibo = payrollCalculator.calcularReciboEmpleado(empleado, empresa, config, tasa, ayudaSocial);
              return {
                empresa,
                empleado,
                periodo: { inicio: empleado.periodoInicio, fin: empleado.periodoFin },
                recibo
              };
            }));
            // Generar PDF
            const fileName = `recibos_nomina_${empresa.nombre}_${start.toISOString().slice(0,10)}_${end.toISOString().slice(0,10)}.pdf`;
            const doc = payrollPDF.generarReciboPDF(payrollData);
            doc.save(fileName);
            setPdfFileName(fileName);
            setPdfReady(true);
          }}
        />
      )}
  {selection && (
        <div className="mt-8 text-white text-center animate-fade-in-up flex flex-col items-center gap-6">
          <h2 className="text-2xl font-semibold mb-2">Listo, su archivo ha sido generado</h2>
          <button
            className="w-full max-w-xs bg-green-700 hover:bg-green-800 text-white font-bold py-3 px-6 rounded-lg shadow-lg border border-green-900 text-lg mt-2"
            onClick={() => {
              setSelection(null);
              setPdfReady(false);
              setPdfFileName("");
            }}
          >
            Finalizar
          </button>
        </div>
      )}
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

export default Payroll;
