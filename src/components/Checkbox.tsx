import React from 'react';

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
  className?: string;
  labelClassName?: string;
}

export const Checkbox: React.FC<CheckboxProps> = ({ 
  checked, 
  onChange, 
  disabled = false, 
  label, 
  className = '',
  labelClassName = ''
}) => {
  return (
    <label className={`checkbox-container flex items-center gap-3 cursor-pointer select-none ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}>
      <div className="relative">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          disabled={disabled}
          className="sr-only"
        />
        <div className={`
          checkbox-box w-5 h-5 border-2 rounded-md transition-all duration-300 ease-in-out relative
          ${checked 
            ? 'bg-blue-600 border-blue-600 shadow-lg shadow-blue-600/30 scale-105' 
            : 'bg-slate-800 border-gray-500 hover:border-blue-400 hover:bg-slate-700'
          }
          ${disabled ? 'opacity-50' : ''}
        `}>
          {checked && (
            <svg
              className="w-3 h-3 text-white absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 animate-in fade-in-0 zoom-in-50 duration-200"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth="3"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
              />
            </svg>
          )}
        </div>
      </div>
      {label && (
        <span className={`text-sm sm:text-base ${labelClassName}`}>
          {label}
        </span>
      )}
    </label>
  );
}; 