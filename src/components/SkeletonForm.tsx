import React from "react";

const SkeletonForm: React.FC<{ fields?: number }> = ({ fields = 5 }) => {
  return (
    <div className="w-full max-w-lg mx-auto p-6 bg-slate-900 rounded-xl shadow-lg border border-gray-700 animate-pulse">
      <div className="mb-6 h-6 bg-slate-800 rounded w-1/2" /> {/* Título */}
      {[...Array(fields)].map((_, i) => (
        <div key={i} className="mb-4">
          <div className="h-4 bg-slate-800 rounded w-1/3 mb-2" /> {/* Label */}
          <div className="h-10 bg-slate-700 rounded w-full" /> {/* Input */}
        </div>
      ))}
      <div className="flex gap-4 mt-6">
        <div className="h-10 bg-slate-800 rounded w-1/2" />
        <div className="h-10 bg-slate-800 rounded w-1/2" />
      </div>
    </div>
  );
};

export default SkeletonForm; 