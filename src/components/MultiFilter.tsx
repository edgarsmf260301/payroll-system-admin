import React, { useRef, useState } from 'react';
import { Checkbox } from './Checkbox';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

interface FilterOption {
  label: string;
  value: string;
}

interface FilterConfig {
  key: string;
  label: string;
  options: FilterOption[];
  multi?: boolean;
}

interface MultiFilterProps {
  filters: FilterConfig[];
  values: Record<string, string[]>;
  onChange: (key: string, values: string[]) => void;
  onClearAll?: () => void;
  className?: string;
  loading?: boolean;
}

const MultiFilter: React.FC<MultiFilterProps> = ({ filters, values, onChange, onClearAll, className, loading = false }) => {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const fromInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const toInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  // Cerrar dropdown al hacer click fuera
  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (loading) {
    return (
      <div className="w-full h-12 bg-gray-200 rounded animate-pulse mb-4" style={{ minHeight: 48 }} />
    );
  }

  return (
    <div ref={containerRef} className={`flex flex-wrap gap-3 bg-slate-800 rounded-xl p-4 shadow-lg ${className || ''}`}>
      {filters.map(filter => (
        <div key={filter.key} className="flex flex-col min-w-[160px] justify-end">
          <label className="text-gray-300 font-semibold mb-1 text-sm">{filter.label}</label>
          {filter.options.length > 0 ? (
            <div className="relative">
              <button
                type="button"
                className="w-full bg-slate-900 border border-gray-700 rounded-lg px-3 py-2 text-left text-white focus:outline-none focus:ring-2 focus:ring-blue-500 flex items-center justify-between h-10 min-h-[40px] max-h-[40px] overflow-hidden"
                onClick={() => setOpenDropdown(openDropdown === filter.key ? null : filter.key)}
                style={{ minWidth: '160px' }}
              >
                <span className="truncate text-sm block w-full" style={{whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>
                  {values[filter.key]?.length === 1
                    ? `1 seleccionado`
                    : values[filter.key]?.length > 1
                      ? `${values[filter.key].length} seleccionados`
                      : `Seleccionar...`}
                </span>
                <svg className="w-4 h-4 ml-2 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
              </button>
              {/* Dropdown */}
              {openDropdown === filter.key && (
                <div className="absolute z-20 mt-1 w-full bg-slate-900 border border-gray-700 rounded-lg shadow-xl max-h-56 overflow-y-auto">
                  {filter.options.map(opt => (
                    <div key={opt.value} className="flex items-center gap-2 px-3 py-2 hover:bg-slate-700 cursor-pointer text-sm text-white rounded">
                      <Checkbox
                        checked={values[filter.key]?.includes(opt.value) || false}
                        onChange={checked => {
                          const current = values[filter.key] || [];
                          if (checked) {
                            onChange(filter.key, [...current, opt.value]);
                          } else {
                            onChange(filter.key, current.filter(v => v !== opt.value));
                          }
                        }}
                        className="!w-5 !h-5"
                      />
                      <span className="select-none">{opt.label}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            // Rango de fechas
            <div className="flex gap-2 items-center w-full h-full">
              <div className="relative w-full">
                <DatePicker
                  selected={values[filter.key]?.[0] ? new Date(values[filter.key][0]) : undefined}
                  onChange={date => {
                    const v = [date ? date.toISOString().slice(0, 10) : '', values[filter.key]?.[1] || ''];
                    onChange(filter.key, v);
                  }}
                  selectsStart
                  startDate={values[filter.key]?.[0] ? new Date(values[filter.key][0]) : undefined}
                  endDate={values[filter.key]?.[1] ? new Date(values[filter.key][1]) : undefined}
                  dateFormat="dd/MM/yyyy"
                  className="bg-slate-900 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm w-full"
                  placeholderText="Desde"
                  calendarClassName="dark-datepicker"
                />
              </div>
              <span className="text-gray-400 text-xs">a</span>
              <div className="relative w-full">
                <DatePicker
                  selected={values[filter.key]?.[1] ? new Date(values[filter.key][1]) : undefined}
                  onChange={date => {
                    const v = [values[filter.key]?.[0] || '', date ? date.toISOString().slice(0, 10) : ''];
                    onChange(filter.key, v);
                  }}
                  selectsEnd
                  startDate={values[filter.key]?.[0] ? new Date(values[filter.key][0]) : undefined}
                  endDate={values[filter.key]?.[1] ? new Date(values[filter.key][1]) : undefined}
                  minDate={values[filter.key]?.[0] ? new Date(values[filter.key][0]) : undefined}
                  dateFormat="dd/MM/yyyy"
                  className="bg-slate-900 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm w-full"
                  placeholderText="Hasta"
                  calendarClassName="dark-datepicker"
                />
              </div>
            </div>
          )}
        </div>
      ))}
      {onClearAll && (
        <button
          type="button"
          className="ml-auto bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg font-semibold text-sm shadow"
          onClick={onClearAll}
        >
          Limpiar filtros
        </button>
      )}
    </div>
  );
};

export default MultiFilter; 