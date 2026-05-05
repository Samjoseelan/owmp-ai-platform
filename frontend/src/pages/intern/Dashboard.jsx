import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { format, differenceInCalendarDays } from 'date-fns';
import { useAuth } from '../../contexts/AuthContext';
import { announcementsAPI, attendanceAPI, statusAPI, tasksAPI } from '../../api';
import PageWrapper from '../../components/PageWrapper';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import CalendarWidget from '../../components/CalendarWidget';
import toast from 'react-hot-toast';

const TASK_COLUMNS = [
  { key: 'pending', label: 'Pending', accent: 'border-slate-300', icon: 'pending_actions' },
  { key: 'in_progress', label: 'In Progress', accent: 'border-blue-400', icon: 'cyclone' },
  { key: 'review', label: 'Review', accent: 'border-amber-400', icon: 'fact_check' },
  { key: 'done', label: 'Done', accent: 'border-emerald-400', icon: 'task_alt' },
];

function StatWidget({ label, value, icon, trend, color = 'primary' }) {
  const colors = {
    primary: 'bg-primary/5 text-primary border-primary/10',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    amber: 'bg-amber-50 text-amber-600 border-amber-100',
    rose: 'bg-rose-50 text-rose-600 border-rose-100',
    blue: 'bg-blue-50 text-blue-600 border-blue-100',
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-3 shadow-sm flex flex-col justify-between">
      <div className="flex justify-between items-start">
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${colors[color]}`}>
          <span className="material-symbols-outlined text-[18px]">{icon}</span>
        </div>
        {trend && (
          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md ${trend > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
            {trend > 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      <div className="mt-2">
        <p className="text-2xl font-black text-slate-900 leading-none">{value}</p>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">{label}</p>
      </div>
    </div>
  );
}

export default function InternDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);
  const [updates, setUpdates] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [taskRes, statusRes, announcementRes, attendanceRes] = await Promise.all([
        tasksAPI.getAll({ limit: 100 }),
        statusAPI.getAll({ limit: 5 }),
        announcementsAPI.getAll(),
        attendanceAPI.getAll({ limit: 1 })
      ]);

      setTasks(taskRes.data.data || []);
      setUpdates(statusRes.data.data || []);
      setAnnouncements(announcementRes.data.data || []);
      setAttendance(attendanceRes.data.data || []);
    } catch (err) {
      toast.error('Failed to sync workspace');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 60000);
    return () => clearInterval(interval);
  }, []);

  const stats = useMemo(() => {
    const completed = tasks.filter(t => t.status === 'done').length;
    const pendingReviews = tasks.filter(t => t.status === 'review').length;
    const dueToday = tasks.filter(
      t => t.dueDate && format(new Date(t.dueDate), 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')
    ).length;
    const completionRate = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

    return { completed, pendingReviews, dueToday, completionRate };
  }, [tasks]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  return (
    <PageWrapper>
      <div className="flex-1 flex flex-col gap-5 min-h-0">
        
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center shrink-0">
          <div>
            <h1 className="font-headline font-bold text-2xl text-slate-900 tracking-tight">
              {greeting}, {user?.name?.split(' ')[0]}
            </h1>
            <p className="text-slate-500 text-sm mt-0.5">Workspace overview and active operations</p>
          </div>
          <div className="flex items-center gap-3 mt-3 sm:mt-0">
            <button onClick={() => navigate('/intern/status')} className="flex items-center gap-2 bg-white border border-slate-200 px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-all shadow-sm">
              <span className="material-symbols-outlined text-[18px]">edit_note</span> Status Update
            </button>
            <button onClick={() => navigate('/intern/tasks')} className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-primary/90 transition-all shadow-sm shadow-primary/20">
              <span className="material-symbols-outlined text-[18px]">add_task</span> New Task
            </button>
          </div>
        </div>

        {/* Dense Dashboard Content */}
        <div className="flex-1 flex flex-col xl:flex-row gap-5 min-h-0">
          
          {/* Main Workspace Area */}
          <div className="flex-1 flex flex-col gap-5 overflow-y-auto custom-scrollbar pr-1 min-w-0">
            
            {/* Quick Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 shrink-0">
              <StatWidget label="Completion" value={`${stats.completionRate}%`} icon="task_alt" color="emerald" trend={12} />
              <StatWidget label="Due Today" value={stats.dueToday} icon="today" color="blue" />
              <StatWidget label="Reviews" value={stats.pendingReviews} icon="rate_review" color="amber" />
              <StatWidget label="Total Tasks" value={tasks.length} icon="assignment" color="indigo" />
            </div>

            {/* Kanban Preview */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-5 flex flex-col min-h-[350px]">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-[11px] font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-blue-500 text-[16px]">view_kanban</span> Active Sprint Preview
                </h3>
                <button onClick={() => navigate('/intern/tasks')} className="text-[10px] font-bold text-primary hover:underline">View All Tasks</button>
              </div>
              
              <div className="flex-1 grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-4 gap-3 min-h-0">
                {TASK_COLUMNS.map(col => (
                  <div key={col.key} className={`rounded-2xl border bg-slate-50/50 p-3 flex flex-col min-h-0 overflow-hidden ${col.accent}`}>
                    <div className="flex justify-between items-center mb-3 shrink-0">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">{col.icon}</span>
                        {col.label}
                      </span>
                      <span className="bg-white px-2 py-0.5 rounded-full text-[9px] font-bold text-slate-400 shadow-sm">
                        {tasks.filter(t => t.status === col.key).length}
                      </span>
                    </div>
                    <div className="flex-1 space-y-2 overflow-y-auto custom-scrollbar pr-1 min-h-0">
                      {tasks.filter(t => t.status === col.key).slice(0, 3).map(task => (
                        <div key={task._id} className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm cursor-pointer hover:border-primary/30 transition-all shrink-0">
                          <p className="text-[12px] font-bold text-slate-800 leading-snug line-clamp-2">{task.title}</p>
                          <div className="mt-2 flex items-center justify-between">
                            <span className="text-[9px] font-bold text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded uppercase">{task.type}</span>
                            <div className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center text-[8px] font-bold text-slate-400 border border-white">ME</div>
                          </div>
                        </div>
                      ))}
                      {tasks.filter(t => t.status === col.key).length === 0 && (
                        <div className="flex-1 border border-dashed border-slate-200 rounded-xl flex items-center justify-center p-4">
                          <span className="text-[10px] font-medium text-slate-300">Empty</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Suggested Actions */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-5">
              <h3 className="text-[11px] font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-amber-500 text-[16px]">lightbulb</span> Suggested Actions
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[
                  { title: 'Complete Onboarding', desc: 'Finish the mandatory security training modules.', icon: 'security', color: 'bg-blue-50 text-blue-600' },
                  { title: 'Update Skill Profile', desc: 'Add your latest technical achievements to your profile.', icon: 'psychology', color: 'bg-indigo-50 text-indigo-600' },
                  { title: 'Join Sprint Sync', desc: 'Teams are meeting for the daily standup in 15 mins.', icon: 'group', color: 'bg-emerald-50 text-emerald-600' },
                  { title: 'Review Feedback', desc: 'Your PM left comments on your last task submission.', icon: 'chat_bubble', color: 'bg-amber-50 text-amber-600' },
                ].map((action, i) => (
                  <div key={i} className="flex gap-3 p-3 rounded-2xl border border-slate-50 hover:border-primary/20 transition-all cursor-pointer bg-slate-50/30">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${action.color}`}>
                      <span className="material-symbols-outlined text-[20px]">{action.icon}</span>
                    </div>
                    <div>
                      <p className="text-[12px] font-bold text-slate-800">{action.title}</p>
                      <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">{action.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Row: Updates & Calendar */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 shrink-0">
              <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-5">
                <h3 className="text-[11px] font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-emerald-500 text-[16px]">campaign</span> Announcements
                </h3>
                <div className="space-y-3">
                  {announcements.slice(0, 3).map(ann => (
                    <div key={ann._id} className="p-3 bg-slate-50 rounded-2xl border border-slate-100 hover:border-primary/20 transition-all cursor-pointer">
                      <p className="text-xs font-bold text-slate-800 line-clamp-1">{ann.title}</p>
                      <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">{ann.content}</p>
                      <p className="text-[9px] text-slate-400 mt-2 font-medium uppercase tracking-wider">{format(new Date(ann.createdAt), 'MMM d, yyyy')}</p>
                    </div>
                  ))}
                  {announcements.length === 0 && (
                    <p className="text-[11px] text-slate-400 text-center py-6">No active announcements</p>
                  )}
                </div>
              </div>
              <CalendarWidget tasks={tasks} />
            </div>

          </div>

          {/* Right Sidebar Area */}
          <div className="w-full xl:w-72 flex flex-col gap-5 shrink-0 overflow-y-auto custom-scrollbar pr-1">
            
            {/* Attendance Widget */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-5">
              <h3 className="text-[10px] font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-primary text-[16px]">how_to_reg</span> Attendance Today
              </h3>
              <div className="flex items-center gap-4 mb-5">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex flex-col items-center justify-center text-primary border border-primary/20">
                  <span className="text-lg font-black leading-none">{attendance[0]?.status === 'present' ? 'IN' : '--'}</span>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">{attendance[0]?.status ? attendance[0].status.toUpperCase() : 'Not marked'}</p>
                  <p className="text-[10px] text-slate-400 font-medium mt-1">
                    {attendance[0]?.checkIn ? `Since ${attendance[0].checkIn}` : 'Awaiting check-in'}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 p-3 rounded-xl">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Clock In</p>
                  <p className="text-[12px] font-bold text-slate-800 mt-1">{attendance[0]?.checkIn || '--:--'}</p>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Clock Out</p>
                  <p className="text-[12px] font-bold text-slate-800 mt-1">{attendance[0]?.checkOut || '--:--'}</p>
                </div>
              </div>
            </div>

            {/* Team & Mentors */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-5 flex flex-col min-h-0">
              <h3 className="text-[10px] font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-emerald-500 text-[16px]">diversity_3</span> Team & Mentors
              </h3>
              <div className="space-y-4 overflow-y-auto custom-scrollbar pr-1">
                {[
                  { name: 'Sarah Jenkins', role: 'Project Manager', status: 'online' },
                  { name: 'Michael Chen', role: 'Tech Lead', status: 'away' },
                  { name: 'Alex Rivera', role: 'Senior Designer', status: 'busy' },
                  { name: 'Jessica Wong', role: 'Backend Mentor', status: 'online' },
                ].map((member, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="relative">
                      <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-[10px] font-black text-slate-400">
                        {member.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div className={`absolute -right-0.5 -bottom-0.5 w-2.5 h-2.5 rounded-full border-2 border-white ${
                        member.status === 'online' ? 'bg-emerald-500' : member.status === 'away' ? 'bg-amber-400' : 'bg-rose-500'
                      }`} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-slate-800 truncate">{member.name}</p>
                      <p className="text-[9px] text-slate-400 font-medium truncate uppercase tracking-tighter">{member.role}</p>
                    </div>
                  </div>
                ))}
              </div>
              <button className="mt-5 w-full py-2 bg-slate-50 border border-slate-100 rounded-xl text-[10px] font-bold text-slate-600 hover:bg-slate-100 transition-all uppercase tracking-wider">
                Open Team Chat
              </button>
            </div>

            {/* Activity Feed */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-5 flex-1">
              <h3 className="text-[10px] font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-indigo-500 text-[16px]">history</span> Recent Activity
              </h3>
              <div className="space-y-4 relative before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-px before:bg-slate-100">
                {updates.map((update, i) => (
                  <div key={update._id} className="relative z-10 flex gap-3">
                    <div className="w-6 h-6 rounded-full bg-white border-2 border-slate-100 flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[12px] text-slate-400">update</span>
                    </div>
                    <div>
                      <p className="text-[11px] font-bold text-slate-800 leading-tight line-clamp-1">{update.title}</p>
                      <p className="text-[10px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">{update.content}</p>
                      <p className="text-[9px] text-slate-400 mt-1 uppercase tracking-wider">{format(new Date(update.createdAt), 'HH:mm')}</p>
                    </div>
                  </div>
                ))}
                {updates.length === 0 && (
                  <p className="text-[11px] text-slate-400 text-center py-10">No recent activity</p>
                )}
              </div>
            </div>

          </div>

        </div>
      </div>
    </PageWrapper>
  );
}