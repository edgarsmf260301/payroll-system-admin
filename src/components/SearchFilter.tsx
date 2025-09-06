import React from "react";

interface SearchFilterProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

const SearchFilter: React.FC<SearchFilterProps> = ({ value, onChange, placeholder, className }) => (
  <div className={className || "w-full flex justify-end"}>
    <input
      type="text"
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder || "Buscar..."}
      className="w-full sm:w-80 bg-slate-800 text-white border border-gray-600 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-400"
      aria-label={placeholder || "Buscar"}
    />
  </div>
);

export default SearchFilter; 