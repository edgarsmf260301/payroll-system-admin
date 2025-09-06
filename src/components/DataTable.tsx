"use client";
import React from "react";

interface DataTableProps {
  loading: boolean;
  data: any[];
  columns: {
    key: string;
    label: string;
    render?: (item: any) => React.ReactNode;
    responsive?: string; // Tailwind responsive classes
  }[];
  actions?: {
    edit?: (item: any) => void;
    delete?: (item: any) => void;
  };
  emptyMessage?: string;
  loadingMessage?: string;
}

export const DataTable: React.FC<DataTableProps> = ({
  loading,
  data,
  columns,
  actions,
  emptyMessage = "No hay datos registrados.",
  loadingMessage = "Cargando datos..."
}) => {
  return (
    <div className="data-table-container">
      {loading ? (
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead className="data-table-header">
              <tr>
                {columns.map((column) => (
                  <th 
                    key={column.key}
                    className={`data-table-header-cell ${column.responsive || ''}`}
                  >
                    {column.label}
                  </th>
                ))}
                {actions && (
                  <th className="data-table-header-cell-actions"></th>
                )}
              </tr>
            </thead>
            <tbody>
              {[...Array(3)].map((_, rowIdx) => (
                <tr key={rowIdx} className="data-table-row">
                  {columns.map((column, colIdx) => (
                    <td key={colIdx} className={`data-table-cell ${column.responsive || ''}`}>
                      <div className="h-4 w-full rounded bg-slate-700 animate-pulse" style={{ minWidth: 60 }}></div>
                    </td>
                  ))}
                  {actions && (
                    <td className="data-table-cell">
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-slate-700 animate-pulse"></div>
                        <div className="w-8 h-8 rounded-full bg-slate-700 animate-pulse"></div>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : data.length === 0 ? (
        <div className="data-table-empty">
          {emptyMessage}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead className="data-table-header">
              <tr>
                {columns.map((column) => (
                  <th 
                    key={column.key}
                    className={`data-table-header-cell ${column.responsive || ''}`}
                  >
                    {column.label}
                  </th>
                ))}
                {actions && (
                  <th className="data-table-header-cell-actions">
                    {/* Dejar en blanco, sin 'Acciones' */}
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {data.map((item, index) => (
                <tr key={item._id || index} className="data-table-row">
                  {columns.map((column) => (
                    <td 
                      key={column.key}
                      className={`data-table-cell ${column.responsive || ''}`}
                    >
                      {column.render ? column.render(item) : item[column.key]}
                    </td>
                  ))}
                  {actions && (
                    <td className="data-table-cell">
                      <div className="data-table-actions flex items-center justify-center gap-2">
                        {actions.edit && (
                          <button
                            onClick={() => actions.edit!(item)}
                            className="flex items-center justify-center w-8 h-8 rounded-full transition-colors data-table-action-btn data-table-action-btn-edit"
                            title="Editar"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                        )}
                        {actions.delete && (
                          <button
                            onClick={() => actions.delete!(item)}
                            className="flex items-center justify-center w-8 h-8 rounded-full transition-colors data-table-action-btn data-table-action-btn-delete"
                            title="Eliminar"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}; 