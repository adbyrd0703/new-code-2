import React, { useState } from 'react';
import { addMonths, subMonths, addWeeks, subWeeks, addDays, subDays } from 'date-fns';
import { Plus } from 'lucide-react';

import CalendarHeader from '@/components/calendar/CalendarHeader';
import ViewSelector from '@/components/calendar/ViewSelector';
import MonthNavigation from '@/components/calendar/MonthNavigation';
import MonthGrid from '@/components/calendar/MonthGrid';
import DaySessionsList from '@/components/calendar/DaySessionsList';
import WeekView from '@/components/calendar/WeekView';
import DayView from '@/components/calendar/DayView';
import FilterSheet from '@/components/calendar/FilterSheet';

const mockSessions = [
  { id: '1', date: '2025-11-26', time: '10:00', duration: 30, mentorName: 'Sarah Chen', type: '30-min Mentorship', topic: 'Career transition', status: 'upcoming' },
  { id: '2', date: '2025-11-26', time: '14:00', duration: 15, mentorName: 'Michael Torres', type: '15-min Chat', status: 'upcoming' },
  { id: '3', date: '2025-11-28', time: '11:00', duration: 45, mentorName: 'Emily Rodriguez', type: '45-min Mock Interview', status: 'upcoming' },
  { id: '4', date: '2025-11-20', time: '09:00', duration: 30, mentorName: 'David Kim', type: '30-min Mentorship', status: 'completed' },
  { id: '5', date: '2025-11-15', time: '15:00', duration: 30, mentorName: 'Lisa Wang', type: '30-min Mentorship', status: 'completed' },
  { id: '6', date: '2025-12-02', time: '13:00', duration: 30, mentorName: 'Sarah Chen', type: '30-min Mentorship', status: 'upcoming' },
];

export default function MyCalendar() {
  const [activeView, setActiveView] = useState('month');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showFilter, setShowFilter] = useState(false);
  const [filters, setFilters] = useState({
    status: ['upcoming', 'completed'],
    type: [],
  });

  const handlePreviousMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const handleNextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const handlePreviousWeek = () => setCurrentDate(subWeeks(currentDate, 1));
  const handleNextWeek = () => setCurrentDate(addWeeks(currentDate, 1));
  const handlePreviousDay = () => setCurrentDate(subDays(currentDate, 1));
  const handleNextDay = () => setCurrentDate(addDays(currentDate, 1));
  const handleToday = () => {
    setCurrentDate(new Date());
    setSelectedDate(new Date());
  };

  const filteredSessions = mockSessions.filter(session => {
    if (filters.status.length && !filters.status.includes(session.status)) return false;
    if (filters.type.length && !filters.type.includes(session.type.split(' ')[0])) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col pb-24">
      <CalendarHeader 
        onFilterClick={() => setShowFilter(true)}
        onAddClick={() => console.log('Add session')}
      />

      <div className="pt-[60px] flex flex-col flex-1">
        <ViewSelector activeView={activeView} onViewChange={setActiveView} />

        {activeView === 'month' && (
          <>
            <MonthNavigation 
              currentDate={currentDate}
              onPrevious={handlePreviousMonth}
              onNext={handleNextMonth}
              onToday={handleToday}
            />
            <MonthGrid
              currentDate={currentDate}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              sessions={filteredSessions}
            />
            <DaySessionsList
              selectedDate={selectedDate}
              sessions={filteredSessions}
            />
          </>
        )}

        {activeView === 'week' && (
          <>
            <MonthNavigation 
              currentDate={currentDate}
              onPrevious={handlePreviousWeek}
              onNext={handleNextWeek}
              onToday={handleToday}
            />
            <WeekView
              currentDate={currentDate}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              sessions={filteredSessions}
            />
          </>
        )}

        {activeView === 'day' && (
          <DayView
            currentDate={currentDate}
            onPrevious={handlePreviousDay}
            onNext={handleNextDay}
            sessions={filteredSessions}
          />
        )}
      </div>

      {/* FAB */}
      <button 
        className="fixed bottom-24 right-4 w-14 h-14 bg-[#F59E0B] rounded-full shadow-lg shadow-[#F59E0B]/30 flex items-center justify-center z-20"
        onClick={() => console.log('Add session')}
      >
        <Plus className="w-6 h-6 text-white" />
      </button>

      <FilterSheet
        isOpen={showFilter}
        onClose={() => setShowFilter(false)}
        filters={filters}
        onApply={setFilters}
      />
    </div>
  );
}