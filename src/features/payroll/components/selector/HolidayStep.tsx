import React from 'react';
import BigCalendar from './BigCalendar';

interface HolidayStepProps {
  startDate: Date;
  endDate: Date;
  holidays: Date[];
  onToggleHoliday: (date: Date) => void;
  onContinue: () => void;
  editingHoliday: Date | null;
  selectedCompany: string;
  HolidayDetailsModal: React.ReactNode;
}

const HolidayStep: React.FC<HolidayStepProps> = ({ startDate, endDate, holidays, onToggleHoliday, onContinue, editingHoliday, selectedCompany, HolidayDetailsModal }) => (
  <div className="flex flex-col gap-8 items-center animate-fade-in-up">
    <label className="block text-gray-200 font-semibold mb-2 text-center text-lg">Selecciona los días feriados en el rango (opcional)</label>
    <BigCalendar
      startDate={startDate}
      endDate={endDate}
      holidays={holidays}
      onToggleHoliday={onToggleHoliday}
    />
    <button
      className="w-full py-3 px-6 rounded-lg bg-gradient-to-r from-blue-600 via-blue-700 to-blue-800 text-white font-bold text-lg hover:from-blue-700 hover:to-blue-900 transition disabled:opacity-50 shadow-lg mt-2"
      onClick={onContinue}
    >
      Continuar a selección de domingos trabajados
    </button>
    {editingHoliday && selectedCompany && HolidayDetailsModal}
  </div>
);

export default HolidayStep;
