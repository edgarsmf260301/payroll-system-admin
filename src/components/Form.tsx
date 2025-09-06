import React from 'react';

interface FormProps {
  title: string;
  children: React.ReactNode;
}

export const Form: React.FC<FormProps> = ({ title, children }) => (
  <form className="bg-white p-6 rounded shadow-md">
    <h2 className="text-xl font-semibold mb-4">{title}</h2>
    {children}
  </form>
);
