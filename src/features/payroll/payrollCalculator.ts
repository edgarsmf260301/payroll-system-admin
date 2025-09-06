// Funciones y tipos para el cálculo de recibo de nómina de un empleado

export interface PayrollConfig {
  faov: number; // porcentaje ej: 1.0 para 1%
  ivss: number; // porcentaje ej: 4.0 para 4%
  inces: number; // porcentaje ej: 0.5 para 0.5%
}

export interface EmployeeData {
  nombre: string;
  cedula: string;
  cargo: string;
  fechaIngreso: string; // yyyy-mm-dd
  salarioBase: number;
  bonoNocturno: number;
  bonoAlimentacion: number;
  domingosTrabajados: number;
  diasFeriadoTrabajados: number;
  diasFeriadoNoTrabajados: number;
  diasDescansoTrabajados: number;
  diasDescansoNoTrabajados: number;
  deduccionesInjustificadas: number;
  diasLaborados: number;
  periodoInicio: string; // yyyy-mm-dd
  periodoFin: string; // yyyy-mm-dd
}

export interface CompanyData {
  nombre: string;
  rif: string;
  trabajaSabado: boolean;
  trabajaDomingo: boolean;
}

export interface PayrollResult {
  diasLaborados: number;
  domingosTrabajados: number;
  diasDescansoTrabajados: number;
  diasDescansoNoTrabajados: number;
  diasFeriadoTrabajados: number;
  diasFeriadoNoTrabajados: number;
  montoDiasLaborados: number;
  montoDomingosTrabajados: number;
  montoDiasDescansoTrabajados: number;
  montoDiasDescansoNoTrabajados: number;
  montoDiasFeriadoTrabajados: number;
  montoDiasFeriadoNoTrabajados: number;
  subtotal: number;
  faov: number;
  ivss: number;
  inces: number;
  totalDeducciones: number;
  totalPagar: number;
  tasa: number;
  ayudaSocial: number;
}

// Calcula los días de descanso según reglas de la empresa y periodo
type DiasSemana = 'lunes'|'martes'|'miercoles'|'jueves'|'viernes'|'sabado'|'domingo';

export function calcularDiasDescanso(
  periodoInicio: Date,
  periodoFin: Date,
  trabajaSabado: boolean,
  trabajaDomingo: boolean
): number {
  // Por cada semana, 2 días de descanso
  const msPorDia = 24 * 60 * 60 * 1000;
  const diasTotales = Math.floor((periodoFin.getTime() - periodoInicio.getTime()) / msPorDia) + 1;
  const semanas = Math.floor(diasTotales / 7);
  return semanas * 2;
}

export function calcularReciboEmpleado(
  empleado: EmployeeData,
  empresa: CompanyData,
  config: PayrollConfig,
  tasa: number = 1,
  ayudaSocial: number = 0
): PayrollResult {
  // Cálculo de montos por tipo de día

  // Función auxiliar para redondear correctamente a 2 decimales
  const roundToTwo = (num: number) => Math.round(num * 100) / 100;

  // Fórmulas según nueva regla: valor día laborado = (Salario Base + Bono Nocturno) / 30
  const DIAS_PERIODO = 30;
  // Redondear el valor por día ANTES de usarlo en los cálculos
  const valorDiaLaborado = roundToTwo((empleado.salarioBase + empleado.bonoNocturno) / DIAS_PERIODO);

  // 1. DIAS LABORADOS - Restar faltas injustificadas
  const diasLaboradosAjustados = Math.max(0, empleado.diasLaborados - empleado.deduccionesInjustificadas);
  const montoDiasLaborados = roundToTwo(diasLaboradosAjustados * valorDiaLaborado);
  // 2. DOMINGOS TRABAJADOS (2.5 * valorDiaLaborado)
  const montoDomingosTrabajados = roundToTwo(empleado.domingosTrabajados * (valorDiaLaborado * 2.5));
  // 3. DIAS DE DESCANSO NO TRAB. (igual a valorDiaLaborado)
  const montoDiasDescansoNoTrabajados = roundToTwo(empleado.diasDescansoNoTrabajados * valorDiaLaborado);
  // 4. DIAS DE DESCANSO TRAB. (2.5 * valorDiaLaborado)
  const montoDiasDescansoTrabajados = roundToTwo(empleado.diasDescansoTrabajados * (valorDiaLaborado * 2.5));
  // 5. DIAS FERIADO TRAB. (2.5 * valorDiaLaborado)
  const montoDiasFeriadoTrabajados = roundToTwo(empleado.diasFeriadoTrabajados * (valorDiaLaborado * 2.5));
  // 6. DIAS FERIADO NO TRAB. (igual a valorDiaLaborado)
  const montoDiasFeriadoNoTrabajados = roundToTwo(empleado.diasFeriadoNoTrabajados * valorDiaLaborado);

  const subtotal = roundToTwo(
    montoDiasLaborados +
    montoDomingosTrabajados +
    montoDiasDescansoTrabajados +
    montoDiasDescansoNoTrabajados +
    montoDiasFeriadoTrabajados +
    montoDiasFeriadoNoTrabajados
  );

  // Deducciones
  const faov = config.faov > 0 ? roundToTwo((empleado.salarioBase * config.faov) / 100) : 0;
  const ivss = config.ivss > 0 ? roundToTwo((empleado.salarioBase * config.ivss) / 100) : 0;
  const inces = config.inces > 0 ? roundToTwo((empleado.salarioBase * config.inces) / 100) : 0;
  const totalDeducciones = roundToTwo(faov + ivss + inces);
  const totalPagar = roundToTwo(subtotal - totalDeducciones);

  return {
    diasLaborados: diasLaboradosAjustados,
    domingosTrabajados: empleado.domingosTrabajados,
    diasDescansoTrabajados: empleado.diasDescansoTrabajados,
    diasDescansoNoTrabajados: empleado.diasDescansoNoTrabajados,
    diasFeriadoTrabajados: empleado.diasFeriadoTrabajados,
    diasFeriadoNoTrabajados: empleado.diasFeriadoNoTrabajados,
    montoDiasLaborados,
    montoDomingosTrabajados,
    montoDiasDescansoTrabajados,
    montoDiasDescansoNoTrabajados,
    montoDiasFeriadoTrabajados,
    montoDiasFeriadoNoTrabajados,
    subtotal,
    faov,
    ivss,
    inces,
    totalDeducciones,
    totalPagar,
    tasa,
    ayudaSocial,
  };
}
