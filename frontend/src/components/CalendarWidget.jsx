import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  addDays,
  addMonths,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  subMonths,
} from 'date-fns';

const EVENT_STYLES = [
  { card: 'bg-[#f5e6ff] text-[#8e35c9] border-[#eed4ff]', dot: 'bg-[#9b35d0]' },
  { card: 'bg-[#dcf8ec] text-[#17966b] border-[#c5efdd]', dot: 'bg-[#18a87a]' },
  { card: 'bg-[#e4f4ff] text-[#2082b8] border-[#ccecff]', dot: 'bg-[#32aee4]' },
  { card: 'bg-[#fff0f6] text-[#c14c7c] border-[#ffd6e5]', dot: 'bg-[#e16491]' },
];

const statusLabel = (status) => (status || 'pending').replace('_', ' ');
const getProjectId = (task) => task.project?._id || task.project || '';

export default function CalendarWidget({ tasks = [], milestones = [] }) {
  const navigate = useNavigate();
  const [month, setMonth] = useState(new Date());
  const [expanded, setExpanded] = useState(false);

  const scheduledEvents = useMemo(() => {
    const taskEvents = tasks
      .filter(task => task.dueDate)
      .map((task, index) => ({
        ...task,
        eventDate: new Date(task.dueDate),
        style: EVENT_STYLES[index % EVENT_STYLES.length],
        time: `${8 + (index % 5)}:00 - ${9 + (index % 5)}:00`,
      }));

    const milestoneEvents = milestones
      .filter(milestone => milestone.date)
      .map((milestone, index) => ({
        _id: milestone._id || `milestone-${index}`,
        title: milestone.title || milestone.name || 'Milestone',
        description: milestone.description || 'Project milestone',
        dueDate: milestone.date,
        eventDate: new Date(milestone.date),
        status: 'review',
        type: 'Milestone',
        style: EVENT_STYLES[(index + taskEvents.length) % EVENT_STYLES.length],
        time: milestone.time || '10:00 - 11:00',
        project: milestone.project,
      }));

    return [...taskEvents, ...milestoneEvents].sort((a, b) => a.eventDate - b.eventDate);
  }, [tasks, milestones]);

  const visibleDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(month), { weekStartsOn: 0 });
    const end = endOfWeek(endOfMonth(month), { weekStartsOn: 0 });
    const days = [];
    let cursor = start;
    while (cursor <= end) {
      days.push(cursor);
      cursor = addDays(cursor, 1);
    }
    return days;
  }, [month]);

  const upcomingEvents = scheduledEvents
    .filter(event => event.eventDate >= startOfMonth(month) && event.eventDate <= endOfMonth(month))
    .slice(0, 5);

  const goToTask = (task) => {
    const params = new URLSearchParams();
    if (task.status) params.set('status', task.status);
    if (task._id) params.set('task', task._id);
    const projectId = getProjectId(task);
    if (projectId) params.set('project', projectId);
    navigate(`/intern/projects?${params.toString()}`);
  };

  const MonthCalendar = ({ large = false }) => (
    <div className="bg-white rounded-2xl border border-[#dfe5f7] overflow-hidden">
      <div className="grid grid-cols-7 bg-[#f4f6ff] border-b border-[#dfe5f7]">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className={`${large ? 'py-3' : 'py-2'} text-center text-[10px] font-black text-[#5e56b5]`}>
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {visibleDays.map(day => {
          const dayEvents = scheduledEvents.filter(event => isSameDay(event.eventDate, day));
          const isCurrentMonth = isSameMonth(day, month);
          return (
            <div
              key={day.toISOString()}
              className={`${large ? 'min-h-[88px] p-3' : 'min-h-[58px] p-2'} border-r border-b border-[#e7ebf7] last:border-r-0 ${
                isCurrentMonth ? 'bg-white' : 'bg-[#fafbff] text-[#aeb7ce]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`${large ? 'text-[12px]' : 'text-[10px]'} font-black ${isCurrentMonth ? 'text-[#08133c]' : 'text-[#aeb7ce]'}`}>
                  {format(day, 'd')}
                </span>
                {isSameDay(day, new Date()) && (
                  <span className="w-6 h-6 rounded-full bg-[#5a45df] text-white text-[10px] font-black flex items-center justify-center">
                    {format(day, 'd')}
                  </span>
                )}
              </div>

              <div className="mt-2 space-y-1">
                {dayEvents.slice(0, large ? 3 : 1).map(event => (
                  <button
                    key={event._id}
                    type="button"
                    onClick={() => goToTask(event)}
                    className={`block w-full text-left rounded-md border px-1.5 py-1 ${event.style.card} hover:brightness-95 transition-all`}
                  >
                    <p className={`${large ? 'text-[10px]' : 'text-[8px]'} font-black truncate`}>
                      {event.title}
                    </p>
                    <p className={`${large ? 'text-[9px]' : 'text-[7px]'} font-bold opacity-80 truncate`}>
                      {event.time}
                    </p>
                  </button>
                ))}
                {dayEvents.length > (large ? 3 : 1) && (
                  <span className="text-[8px] font-black text-[#5a45df]">+{dayEvents.length - (large ? 3 : 1)} more</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const CalendarHeader = () => (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-2">
        <h2 className="text-sm font-black text-[#08133c]">{format(month, 'MMMM yyyy')}</h2>
        <button type="button" onClick={() => setMonth(prev => subMonths(prev, 1))} className="w-6 h-6 rounded-full text-[#5a45df] hover:bg-[#f1efff]">
          <span className="material-symbols-outlined text-[16px]">chevron_left</span>
        </button>
        <button type="button" onClick={() => setMonth(prev => addMonths(prev, 1))} className="w-6 h-6 rounded-full text-[#5a45df] hover:bg-[#f1efff]">
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
        </button>
      </div>
      <div className="bg-[#f2f3ff] rounded-lg p-1 flex items-center gap-1">
        {['Day', 'Week', 'Month'].map(item => (
          <span key={item} className={`px-3 py-1.5 rounded-md text-[10px] font-bold ${item === 'Week' ? 'bg-[#5a45df] text-white' : 'text-[#5e56b5]'}`}>
            {item}
          </span>
        ))}
      </div>
    </div>
  );

  const EventDetails = ({ compact = false }) => (
    <div className="space-y-4">
      {upcomingEvents.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#edf1fb] p-5 text-center">
          <p className="text-xs font-black text-[#8492bd]">No upcoming events this month</p>
        </div>
      ) : (
        upcomingEvents.map(event => (
          <button
            key={event._id}
            type="button"
            onClick={() => goToTask(event)}
            className={`w-full bg-white rounded-2xl border border-[#edf1fb] text-left hover:border-[#b9a8ff] hover:shadow-md transition-all ${compact ? 'p-3' : 'p-5'}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-3">
                  <span className={`w-2 h-2 rounded-full ${event.style.dot}`} />
                  <p className="text-[11px] font-bold text-[#08133c]">
                    {format(event.eventDate, 'MMM d, yyyy')} - {event.time}
                  </p>
                </div>
                <p className="text-sm font-black text-[#08133c] truncate">{event.title}</p>
                <p className="text-[11px] text-[#536389] mt-2 line-clamp-2">
                  {event.description || `${statusLabel(event.status)} task in ${event.project?.name || 'assigned work'}`}
                </p>
                <p className="text-[10px] font-black text-[#5a45df] uppercase mt-3">
                  {statusLabel(event.status)} • {event.type}
                </p>
              </div>
              <span className="material-symbols-outlined text-[#8492bd] text-[18px]">more_horiz</span>
            </div>
          </button>
        ))
      )}
    </div>
  );

  return (
    <>
      <div className="relative bg-white/90 rounded-3xl border border-white shadow-[0_18px_45px_rgba(66,82,165,0.10)] p-5 h-full flex flex-col">
        <CalendarHeader />
        <MonthCalendar />

        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="absolute right-4 bottom-4 w-9 h-9 rounded-full bg-gradient-to-r from-[#6846f8] to-[#28a8f4] text-white flex items-center justify-center shadow-[0_12px_24px_rgba(74,90,230,0.28)] hover:scale-105 transition-transform"
          title="Expand calendar"
          aria-label="Expand calendar"
        >
          <span className="material-symbols-outlined text-[18px]">open_in_full</span>
        </button>
      </div>

      {expanded && (
        <div className="fixed inset-0 z-[80] bg-white/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative w-full max-w-6xl max-h-[92vh] overflow-auto custom-scrollbar rounded-3xl bg-gradient-to-br from-[#f8fbff] to-white p-8 shadow-2xl">
            <button
              type="button"
              onClick={() => setExpanded(false)}
              className="absolute right-6 top-6 w-10 h-10 rounded-full bg-white text-[#22376e] flex items-center justify-center border border-[#e4e9f8] shadow-sm hover:bg-[#f2f6ff] transition-colors"
              title="Close calendar"
              aria-label="Close calendar"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-[0.9fr_1.35fr] gap-8 items-start">
              <div className="pt-6">
                <h2 className="text-2xl font-black text-[#08133c]">Upcoming Events</h2>
                <p className="text-sm font-medium text-[#536389] mt-2">Don&apos;t miss schedule</p>
                <div className="mt-8">
                  <EventDetails />
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 shadow-[0_18px_45px_rgba(66,82,165,0.08)] border border-[#edf1fb]">
                <CalendarHeader />
                <MonthCalendar large />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
