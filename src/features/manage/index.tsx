import React, { useState } from 'react';
import PayrollSelector from './components/PayrollSelector';

const Manage: React.FC = () => {
  const [selection, setSelection] = useState<{
    type: 'general' | 'employee';
    start: Date;
    end: Date;
  } | null>(null);

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-4">Gestionar</h1>
      {!selection && (
        <PayrollSelector
          onConfirm={(type, start, end) => setSelection({ type, start, end })}
        />
      )}
      {selection && (
        <div className="mt-8 text-white text-center">
          <h2 className="text-2xl font-semibold mb-4">Selección realizada</h2>
          <p className="mb-2">Tipo de nómina: <span className="font-bold">{selection.type === 'general' ? 'General' : 'Por Empleado'}</span></p>
          <p className="mb-2">Desde: <span className="font-bold">{selection.start.toLocaleDateString('es-ES')}</span></p>
          <p className="mb-2">Hasta: <span className="font-bold">{selection.end.toLocaleDateString('es-ES')}</span></p>
          {/* Aquí puedes continuar con la lógica de selección de empleados o generación de nómina */}
        </div>
      )}
    </div>
  );
};

export default Manage;
