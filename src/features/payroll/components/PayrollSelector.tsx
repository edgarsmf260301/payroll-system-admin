
import BigCalendar from './selector/BigCalendar';

import React, { useState, useEffect } from 'react';
import HolidayDetailsModal from './HolidayDetailsModal';
import CompanyStep from './selector/CompanyStep';
import PeriodStep from './selector/PeriodStep';
import HolidayStep from './selector/HolidayStep';
import SundayStep from './selector/SundayStep';
import RestDayStep from './selector/RestDayStep';

interface CompanyOption {
  label: string;
  value: string;
}

interface PayrollSelectorProps {
  onConfirm: (
    companyId: string,
    start: Date,
    end: Date,
    holidays: Date[],
    holidayDetails: Record<string, { worked: boolean; employees: string[] }>,
    sundays: Date[],
    sundayDetails: Record<string, { worked: boolean; employees: string[] }>,
    restDays: Date[],
    restDayDetails: Record<string, { employees: string[] }>
  ) => void;
}

function PayrollSelector({ onConfirm }: PayrollSelectorProps) {
  const [companies, setCompanies] = React.useState<CompanyOption[]>([]);
  const [selectedCompany, setSelectedCompany] = React.useState<string>('');
  const [startDate, setStartDate] = React.useState<Date | null>(null);
  const [endDate, setEndDate] = React.useState<Date | null>(null);
  const [step, setStep] = React.useState(1);
  const [sundays, setSundays] = React.useState<Date[]>([]);
  const [sundayDetails, setSundayDetails] = React.useState<Record<string, { worked: boolean; employees: string[] }>>({});
  const [editingSunday, setEditingSunday] = React.useState<Date | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [animating, setAnimating] = React.useState(false);
  const [holidays, setHolidays] = React.useState<Date[]>([]);
  const [holidayDetails, setHolidayDetails] = React.useState<Record<string, { worked: boolean; employees: string[] }>>({});
  const [editingHoliday, setEditingHoliday] = React.useState<Date | null>(null);
  const [restDays, setRestDays] = React.useState<Date[]>([]);
  const [restDayDetails, setRestDayDetails] = React.useState<Record<string, { employees: string[] }>>({});
  const [editingRestDay, setEditingRestDay] = React.useState<Date | null>(null);

  React.useEffect(() => {
    const fetchCompanies = async () => {
      setLoading(true);
      const res = await fetch('/api/companies');
      if (res.ok) {
        const data = await res.json();
        setCompanies((data.companies || []).map((c: any) => ({ label: c.name, value: c._id })));
      }
      setLoading(false);
    };
    fetchCompanies();
  }, []);

  const handleCompanySelect = (companyId: string) => {
    setSelectedCompany(companyId);
    setAnimating(true);
    setTimeout(() => {
      setStep(2);
      setAnimating(false);
    }, 400);
  };

  const handleDateChange = (dates: [Date | null, Date | null]) => {
    const [start, end] = dates;
    setStartDate(start);
    setEndDate(end);
  };

  const handleNextToHolidays = () => {
    setStep(3);
    setHolidays([]);
  };

  const handleNextToSundays = () => {
    if (startDate && endDate) {
      const sundaysArr: Date[] = [];
      let d = new Date(startDate);
      while (d <= endDate) {
        if (d.getDay() === 0) sundaysArr.push(new Date(d));
        d.setDate(d.getDate() + 1);
      }
      setSundays(sundaysArr);
    }
    setStep(4);
  };

  const handleNextToRestDays = () => {
    if (startDate && endDate) {
      const restArr: Date[] = [];
      let d = new Date(startDate);
      while (d <= endDate) {
        restArr.push(new Date(d)); // Permitir seleccionar cualquier día del rango
        d.setDate(d.getDate() + 1);
      }
      setRestDays(restArr);
    }
    setStep(5);
  };

  const toggleHoliday = (date: Date) => {
    const exists = holidays.some(d => d.toDateString() === date.toDateString());
    if (exists) {
      setHolidays(holidays.filter(d => d.toDateString() !== date.toDateString()));
      setHolidayDetails(prev => {
        const copy = { ...prev };
        delete copy[date.toISOString().slice(0, 10)];
        return copy;
      });
    } else {
      setEditingHoliday(date);
    }
  };

  const handleSaveHolidayDetails = (worked: boolean, employees: string[]) => {
    if (editingHoliday) {
      setHolidayDetails(prev => ({
        ...prev,
        [editingHoliday.toISOString().slice(0, 10)]: { worked, employees }
      }));
    }
  };

  const toggleSunday = (date: Date) => {
    const exists = sundays.some(d => d.toDateString() === date.toDateString());
    if (exists) {
      setSundays(sundays.filter(d => d.toDateString() !== date.toDateString()));
      setSundayDetails(prev => {
        const copy = { ...prev };
        delete copy[date.toISOString().slice(0, 10)];
        return copy;
      });
    } else {
      setEditingSunday(date);
    }
  };

  const handleSaveSundayDetails = (worked: boolean, employees: string[]) => {
    if (editingSunday) {
      setSundayDetails(prev => ({
        ...prev,
        [editingSunday.toISOString().slice(0, 10)]: { worked, employees }
      }));
    }
  };

  const toggleRestDay = (date: Date) => {
    const exists = restDays.some(d => d.toDateString() === date.toDateString());
    if (exists) {
      setRestDays(restDays.filter(d => d.toDateString() !== date.toDateString()));
      setRestDayDetails(prev => {
        const copy = { ...prev };
        delete copy[date.toISOString().slice(0, 10)];
        return copy;
      });
    } else {
      setEditingRestDay(date);
    }
  };

  const handleSaveRestDayDetails = (employees: string[]) => {
    if (editingRestDay) {
      setRestDayDetails(prev => ({
        ...prev,
        [editingRestDay.toISOString().slice(0, 10)]: { employees }
      }));
    }
  };

  const handleConfirm = () => {
    if (selectedCompany && startDate && endDate) {
      onConfirm(selectedCompany, startDate, endDate, holidays, holidayDetails, sundays, sundayDetails, restDays, restDayDetails);
    }
  };

  return (
    <div className="bg-slate-800 rounded-xl p-6 shadow-lg max-w-lg mx-auto mt-8 transition-all duration-500 animate-fade-in-up">
      <h2 className="text-xl font-bold text-white mb-6 text-center">Gestión de Nómina</h2>
      {step === 1 && (
        <CompanyStep
          companies={companies}
          selectedCompany={selectedCompany}
          loading={loading}
          onSelect={handleCompanySelect}
        />
      )}
      {step === 2 && (
        <PeriodStep
          startDate={startDate}
          endDate={endDate}
          onChange={handleDateChange}
          onContinue={handleNextToHolidays}
        />
      )}

      {step === 3 && startDate && endDate && (
        <HolidayStep
          startDate={startDate}
          endDate={endDate}
          holidays={holidays}
          onToggleHoliday={toggleHoliday}
          onContinue={handleNextToSundays}
          editingHoliday={editingHoliday}
          selectedCompany={selectedCompany}
          HolidayDetailsModal={editingHoliday && selectedCompany ? (
            <HolidayDetailsModal
              date={editingHoliday}
              companyId={selectedCompany}
              onClose={() => setEditingHoliday(null)}
              onSave={(worked, employees) => {
                setHolidays(prev => {
                  const exists = prev.some(d => d.toDateString() === editingHoliday.toDateString());
                  return exists ? prev : [...prev, editingHoliday];
                });
                handleSaveHolidayDetails(worked, employees);
                setEditingHoliday(null);
              }}
            />
          ) : null}
        />
      )}

      {/* Step 4: Sundays selection */}
      {step === 4 && startDate && endDate && (
        <SundayStep
          sundays={sundays}
          sundayDetails={sundayDetails}
          onEdit={setEditingSunday}
          onContinue={handleNextToRestDays}
          editingSunday={editingSunday}
          selectedCompany={selectedCompany}
          HolidayDetailsModal={editingSunday && selectedCompany ? (
            <HolidayDetailsModal
              date={editingSunday}
              companyId={selectedCompany}
              isSunday={true}
              initialEmployees={sundayDetails[editingSunday.toISOString().slice(0, 10)]?.employees || []}
              onClose={() => setEditingSunday(null)}
              onSave={(_worked, employees) => {
                setSundayDetails(prev => ({
                  ...prev,
                  [editingSunday.toISOString().slice(0, 10)]: { worked: true, employees }
                }));
                setEditingSunday(null);
              }}
            />
          ) : null}
        />
      )}
      {step === 5 && startDate && endDate && (
        <RestDayStep
          restDays={restDays}
          restDayDetails={restDayDetails}
          onEdit={setEditingRestDay}
          onConfirm={handleConfirm}
          editingRestDay={editingRestDay}
          selectedCompany={selectedCompany}
          HolidayDetailsModal={editingRestDay && selectedCompany ? (
            <HolidayDetailsModal
              date={editingRestDay}
              companyId={selectedCompany}
              isSunday={false}
              initialEmployees={restDayDetails[editingRestDay.toISOString().slice(0, 10)]?.employees || []}
              forceWorked={true}
              onClose={() => setEditingRestDay(null)}
              onSave={(_worked, employees) => {
                setRestDayDetails(prev => ({
                  ...prev,
                  [editingRestDay.toISOString().slice(0, 10)]: { employees }
                }));
                setEditingRestDay(null);
              }}
            />
          ) : null}
        />
      )}
      <style jsx global>{`
        .animate-fade-in-up {
          animation: fadeInUp 0.5s cubic-bezier(0.4,0,0.2,1);
        }
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(32px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-calendar-pop {
          animation: calendarPop 0.4s cubic-bezier(0.4,0,0.2,1);
        }
        @keyframes calendarPop {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .fixed.inset-0.bg-black\/60.backdrop-blur-sm {
          transition: opacity 0.3s;
        }
      `}</style>
    </div>
  );
}

export default PayrollSelector;
