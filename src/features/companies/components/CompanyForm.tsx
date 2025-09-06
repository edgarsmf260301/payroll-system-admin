"use client";
import React, { useState } from "react";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { Checkbox } from "@/components/Checkbox";

interface CompanyFormProps {
  onClose: () => void;
  onSuccess: () => void;
  initialData?: {
    _id: string;
    name: string;
    rif: string;
    baseSalary: string;
    foodBonus: string;
    nightBonus: string;
    weekendWork: boolean;
    saturday: boolean;
    sunday: boolean;
  };
}

export const CompanyForm: React.FC<CompanyFormProps> = ({ onClose, onSuccess, initialData }) => {
  const modalRef = React.useRef<HTMLDivElement>(null);
  const [nombre, setNombre] = useState(initialData?.name || "");
  const [rif, setRif] = useState(initialData?.rif || "J-");
  const [salarioBase, setSalarioBase] = useState(initialData?.baseSalary || "");
  const [bonoAlimenticio, setBonoAlimenticio] = useState(initialData?.foodBonus || "");
  const [bonoNocturno, setBonoNocturno] = useState(initialData?.nightBonus || "");
  const [trabajaFines, setTrabajaFines] = useState(initialData?.weekendWork || false);
  const [sabado, setSabado] = useState(initialData?.saturday || false);
  const [domingo, setDomingo] = useState(initialData?.sunday || false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function handleTrabajaFinesChange(checked: boolean) {
    setTrabajaFines(checked);
    if (!checked) {
      setSabado(false);
      setDomingo(false);
    }
  }

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        onClose();
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [onClose]);

  const validateRif = (value: string) => /^J-\d{7,9}$/.test(value);
  const validateDecimal = (value: string) => /^\d{1,6}(,\d{1,2})?$/.test(value);
  const limitDecimals = (value: string) => {
    const match = value.match(/^(\d{0,6})(,\d{0,2})?/);
    return match ? (match[1] || "") + (match[2] || "") : "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!nombre) return setError("El nombre es obligatorio.");
    if (!validateRif(rif)) return setError("El RIF debe tener el formato J-12345678-9");
    if (!validateDecimal(salarioBase)) return setError("Salario base inválido. Usa coma para decimales.");
    if (!validateDecimal(bonoAlimenticio)) return setError("Bono alimenticio inválido. Usa coma para decimales.");
    if (!validateDecimal(bonoNocturno)) return setError("Bono nocturno inválido. Usa coma para decimales.");
    if (trabajaFines && !sabado && !domingo) return setError("Selecciona al menos un día si trabaja fines de semana.");
    const res = await fetch("/api/companies", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        name: nombre, 
        rif, 
        baseSalary: salarioBase, 
        foodBonus: bonoAlimenticio, 
        nightBonus: bonoNocturno, 
        weekendWork: trabajaFines, 
        saturday: sabado, 
        sunday: domingo 
      })
    });
    if (res.ok) {
      setSuccess("¡Empresa registrada correctamente!");
      setTimeout(() => {
        setSuccess("");
        onSuccess();
        onClose();
      }, 1200);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" style={{ backdropFilter: 'blur(2px)' }}>
      <div ref={modalRef} className="relative w-full max-w-2xl mx-auto bg-slate-900 rounded-2xl shadow-2xl border border-slate-800 p-6 sm:p-10">
        {/* Botón X para cerrar */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          className="absolute top-4 right-4 text-gray-400 hover:text-white text-2xl font-bold focus:outline-none"
        >
          ×
        </button>
        <h2 className="text-2xl sm:text-3xl font-bold text-white mb-8 text-center tracking-tight">{initialData ? 'Editar Empresa' : 'Registrar Empresa'}</h2>
        <div className="max-h-[70vh] sm:max-h-[75vh] md:max-h-[80vh] overflow-y-auto form-scroll-container">
          <div className="p-4 sm:p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Nombre de la Empresa"
                  value={nombre}
                  onChange={e => setNombre(e.target.value)}
                  required
                  placeholder="Nombre"
                  className="bg-slate-800 text-white border-gray-600 w-full"
                />
                <Input
                  label="RIF"
                  value={rif}
                  onChange={e => {
                    const value = e.target.value;
                    if (value.startsWith("J-")) {
                      const cleanValue = value.replace(/[^J-\d]/g, "").slice(0, 12);
                      setRif(cleanValue);
                    } else if (value === "") {
                      setRif("J-");
                    }
                  }}
                  required
                  placeholder="J-12345678-9"
                  className="bg-slate-800 text-white border-gray-600 w-full"
                />
                <Input
                  label={<span>Salario Base (.Bs)</span>}
                  value={salarioBase}
                  onChange={e => setSalarioBase(limitDecimals(e.target.value.replace(/[^\d,]/g, "")))}
                  required
                  placeholder="Ej: 1000,00"
                  className="bg-slate-800 text-white border-gray-600 w-full"
                />
                <Input
                  label={<span>Bono Alimenticio ($)</span>}
                  value={bonoAlimenticio}
                  onChange={e => setBonoAlimenticio(limitDecimals(e.target.value.replace(/[^\d,]/g, "")))}
                  required
                  placeholder="Ej: 200,00"
                  className="bg-slate-800 text-white border-gray-600 w-full"
                />
                <Input
                  label={<span>Bono Nocturno (.Bs)</span>}
                  value={bonoNocturno}
                  onChange={e => setBonoNocturno(limitDecimals(e.target.value.replace(/[^\d,]/g, "")))}
                  required
                  placeholder="Ej: 150,00"
                  className="bg-slate-800 text-white border-gray-600 w-full sm:col-span-2"
                />
              </div>
              <div className="bg-slate-800/50 rounded-lg p-4 space-y-4">
                <Checkbox
                  checked={trabajaFines}
                  onChange={handleTrabajaFinesChange}
                  label="¿Trabaja fines de semana?"
                  labelClassName="text-gray-200 font-semibold"
                />
                <div className="flex flex-col sm:flex-row gap-4 ml-8">
                  <Checkbox
                    checked={sabado}
                    onChange={setSabado}
                    disabled={!trabajaFines}
                    label="Sábado"
                    labelClassName={`text-sm ${trabajaFines ? 'text-gray-200' : 'text-gray-400'}`}
                  />
                  <Checkbox
                    checked={domingo}
                    onChange={setDomingo}
                    disabled={!trabajaFines}
                    label="Domingo"
                    labelClassName={`text-sm ${trabajaFines ? 'text-gray-200' : 'text-gray-400'}`}
                  />
                </div>
              </div>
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
              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-blue-700 via-blue-600 to-blue-800 hover:from-blue-800 hover:to-blue-900 text-white font-bold py-3 px-4 rounded-lg shadow-lg border border-blue-900 text-lg mt-2"
              >
                {initialData ? "Guardar Cambios" : "Registrar Empresa"}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
