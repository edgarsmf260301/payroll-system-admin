
import React from 'react';
import RestDayCalendar from './RestDayCalendar';

interface RestDayStepProps {
  restDays: Date[];
  restDayDetails: Record<string, { employees: string[] }>;
  onEdit: (date: Date) => void;
  onConfirm: () => void;
  editingRestDay: Date | null;
  selectedCompany: string;
  HolidayDetailsModal: React.ReactNode;
}

const RestDayStep: React.FC<RestDayStepProps> = ({ restDays, restDayDetails, onEdit, onConfirm, editingRestDay, selectedCompany, HolidayDetailsModal }) => {
  // Determinar el rango de fechas
  const startDate = restDays.length > 0 ? restDays[0] : new Date();
  const endDate = restDays.length > 0 ? restDays[restDays.length - 1] : new Date();
  return (
    <div className="flex flex-col gap-8 items-center animate-fade-in-up">
      <label className="block text-gray-200 font-semibold mb-2 text-center text-lg">Selecciona los días de descanso trabajados en el rango</label>
      <RestDayCalendar
        startDate={startDate}
        endDate={endDate}
        restDays={restDays}
        restDayDetails={restDayDetails}
        onEdit={onEdit}
      />
      <button
        className="w-full py-3 px-6 rounded-lg bg-gradient-to-r from-green-600 via-green-700 to-green-800 text-white font-bold text-lg hover:from-green-700 hover:to-green-900 transition disabled:opacity-50 shadow-lg mt-2"
        onClick={onConfirm}
      >
        Finalizar
      </button>
      {editingRestDay && selectedCompany && HolidayDetailsModal}
    </div>
  );
};

export default RestDayStep;
