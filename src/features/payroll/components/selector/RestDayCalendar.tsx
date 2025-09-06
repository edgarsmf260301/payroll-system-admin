import React from 'react';

interface RestDayCalendarProps {
  startDate: Date;
  endDate: Date;
  restDays: Date[];
  restDayDetails: Record<string, { employees: string[] }>;
  onEdit: (date: Date) => void;
}

const RestDayCalendar: React.FC<RestDayCalendarProps> = ({ startDate, endDate, restDays, restDayDetails, onEdit }) => {
  // Generar todos los días del rango
  const days: Date[] = [];
  let d = new Date(startDate);
  while (d <= endDate) {
    days.push(new Date(d));
    d.setDate(d.getDate() + 1);
  }
  // Agrupar por semanas
  const weeks: (Date | null)[][] = [];
  let week: (Date | null)[] = [];
  days.forEach((date, i) => {
    const dayOfWeek = (date.getDay() + 6) % 7;
    if (week.length === 0 && dayOfWeek !== 0) {
      for (let j = 0; j < dayOfWeek; j++) week.push(null);
    }
    week.push(date);
    if (week.length === 7 || i === days.length - 1) {
      while (week.length < 7) week.push(null);
      weeks.push(week);
      week = [];
    }
  });
  // Permitir seleccionar cualquier día del rango
  return (
    <div className="overflow-x-auto w-full max-w-2xl">
      <table className="w-full border-separate border-spacing-2">
        <thead>
          <tr className="text-blue-300 text-lg">
            <th className="p-2">Lun</th>
            <th className="p-2">Mar</th>
            <th className="p-2">Mié</th>
            <th className="p-2">Jue</th>
            <th className="p-2">Vie</th>
            <th className="p-2">Sáb</th>
            <th className="p-2">Dom</th>
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, i) => (
            <tr key={i}>
              {week.map((date, j) => date ? (
                <td key={j} className="p-1">
                  <button
                    className={`w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold transition-all duration-200
                      ${restDayDetails[date.toISOString().slice(0, 10)]?.employees?.length
                        ? 'bg-green-600 text-white shadow-lg scale-110 border-green-400'
                        : 'bg-slate-900 text-blue-200 hover:bg-blue-700 hover:text-white border-slate-700'}
                    `}
                    onClick={() => onEdit(date)}
                    type="button"
                  >
                    {date.getDate()}
                  </button>
                </td>
              ) : <td key={j} />)}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-gray-400 text-sm mt-2 text-center">Haz clic en cualquier día para asignar empleados que trabajaron ese día de descanso.</p>
    </div>
  );
};

export default RestDayCalendar;
