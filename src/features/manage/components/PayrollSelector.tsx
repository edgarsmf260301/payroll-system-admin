import React, { useState } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

interface PayrollSelectorProps {
  onConfirm: (type: 'general' | 'employee', start: Date, end: Date) => void;
}

const PayrollSelector: React.FC<PayrollSelectorProps> = ({ onConfirm }) => {
  const [type, setType] = useState<'general' | 'employee' | null>(null);
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [step, setStep] = useState(1);

  const handleTypeSelect = (selected: 'general' | 'employee') => {
    setType(selected);
    setStep(2);
  };

  const handleDateChange = (dates: [Date | null, Date | null]) => {
    const [start, end] = dates;
    setStartDate(start);
    setEndDate(end);
  };

  const handleConfirm = () => {
    if (type && startDate && endDate) {
      onConfirm(type, startDate, endDate);
    }
  };

  return (
    <div className="bg-slate-800 rounded-xl p-6 shadow-lg max-w-lg mx-auto mt-8">
      <h2 className="text-xl font-bold text-white mb-6 text-center">Seleccionar tipo de nómina</h2>
      {step === 1 && (
        <div className="flex flex-col gap-4 items-center">
          <button
            className="w-full py-3 px-6 rounded-lg bg-blue-700 text-white font-semibold text-lg hover:bg-blue-800 transition"
            onClick={() => handleTypeSelect('general')}
          >
            Nómina General
          </button>
          <button
            className="w-full py-3 px-6 rounded-lg bg-green-700 text-white font-semibold text-lg hover:bg-green-800 transition"
            onClick={() => handleTypeSelect('employee')}
          >
            Nómina por Empleado
          </button>
        </div>
      )}
      {step === 2 && (
        <div className="flex flex-col gap-6 items-center">
          <div className="w-full">
            <label className="block text-gray-200 font-semibold mb-2 text-center">Selecciona el periodo de nómina</label>
            <DatePicker
              selectsRange
              startDate={startDate}
              endDate={endDate}
              onChange={handleDateChange}
              dateFormat="dd/MM/yyyy"
              className="w-full bg-slate-900 text-white border border-gray-600 rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400"
              calendarClassName="bg-slate-900 text-white border border-gray-700 rounded-lg shadow-xl"
              popperClassName="z-50"
              placeholderText="Selecciona rango de fechas"
              showPopperArrow={false}
              locale="es"
              isClearable={false}
            />
          </div>
          <button
            className="w-full py-3 px-6 rounded-lg bg-blue-600 text-white font-bold text-lg hover:bg-blue-700 transition disabled:opacity-50"
            onClick={handleConfirm}
            disabled={!startDate || !endDate}
          >
            Confirmar
          </button>
        </div>
      )}
    </div>
  );
};

export default PayrollSelector;
