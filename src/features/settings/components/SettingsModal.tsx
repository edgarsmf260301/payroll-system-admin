"use client";
import React, { useEffect, useState } from "react";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";

export const SettingsModal: React.FC<{ onCloseAction: () => void }> = ({ onCloseAction }) => {
  const [formRate, setFormRate] = useState<string>("");
  const [inces, setInces] = useState<string>("");
  const [ivss, setIvss] = useState<string>("");
  const [faov, setFaov] = useState<string>("");
  const [socialAssistance, setSocialAssistance] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");
  const [showError, setShowError] = useState(false);
  const [errorFade, setErrorFade] = useState(false);

  useEffect(() => {
    fetch("/api/rate")
      .then(res => res.json())
      .then(data => {
        setFormRate(data.value ?? "");
        setInces(data.inces !== undefined ? String(data.inces) : "");
        setIvss(data.ivss !== undefined ? String(data.ivss) : "");
        setFaov(data.faov !== undefined ? String(data.faov) : "");
        // Mostrar 0 si existe en la base de datos, o string vacío si no existe
        setSocialAssistance(data.socialAssistance !== undefined && data.socialAssistance !== null ? String(data.socialAssistance) : "");
        setLoading(false);
      })
      .catch(() => {
        setError("No se pudo cargar la tasa.");
        setLoading(false);
      });
  }, []);

  const validateRate = (value: string) => {
    if (!value) return "El campo de tasa es obligatorio.";
    if (!/^\d{1,6}(,\d{1,2})?$/.test(value)) return "Usa solo coma para decimales y máximo dos decimales.";
    return "";
  };
  const validateInt = (value: string, label: string) => {
    if (!value) return `El campo ${label} es obligatorio.`;
    if (!/^\d+$/.test(value)) return `El campo ${label} solo permite números enteros.`;
    const num = parseInt(value, 10);
    if (num < 0 || num > 100) return `El campo ${label} debe estar entre 0 y 100.`;
    return "";
  };

  const handleRateChange = (value: string) => {
    if (/^\d{0,6}(,\d{0,2})?$/.test(value)) {
      setFormRate(value);
      setError("");
      setShowError(false);
      setErrorFade(false);
    } else {
      setError("Usa solo coma para decimales y máximo dos decimales.");
      setShowError(true);
      setErrorFade(false);
      setTimeout(() => setErrorFade(true), 2200); 
      setTimeout(() => setShowError(false), 3000); 
    }
  };

  const handleSave = async () => {
    const validationError = validateRate(formRate)
      || validateInt(inces, "INCES")
      || validateInt(ivss, "IVSS")
      || validateInt(faov, "FAOV")
      || (!socialAssistance ? "El campo Ayuda Social es obligatorio." : (!/^\d+$/.test(socialAssistance) ? "Ayuda Social solo permite números enteros." : ""));
    if (validationError) {
      setError(validationError);
      setSuccess("");
      return;
    }
    setError("");
    setSuccess("");
    const res = await fetch("/api/rate", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ value: formRate, inces: inces, ivss: ivss, faov: faov, socialAssistance: socialAssistance })
    });
    if (res.ok) {
      setSuccess("¡Configuración guardada correctamente!");
      setTimeout(() => {
        setSuccess("");
        onCloseAction();
      }, 1200);
    } else {
      setError("Error al guardar.");
    }
  };

  if (loading) return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="bg-slate-900 text-white rounded-xl shadow-2xl p-8 border border-gray-700 text-xl font-semibold">
        Cargando configuración...
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onCloseAction}
        aria-label="Cerrar configuración"
      />
      <div
        className="relative bg-slate-900 rounded-xl shadow-2xl p-8 w-full max-w-md border border-gray-700"
        onClick={e => e.stopPropagation()}
      >
        <button
          className="absolute top-2 right-2 text-gray-400 hover:text-white text-2xl font-bold"
          onClick={onCloseAction}
          aria-label="Cerrar"
        >
          ×
        </button>
        <h2 className="text-2xl font-bold mb-6 text-white text-center">Configuración</h2>
        <form onSubmit={e => { e.preventDefault(); handleSave(); }}>
          <div className="mb-6">
            <div className="grid grid-cols-[auto,1fr] gap-4 items-center mb-4 relative">
              <span className="font-semibold text-gray-200">Tasa <span className="text-xs text-gray-400">.Bs</span></span>
              <div className="relative w-full">
                <Input
                  label=""
                  value={formRate}
                  onChange={e => handleRateChange(e.target.value)}
                  required
                  className="bg-slate-800 text-white border-gray-600 focus:border-blue-500 w-full"
                  labelClassName="hidden"
                  placeholder="Ej: 123,45"
                />
                {showError && error && (
                  <div className="absolute left-1/2 -translate-x-1/2 top-full -mt-3 z-10 flex flex-col items-center pointer-events-none">
                    <div className={`relative bg-red-900/90 text-red-200 text-xs font-semibold rounded-lg px-3 py-2 shadow-lg border border-red-400 min-w-max transition-opacity duration-700 ${errorFade ? 'opacity-0' : 'opacity-100'}`}> 
                      <span className="block whitespace-nowrap">{error}</span>
                      <span className="absolute left-1/2 -top-2.5 -translate-x-1/2 w-3 h-3 flex items-center justify-center">
                        <svg width="12" height="8" viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <polygon points="6,0 12,8 0,8" fill="#7f1d1d" stroke="#f87171" strokeWidth="1" />
                        </svg>
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="grid grid-cols-[auto,1fr] gap-4 items-center mb-4">
              <span className="font-semibold text-gray-200">INCES <span className="text-xs text-gray-400">%</span></span>
              <Input
                label=""
                value={inces}
                onChange={e => setInces(e.target.value.replace(/[^\d]/g, ""))}
                required
                className="bg-slate-800 text-white border-gray-600 focus:border-blue-500 w-full"
                labelClassName="hidden"
                placeholder="Ej: 1"
                maxLength={4}
              />
            </div>
            <div className="grid grid-cols-[auto,1fr] gap-4 items-center mb-4">
              <span className="font-semibold text-gray-200">IVSS <span className="text-xs text-gray-400">%</span></span>
              <Input
                label=""
                value={ivss}
                onChange={e => setIvss(e.target.value.replace(/[^\d]/g, ""))}
                required
                className="bg-slate-800 text-white border-gray-600 focus:border-blue-500 w-full"
                labelClassName="hidden"
                placeholder="Ej: 4"
                maxLength={4}
              />
            </div>
            <div className="grid grid-cols-[auto,1fr] gap-4 items-center mb-4">
              <span className="font-semibold text-gray-200">FAOV <span className="text-xs text-gray-400">%</span></span>
              <Input
                label=""
                value={faov}
                onChange={e => setFaov(e.target.value.replace(/[^\d]/g, ""))}
                required
                className="bg-slate-800 text-white border-gray-600 focus:border-blue-500 w-full"
                labelClassName="hidden"
                placeholder="Ej: 1"
                maxLength={4}
              />
            </div>
            <div className="grid grid-cols-[auto,1fr] gap-4 items-center mb-4">
              <span className="font-semibold text-gray-200">Ayuda Social <span className="text-xs text-gray-400">$</span></span>
              <Input
                label=""
                value={socialAssistance}
                onChange={e => setSocialAssistance(e.target.value.replace(/[^\d]/g, ""))}
                required
                className="bg-slate-800 text-white border-gray-600 focus:border-blue-500 w-full"
                labelClassName="hidden"
                placeholder="Ej: 10"
                maxLength={6}
              />
            </div>
          </div>
          <div className="w-full flex justify-center items-center min-h-[44px] mt-2">
            {success ? (
              <div className="w-full flex items-center justify-center animate-fadeInSuccess">
                <div className="flex items-center gap-2 text-green-400 text-center text-sm font-medium bg-green-900/30 rounded p-2 w-full max-w-xs shadow-lg border border-green-700">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                  <span>{success}</span>
                </div>
              </div>
            ) : (
              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-blue-700 via-blue-600 to-blue-800 hover:from-blue-800 hover:to-blue-900 text-white font-bold py-2.5 rounded-lg shadow-lg transition-all duration-200 border border-blue-900 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2"
              >
                Guardar
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
