import React from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

interface PeriodStepProps {
  startDate: Date | null;
  endDate: Date | null;
  onChange: (dates: [Date | null, Date | null]) => void;
  onContinue: () => void;
}

const PeriodStep: React.FC<PeriodStepProps> = ({ startDate, endDate, onChange, onContinue }) => (
  <div className="flex flex-col gap-8 items-center animate-fade-in-up">
    <label className="block text-gray-200 font-semibold mb-2 text-center text-lg">Selecciona el periodo de nómina</label>
    <div className="w-full flex flex-col items-center">
      <DatePicker
        selectsRange
        startDate={startDate}
        endDate={endDate}
        onChange={onChange}
        dateFormat="dd/MM/yyyy"
        className="w-full bg-slate-900 text-white border border-blue-600 rounded-xl px-6 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-lg shadow-lg transition-all duration-300"
        calendarClassName="bg-slate-900 text-white border border-blue-700 rounded-xl shadow-2xl animate-calendar-pop"
        popperClassName="z-50"
        placeholderText="Selecciona rango de fechas"
        showPopperArrow={false}
        locale="es"
        isClearable={false}
        minDate={new Date('2020-01-01')}
        maxDate={new Date('2100-12-31')}
      />
    </div>
    <button
      className="w-full py-3 px-6 rounded-lg bg-gradient-to-r from-blue-600 via-blue-700 to-blue-800 text-white font-bold text-lg hover:from-blue-700 hover:to-blue-900 transition disabled:opacity-50 shadow-lg mt-2"
      onClick={onContinue}
      disabled={!startDate || !endDate}
    >
      Continuar
    </button>
  </div>
);

export default PeriodStep;
