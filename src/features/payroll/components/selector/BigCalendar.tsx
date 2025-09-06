import React from 'react';

type BigCalendarProps = {
  startDate: Date;
  endDate: Date;
  holidays: Date[];
  onToggleHoliday: (date: Date) => void;
};

const BigCalendar: React.FC<BigCalendarProps> = ({ startDate, endDate, holidays, onToggleHoliday }) => {
  const days: (Date)[] = [];
  let d = new Date(startDate);
  while (d <= endDate) {
    days.push(new Date(d));
    d.setDate(d.getDate() + 1);
  }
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
  const isHoliday = (date: Date) => holidays.some(d => d.toDateString() === date.toDateString());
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
                    className={`w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold transition-all duration-200 ${isHoliday(date) ? 'bg-red-600 text-white shadow-lg scale-110' : 'bg-slate-900 text-blue-200 hover:bg-blue-700 hover:text-white'} border-2 ${isHoliday(date) ? 'border-red-400' : 'border-slate-700'}`}
                    onClick={() => onToggleHoliday(date)}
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
      <div className="mt-2 text-sm text-gray-400 text-center">Haz clic en los días para marcar o desmarcar como feriado.</div>
    </div>
  );
};

export default BigCalendar;
