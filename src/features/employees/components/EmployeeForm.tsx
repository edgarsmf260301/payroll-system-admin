"use client";
import React, { useState, useEffect } from "react";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { Checkbox } from "@/components/Checkbox";
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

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

interface EmployeeFormProps {
  onClose: () => void;
  onSuccess: () => void;
  companies: Company[];
  initialData?: any; // Puede ser Employee
}

export const EmployeeForm: React.FC<EmployeeFormProps> = ({ onClose, onSuccess, companies, initialData }) => {
  const [nombre, setNombre] = useState(initialData?.fullName || "");
  const [fechaIngreso, setFechaIngreso] = useState<Date | null>(initialData?.hireDate ? new Date(initialData.hireDate) : new Date());
  const [tipoIdentificacion, setTipoIdentificacion] = useState(initialData?.employeeId ? initialData.employeeId.slice(0,2) : "V-");
  const [identificacion, setIdentificacion] = useState(initialData?.employeeId ? initialData.employeeId.slice(2).replace(/(\d{1,3})(?=(\d{3})+(?!\d))/g, "$1.") : "");
  const [cargo, setCargo] = useState(initialData?.position || "");
  const [empresaId, setEmpresaId] = useState<string>(initialData?.companyId || "");
  // Determinar si los valores del empleado son iguales a los de la empresa
  function isIgualEmpresa(data: any, companies: any[]): boolean {
    if (!data || !data.companyId) return true;
    const empresa = companies.find(c => c._id === data.companyId);
    if (!empresa) return true;
    return (
      data.baseSalary === empresa.baseSalary &&
      data.foodBonus === empresa.foodBonus &&
      data.nightBonus === empresa.nightBonus
    );
  }
  const [igualEmpresa, setIgualEmpresa] = useState(isIgualEmpresa(initialData, companies));
  const [salarioBase, setSalarioBase] = useState(initialData?.baseSalary || "");
  const [bonoAlimenticio, setBonoAlimenticio] = useState(initialData?.foodBonus || "");
  const [bonoNocturno, setBonoNocturno] = useState(initialData?.nightBonus || "");
  const [trabajaFines, setTrabajaFines] = useState(initialData?.weekendWork || false);
  const [sabado, setSabado] = useState(initialData?.saturday || false);
  const [domingo, setDomingo] = useState(initialData?.sunday || false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [cedulasRegistradas, setCedulasRegistradas] = useState<string[]>([]);
  const [nombreError, setNombreError] = useState("");
  // Nuevo campo: registrado en el seguro social
  const [registradoSeguro, setRegistradoSeguro] = useState(
    initialData?.registeredInSocialSecurity !== undefined ? initialData.registeredInSocialSecurity : true
  );

  // Sincronizar estados locales cuando cambie initialData (al editar otro empleado)
  useEffect(() => {
    setNombre(initialData?.fullName || "");
    setFechaIngreso(initialData?.hireDate ? new Date(initialData.hireDate) : new Date());
    setTipoIdentificacion(initialData?.employeeId ? initialData.employeeId.slice(0,2) : "V-");
    setIdentificacion(initialData?.employeeId ? initialData.employeeId.slice(2).replace(/(\d{1,3})(?=(\d{3})+(?!\d))/g, "$1.") : "");
    setCargo(initialData?.position || "");
    setEmpresaId(initialData?.companyId || "");
    setIgualEmpresa(isIgualEmpresa(initialData, companies));
    setSalarioBase(initialData?.baseSalary || "");
    setBonoAlimenticio(initialData?.foodBonus || "");
    setBonoNocturno(initialData?.nightBonus || "");
    setTrabajaFines(initialData?.weekendWork || false);
    setSabado(initialData?.saturday || false);
    setDomingo(initialData?.sunday || false);
    setRegistradoSeguro(initialData?.registeredInSocialSecurity !== undefined ? initialData.registeredInSocialSecurity : true);
  }, [initialData, companies]);

  // Formatear identificación con puntos cada 3 dígitos
  const formatIdentificacion = (value: string) => {
    let digits = value.replace(/\D/g, "");
    let formatted = digits.replace(/(\d{1,3})(?=(\d{3})+(?!\d))/g, "$1.");
    return formatted;
  };

  // Cargar datos de la empresa seleccionada
  useEffect(() => {
    if (!empresaId) return;
    const empresa = companies.find(c => c._id === empresaId);
    if (empresa) {
      if (igualEmpresa) {
        // Usar el valor tal cual viene de la empresa, sin modificar el formato
        setSalarioBase(empresa.baseSalary);
        setBonoAlimenticio(empresa.foodBonus);
        setBonoNocturno(empresa.nightBonus);
      }
      setTrabajaFines(empresa.weekendWork);
      setSabado(empresa.saturday);
      setDomingo(empresa.sunday);
    }
  }, [empresaId, igualEmpresa, companies]);

  // Validar cédula única (simulado, deberías validar en backend también)
  // useEffect(() => {
  //   // Aquí podrías cargar las cédulas ya registradas desde la API
  // }, []);

  const handleIdentificacionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, "");
    setIdentificacion(formatIdentificacion(raw));
  };

  // Validación para solo letras y espacios en Nombre completo (sin mensaje de error)
  const handleNombreChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Solo letras, espacios y caracteres acentuados
    const soloLetras = value.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]/g, "");
    setNombre(soloLetras);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre) return setError("El nombre es obligatorio.");
    if (!identificacion) return setError("La identificación es obligatoria.");
    const identificacionCompleta = tipoIdentificacion + identificacion.replace(/\./g, "");
    if (cedulasRegistradas.includes(identificacionCompleta)) return setError("La identificación ya está registrada.");
    if (!cargo) return setError("El cargo es obligatorio.");
    if (!empresaId) return setError("Selecciona una empresa.");
    if (!salarioBase || !bonoAlimenticio || !bonoNocturno) return setError("Completa los campos de sueldo y bonos.");
    if (trabajaFines && !sabado && !domingo) return setError("Selecciona al menos un día si trabaja fines de semana.");
    if (trabajaFines && sabado && domingo) {
      // Solo permitir los días que la empresa tiene habilitados
      const empresa = companies.find(c => c._id === empresaId);
      if (empresa && (!empresa.saturday || !empresa.sunday)) return setError("Solo puedes seleccionar los días habilitados por la empresa.");
    }
    setError("");

    try {
      // Siempre guardar los campos como string con dos decimales
      let employeeData: any = {
        fullName: nombre,
        employeeId: identificacionCompleta,
        position: cargo,
        weekendWork: trabajaFines,
        companyId: empresaId,
        registeredInSocialSecurity: registradoSeguro,
        baseSalary: salarioBase,
        foodBonus: bonoAlimenticio,
        nightBonus: bonoNocturno
      };
      let res, data;
      if (initialData?._id) {
        // Modo edición: NO enviar hireDate, nunca debe cambiarse
        res = await fetch("/api/employees", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ _id: initialData._id, ...employeeData })
        });
      } else {
        // Solo en registro nuevo se envía hireDate
        employeeData.hireDate = fechaIngreso ? fechaIngreso.toISOString().slice(0,10) : '';
        // Alta normal
        res = await fetch("/api/employees", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(employeeData)
        });
      }
      data = await res.json();
      if (res.ok) {
        setSuccess(initialData ? "¡Empleado actualizado correctamente!" : "¡Empleado registrado correctamente!");
        setTimeout(() => {
          setSuccess("");
          onSuccess();
          onClose();
        }, 1200);
      } else {
        setError(data.error || (initialData ? "Error al actualizar el empleado" : "Error al registrar el empleado"));
      }
    } catch (error) {
      setError(initialData ? "Error de conexión al actualizar el empleado" : "Error de conexión al registrar el empleado");
    }
  };

  const empresaSeleccionada = companies.find(c => c._id === empresaId);

  return (
    <div className="bg-slate-900 rounded-xl shadow-2xl border border-gray-700 relative w-full max-w-md sm:max-w-lg md:max-w-2xl mx-auto">
      {/* Header fijo */}
      <div className="sticky top-0 z-10 bg-slate-900 rounded-t-xl p-4 sm:p-6 border-b border-gray-700">
        <div className="flex items-center justify-between">
          <h2 className="text-xl sm:text-2xl font-bold text-white">{initialData ? 'Editar Empleado' : 'Registrar Empleado'}</h2>
          <button 
            className="text-gray-400 hover:text-white text-2xl font-bold w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-700 transition-colors duration-200" 
            onClick={onClose} 
            aria-label="Cerrar"
          >
            ×
          </button>
        </div>
      </div>

      {/* Contenido con scroll */}
      <div className="max-h-[70vh] sm:max-h-[75vh] md:max-h-[80vh] overflow-y-auto form-scroll-container">
        <div className="p-4 sm:p-6 md:p-10">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Selección de empresa */}
            <div className="bg-slate-800/50 rounded-lg p-4">
              <label className="block text-gray-200 font-semibold mb-3 text-sm sm:text-base">Empresa</label>
              <select
                className={`w-full bg-slate-800 text-white border border-gray-600 rounded-lg p-3 text-sm sm:text-base focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  empresaId ? 'opacity-75 cursor-not-allowed' : ''
                }`}
                value={empresaId}
                onChange={e => setEmpresaId(e.target.value)}
                disabled={empresaId !== ""}
                required
              >
                <option value="">Selecciona una empresa</option>
                {companies.map(c => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Información personal */}
            <div className="bg-slate-800/50 rounded-lg p-4 space-y-6">
              <h3 className="text-gray-200 font-semibold text-sm sm:text-base mb-2">Información Personal</h3>
              <div className="grid grid-cols-1 md:grid-cols-[7fr_3fr] gap-6">
                <Input 
                  label="Nombre completo" 
                  value={nombre} 
                  onChange={handleNombreChange} 
                  required 
                  placeholder="Nombre completo" 
                  className="bg-slate-800 text-white border-gray-600 w-full md:col-span-1" 
                />
                <div className="md:col-span-1">
                  <label className="block text-gray-200 font-semibold mb-2 text-sm sm:text-base">Fecha de ingreso</label>
                  <DatePicker
                    selected={fechaIngreso}
                    onChange={initialData ? undefined : setFechaIngreso}
                    dateFormat="dd/MM/yyyy"
                    className="w-full bg-slate-800 text-white border border-gray-600 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400"
                    calendarClassName="bg-slate-900 text-white border border-gray-700 rounded-lg shadow-xl"
                    popperClassName="z-50"
                    placeholderText="dd/mm/aaaa"
                    showPopperArrow={false}
                    locale="es"
                    disabled={!!initialData}
                  />
                </div>
                {/* Identificación (como en la imagen) */}
                <div className="md:col-span-2">
                  <label className="block text-gray-200 font-semibold mb-2 text-sm sm:text-base">Identificación</label>
                  <div className="flex w-full items-center">
                    <button
                      type="button"
                      onClick={() => setTipoIdentificacion(tipoIdentificacion === "V-" ? "E-" : "V-")}
                      className="bg-slate-800 text-white border border-gray-600 border-r-0 rounded-l-lg h-12 px-4 text-base leading-none font-medium flex items-center justify-center focus:outline-none hover:bg-slate-700 transition-colors duration-200"
                      tabIndex={-1}
                    >
                      {tipoIdentificacion === "V-" ? "V" : "E"}
                    </button>
                    <input
                      type="text"
                      value={identificacion}
                      onChange={handleIdentificacionChange}
                      required
                      placeholder="Ej: 12.345.678"
                      className="bg-slate-800 text-white border border-gray-600 border-l-0 rounded-none rounded-r-lg h-12 px-4 text-base leading-none flex-1 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      maxLength={15}
                      style={{ minWidth: 0 }}
                    />
                  </div>
                </div>
              </div>
              {/* Cargo fuera del grid para ocupar todo el ancho */}
              <Input 
                label="Cargo" 
                value={cargo} 
                onChange={e => setCargo(e.target.value)} 
                required 
                placeholder="Cargo" 
                className="bg-slate-800 text-white border-gray-600 w-full" 
              />
            {/* Nuevo campo: registrado en el seguro social */}
            <div className="flex items-center mt-4">
              <Checkbox
                checked={registradoSeguro}
                onChange={setRegistradoSeguro}
                label="Registrado en el seguro social"
                labelClassName="text-gray-200 font-semibold"
              />
            </div>
            </div>

            {/* Configuración de sueldo */}
            <div className="bg-slate-800/50 rounded-lg p-4 space-y-4">
              <Checkbox
                checked={igualEmpresa}
                onChange={setIgualEmpresa}
                label="¿Igual que la empresa?"
                labelClassName="text-gray-200 font-semibold"
              />
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="relative">
                  <Input 
                    label="Sueldo base (.Bs)" 
                    value={salarioBase} 
                    onChange={e => setSalarioBase(e.target.value)} 
                    required 
                    placeholder="Ej: 1000,00" 
                    className="bg-slate-800 text-white border-gray-600 w-full" 
                    disabled={igualEmpresa} 
                  />
                </div>
                <div className="relative">
                  <Input 
                    label="Bono Alimenticio ($)" 
                    value={bonoAlimenticio} 
                    onChange={e => setBonoAlimenticio(e.target.value)} 
                    required 
                    placeholder="Ej: 200,00" 
                    className="bg-slate-800 text-white border-gray-600 w-full" 
                    disabled={igualEmpresa} 
                  />
                </div>
                <div className="relative">
                  <Input 
                    label="Bono Nocturno (.Bs)" 
                    value={bonoNocturno} 
                    onChange={e => setBonoNocturno(e.target.value)} 
                    required 
                    placeholder="Ej: 150,00" 
                    className="bg-slate-800 text-white border-gray-600 w-full" 
                    disabled={igualEmpresa} 
                  />
                </div>
              </div>
            </div>

            {/* Configuración de fines de semana */}
            {empresaSeleccionada && empresaSeleccionada.weekendWork && (
              <div className="bg-slate-800/50 rounded-lg p-4 space-y-4">
                <Checkbox
                  checked={trabajaFines}
                  onChange={setTrabajaFines}
                  label="¿Trabaja los fines de semana?"
                  labelClassName="text-gray-200 font-semibold"
                />
                
                {trabajaFines && (
                  <div className="flex flex-col sm:flex-row gap-4 ml-8">
                    {empresaSeleccionada.saturday && (
                      <Checkbox
                        checked={sabado}
                        onChange={setSabado}
                        label="Sábado"
                        labelClassName="text-sm text-gray-200"
                      />
                    )}
                    {empresaSeleccionada.sunday && (
                      <Checkbox
                        checked={domingo}
                        onChange={setDomingo}
                        label="Domingo"
                        labelClassName="text-sm text-gray-200"
                      />
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Mensajes de error y éxito */}
            {error && (
              <div className="text-red-400 text-center text-sm font-medium bg-red-900/30 rounded-lg p-3 border border-red-700/30">
                {error}
              </div>
            )}
            {success && (
              <div className="text-green-400 text-center text-sm font-medium bg-green-900/30 rounded-lg p-3 border border-green-700/30">
                {success}
              </div>
            )}

            {/* Botones de acción */}
            <div className="flex flex-col md:flex-row justify-end gap-4 pt-4">
              <Button type="button" onClick={onClose} className="bg-gray-700 text-white hover:bg-gray-600">Cancelar</Button>
              <Button type="submit" className="bg-blue-700 text-white hover:bg-blue-800">{initialData ? 'Actualizar' : 'Registrar'}</Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}; 