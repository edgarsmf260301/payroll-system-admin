import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: React.ReactNode;
  className?: string;
  labelClassName?: string;
}

export const Input: React.FC<InputProps> = ({ label, className = '', labelClassName = '', ...props }) => (
  <div className="mb-4">
    <label className={`block mb-2 text-sm sm:text-base font-medium ${labelClassName}`}>{label}</label>
    <input
      className={`w-full border rounded-lg px-3 py-3 sm:py-2 outline-none transition-all duration-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent touch-manipulation ${className} ${props.disabled ? 'bg-gray-700 text-gray-400 cursor-not-allowed opacity-70' : ''} ${props.type === 'date' ? 'date-white-icon bg-slate-800 text-white border-gray-600 placeholder-gray-400' : ''}`}
      placeholder={props.type === 'date' ? 'dd/mm/aaaa' : props.placeholder}
      {...props}
    />
    <style jsx global>{`
      input[type="date"].date-white-icon::-webkit-calendar-picker-indicator {
        filter: invert(1);
      }
      input[type="date"].date-white-icon::-webkit-input-placeholder {
        color: #fff;
      }
      input[type="date"].date-white-icon::placeholder {
        color: #fff;
      }
    `}</style>
  </div>
);
