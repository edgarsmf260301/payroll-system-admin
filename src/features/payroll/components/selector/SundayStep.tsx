import React from 'react';

interface SundayStepProps {
  sundays: Date[];
  sundayDetails: Record<string, { worked: boolean; employees: string[] }>;
  onEdit: (date: Date) => void;
  onContinue: () => void;
  editingSunday: Date | null;
  selectedCompany: string;
  HolidayDetailsModal: React.ReactNode;
}

const SundayStep: React.FC<SundayStepProps> = ({ sundays, sundayDetails, onEdit, onContinue, editingSunday, selectedCompany, HolidayDetailsModal }) => (
  <div className="flex flex-col gap-8 items-center animate-fade-in-up">
    <label className="block text-gray-200 font-semibold mb-2 text-center text-lg">Selecciona los domingos trabajados en el rango</label>
    <div className="overflow-x-auto w-full max-w-2xl">
      <table className="w-full border-separate border-spacing-2">
        <thead>
          <tr className="text-blue-300 text-lg">
            <th className="p-2">Domingo</th>
            <th className="p-2">Acción</th>
          </tr>
        </thead>
        <tbody>
          {sundays.map((date, i) => (
            <tr key={i}>
              <td className="p-2 text-center font-bold">{date.toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}</td>
              <td className="p-2 text-center">
                <button
                  className={`px-4 py-2 rounded-lg font-bold ${sundayDetails[date.toISOString().slice(0, 10)]?.worked ? 'bg-green-700 text-white' : 'bg-gray-700 text-gray-300'} transition`}
                  onClick={() => onEdit(date)}
                  type="button"
                >{sundayDetails[date.toISOString().slice(0, 10)]?.worked ? 'Editar' : 'Asignar'}</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    <button
      className="w-full py-3 px-6 rounded-lg bg-gradient-to-r from-purple-600 via-purple-700 to-purple-800 text-white font-bold text-lg hover:from-purple-700 hover:to-purple-900 transition disabled:opacity-50 shadow-lg mt-2"
      onClick={onContinue}
    >
      Continuar a selección de días de descanso trabajados
    </button>
    {editingSunday && selectedCompany && HolidayDetailsModal}
  </div>
);

export default SundayStep;
