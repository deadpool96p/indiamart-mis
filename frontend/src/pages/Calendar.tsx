import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import type { Event } from '../types';
import { Calendar as BigCalendar, dateFnsLocalizer } from 'react-big-calendar';
import type { View } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { enUS } from 'date-fns/locale/en-US';
import 'react-big-calendar/lib/css/react-big-calendar.css';

const locales = {
  'en-US': enUS,
}

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
})

export const CalendarView: React.FC = () => {
    const [events, setEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);
    const [view, setView] = useState<View>('month');
    const [date, setDate] = useState(new Date());

    useEffect(() => {
        const fetchEvents = async () => {
            try {
                const data = await api.getEvents();
                setEvents(data);
            } catch (e) {
                console.error("Failed to load events", e);
            } finally {
                setLoading(false);
            }
        };
        fetchEvents();
    }, []);

    const calendarEvents = events.map(e => ({
        ...e,
        start: new Date(e.start),
        end: new Date(e.end)
    }));

    if (loading) return <div className="text-center p-8">Loading calendar...</div>;

    return (
        <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6 h-[800px] flex flex-col fade-in">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Organization Calendar</h1>
            </div>
            
            <div className="flex-1 min-h-0 bg-white dark:bg-gray-800 isolate dark:[&_.rbc-calendar]:text-white dark:[&_.rbc-off-range-bg]:bg-gray-900 dark:[&_.rbc-today]:bg-gray-700 dark:[&_.rbc-header]:border-gray-600 dark:[&_.rbc-month-row]:border-gray-600 dark:[&_.rbc-day-bg]:border-gray-600 dark:[&_.rbc-month-view]:border-gray-600">
                <BigCalendar
                    localizer={localizer}
                    events={calendarEvents}
                    startAccessor="start"
                    endAccessor="end"
                    style={{ height: '100%' }}
                    view={view}
                    onView={(v) => setView(v)}
                    date={date}
                    onNavigate={(d) => setDate(d)}
                    onSelectEvent={(event) => alert(`${event.title}\n\n${event.description || 'No description provided.'}`)}
                    popup
                />
            </div>
        </div>
    );
};

export default CalendarView;
