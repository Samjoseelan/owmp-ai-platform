import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { useAuth } from '../../contexts/AuthContext';
import { announcementsAPI, attendanceAPI, statusAPI, tasksAPI, usersAPI, projectsAPI } from '../../api';
import PageWrapper from '../../components/PageWrapper';
import LoadingSpinner from '../../components/LoadingSpinner';
import CalendarWidget from '../../components/CalendarWidget';
import toast from 'react-hot-toast';

const TASK_COLUMNS = [
  { key: 'pending', label: 'Pending', icon: 'pending_actions', shell: 'from-[#6f48f6] to-[#b08cff]', border: 'border-[#8d6cff]', body: 'bg-[#eee8ff]' },
  { key: 'in_progress', label: 'In Progress', icon: 'cyclone', shell: 'from-[#2466f2] to-[#8eb7ff]', border: 'border-[#5f95ff]', body: 'bg-[#e9f1ff]' },
  { key: 'review', label: 'Review', icon: 'fact_check', shell: 'from-[#ff8b1a] to-[#ffd48a]', border: 'border-[#ffad3d]', body: 'bg-[#fff0d8]' },
  { key: 'done', label: 'Done', icon: 'task_alt', shell: 'from-[#22c982] to-[#8debc9]', border: 'border-[#43d9a1]', body: 'bg-[#ddf8ef]' },
];

const FALLBACK_TEAM = [
  { _id: 'u7', name: 'David Kim', role: 'intern', lastActive: 'Yesterday', presence: 'offline' },
  { _id: 'u5', name: 'Jessica Wong', role: 'intern', lastActive: '1 hour ago', presence: 'away' },
  { _id: 'u8', name: 'Emily Davis', role: 'intern', lastActive: '5 days ago', presence: 'offline' },
  { _id: 'u6', name: 'Alex Rivera', role: 'intern', lastActive: '3 hours ago', presence: 'away' },
];

const normalizeUserId = (id) => {
  if (id === 'u1' || id === 'u-mock-intern') return 'u1';
  if (id === 'u2' || id === 'u-mock-hr') return 'u2';
  if (id === 'u3' || id === 'u-mock-pmo') return 'u3';
  if (id === 'u4' || id === 'u-mock-admin') return 'u4';
  return id;
};

const getMemberId = (member) => normalizeUserId(member?._id || member?.user?._id || member?.user || member);

const getPresence = (member) => {
  let presence = member.presence || 'offline';
  const lastActive = member.lastActive?.toLowerCase() || '';

  if (lastActive.includes('now') || lastActive.includes('min')) {
    const mins = parseInt(lastActive, 10) || 0;
    presence = (lastActive.includes('now') || mins <= 5) ? 'online' : 'away';
  }

  return presence;
};

function StatWidget({ label, value, icon, trend, gradient, accent }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl border border-white/70 p-4 min-h-[112px] shadow-[0_18px_40px_rgba(65,84,170,0.12)] bg-gradient-to-br ${gradient}`}>
      <div className="absolute -right-8 -bottom-8 w-32 h-32 rounded-full bg-white/20" />
      <div className="absolute right-5 bottom-5 h-10 w-24 opacity-70">
        <div className={`absolute bottom-0 left-0 h-3 w-3 rounded-full ${accent}`} />
        <div className={`absolute bottom-2 left-4 h-5 w-5 rounded-full border-4 border-transparent border-t-current ${accent}`} />
        <div className={`absolute bottom-4 left-10 h-6 w-6 rounded-full border-4 border-transparent border-t-current ${accent}`} />
        <div className={`absolute bottom-6 left-[68px] h-8 w-8 rounded-full border-4 border-transparent border-t-current ${accent}`} />
      </div>
      <div className="flex justify-between items-start">
        <div className="w-10 h-10 rounded-full bg-white/70 border border-white flex items-center justify-center shadow-sm">
          <span className={`material-symbols-outlined text-[20px] ${accent}`}>{icon}</span>
        </div>
        {trend && (
          <span className="text-[10px] font-black px-2 py-1 rounded-full bg-white/65 text-emerald-700 border border-white/70">
            {trend > 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      <div className="relative mt-5">
        <p className="text-3xl font-black text-[#08133c] leading-none">{value}</p>
        <p className="text-[10px] font-black text-[#08133c] uppercase mt-1">{label}</p>
      </div>
    </div>
  );
}

export default function InternDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [updates, setUpdates] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [taskRes, userRes, projectRes, statusRes, announcementRes, attendanceRes] = await Promise.all([
        tasksAPI.getAll({ limit: 100 }),
        usersAPI.getAll(),
        projectsAPI.getAll(),
        statusAPI.getAll({ limit: 5 }),
        announcementsAPI.getAll(),
        attendanceAPI.getAll({ limit: 1 })
      ]);

      setTasks(taskRes.data.data || []);
      setUsers(userRes.data.data || []);
      setProjects(projectRes.data.data || []);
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
    const pendingReviews = tasks.filter(t => t.status === 'review').length;
    const dueToday = tasks.filter(
      t => t.dueDate && format(new Date(t.dueDate), 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')
    ).length;
    const completedProjects = projects.filter(project => {
      const status = project.status?.toLowerCase?.() || '';
      return ['completed', 'complete', 'done'].includes(status) || Number(project.progress) >= 100;
    }).length;

    return { completedProjects, dueToday, pendingReviews, totalTasks: tasks.length };
  }, [tasks, projects]);

  const team = useMemo(() => {
    if (!user) return [];

    const myId = normalizeUserId(user._id);
    const userById = new Map(users.map(member => [normalizeUserId(member._id), member]));
    const teammateIds = new Set();
    const internUsers = users.filter(member => member.role === 'intern' && normalizeUserId(member._id) !== myId);

    projects.forEach(project => {
      const memberIds = (project.members || project.team || []).map(getMemberId).filter(Boolean);
      if (!memberIds.includes(myId)) return;

      memberIds.forEach(id => {
        if (id !== myId) teammateIds.add(id);
      });
    });

    const matchedTeammates = Array.from(teammateIds)
      .map(id => userById.get(id))
      .filter(member => member?.role === 'intern')
      .map(member => ({ ...member, presence: getPresence(member) }));

    if (matchedTeammates.length > 0) return matchedTeammates;

    return internUsers.map(member => ({ ...member, presence: getPresence(member) }));
  }, [users, projects, user]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';
  const visibleTeam = team.length > 0 ? team : FALLBACK_TEAM;

  if (loading) return <div className="flex-1 flex items-center justify-center"><LoadingSpinner size="lg" /></div>;

  return (
    <PageWrapper>
      <div className="flex-1 flex flex-col gap-5 min-h-0 text-[#08133c]">
        
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center shrink-0">
          <div>
            <h1 className="font-headline font-black text-2xl text-[#08133c] tracking-tight">
              {greeting}, {user?.name?.split(' ')[0] || 'Intern'}
            </h1>
            <p className="text-[#42527d] text-sm mt-1 font-medium">Workspace overview and active operations</p>
          </div>
          <div className="flex items-center gap-3 mt-3 sm:mt-0">
            <button onClick={() => navigate('/intern/status')} className="flex items-center gap-2 bg-gradient-to-r from-[#6b48f6] to-[#28a8f4] text-white px-5 py-3 rounded-2xl text-sm font-black hover:scale-[1.01] transition-all shadow-[0_16px_32px_rgba(74,90,230,0.28)]">
              <span className="material-symbols-outlined text-[18px]">edit_note</span> Status Update
            </button>
          </div>
        </div>

        {/* Dense Dashboard Content */}
        <div className="flex-1 flex flex-col xl:flex-row gap-5 min-h-0">
          
          {/* Main Workspace Area */}
          <div className="flex-1 flex flex-col gap-5 overflow-y-auto custom-scrollbar pr-1 min-w-0">
            
            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-4 gap-5 shrink-0">
              <StatWidget label="Projects Completed" value={stats.completedProjects} icon="task_alt" gradient="from-[#9eeddf] to-[#77ddc8]" accent="text-emerald-600" />
              <StatWidget label="Due Today" value={stats.dueToday} icon="today" gradient="from-[#b9d2ff] to-[#7faaff]" accent="text-blue-600" />
              <StatWidget label="Reviews" value={stats.pendingReviews} icon="rate_review" gradient="from-[#ffd98e] to-[#ffb75f]" accent="text-orange-600" />
              <StatWidget label="Total Tasks" value={stats.totalTasks} icon="assignment" gradient="from-[#d899ff] to-[#b86cf6]" accent="text-purple-700" />
            </div>

            {/* Kanban Preview */}
            <div className="bg-white/90 rounded-3xl border border-white shadow-[0_18px_45px_rgba(66,82,165,0.10)] p-5 flex flex-col min-h-[350px]">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-[11px] font-black text-[#08133c] uppercase flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#3158ff] text-[17px]">view_kanban</span> Active Sprint Preview
                </h3>
                <button onClick={() => navigate('/intern/projects')} className="text-[11px] font-black text-[#2231ff] hover:underline">View All Projects</button>
              </div>
              
              <div className="flex-1 grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-4 gap-3 min-h-0">
                {TASK_COLUMNS.map(col => (
                  <div key={col.key} className={`rounded-2xl border p-0 flex flex-col min-h-0 overflow-hidden ${col.border} ${col.body}`}>
                    <div className={`flex justify-between items-center px-3 py-3 shrink-0 bg-gradient-to-r ${col.shell}`}>
                      <span className="text-[10px] font-black text-white uppercase flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">{col.icon}</span>
                        {col.label}
                      </span>
                      <span className="bg-white/85 px-2 py-0.5 rounded-full text-[10px] font-black text-[#22376e] shadow-sm">
                        {tasks.filter(t => t.status === col.key).length}
                      </span>
                    </div>
                    <div className="flex-1 space-y-3 overflow-y-auto custom-scrollbar p-3 min-h-0">
                      {tasks.filter(t => t.status === col.key).slice(0, 3).map(task => (
                        <div key={task._id} className="bg-white/90 p-3.5 rounded-xl border border-white shadow-[0_10px_20px_rgba(44,57,118,0.08)] cursor-pointer hover:translate-y-[-1px] transition-all shrink-0">
                          <p className="text-[12px] font-black text-[#08133c] leading-snug line-clamp-2">{task.title}</p>
                          <div className="mt-2 flex items-center justify-between">
                            <span className="text-[9px] font-black text-[#31426f] bg-[#eef4ff] px-1.5 py-0.5 rounded uppercase">{task.type}</span>
                            <div className="w-5 h-5 rounded-full bg-[#eef4ff] flex items-center justify-center text-[8px] font-black text-[#3158d8] border border-white">ME</div>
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
            <div className="bg-white/90 rounded-3xl border border-white shadow-[0_18px_45px_rgba(66,82,165,0.10)] p-5">
              <h3 className="text-[11px] font-black text-[#08133c] uppercase mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-amber-500 text-[16px]">lightbulb</span> Suggested Actions
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[
                  { title: 'Update Project Status', desc: '2 projects need status update', icon: 'assignment', color: 'bg-[#ece0ff] text-[#5238ef]', card: 'from-[#f0ecff] to-[#e9f0ff] border-[#e4dcff]' },
                  { title: 'Review Pending Tasks', desc: '3 tasks waiting for review', icon: 'forum', color: 'bg-[#ffe4da] text-[#ff5a1f]', card: 'from-[#fff0e8] to-[#ffe5ef] border-[#ffd8cc]' },
                  { title: 'Team Standup', desc: 'Daily standup at 10:00 AM', icon: 'groups', color: 'bg-[#e7efff] text-[#235cff]', card: 'from-[#e9f1ff] to-[#e7fbff] border-[#d5e4ff]' },
                  { title: 'Update Skill Profile', desc: 'Add your latest technical achievements to your profile.', icon: 'psychology', color: 'bg-[#eef4ff] text-[#6846f8]', card: 'from-[#f1edff] to-[#fff0fb] border-[#e6dbff]' },
                ].map((action, i) => (
                  <div key={i} className={`flex gap-3 p-4 rounded-2xl border hover:border-[#aebdff] transition-all cursor-pointer bg-gradient-to-r ${action.card} shadow-[0_10px_24px_rgba(66,82,165,0.06)]`}>
                    <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${action.color}`}>
                      <span className="material-symbols-outlined text-[20px]">{action.icon}</span>
                    </div>
                    <div>
                      <p className="text-[13px] font-black text-[#08133c]">{action.title}</p>
                      <p className="text-[11px] text-[#42527d] mt-0.5 leading-relaxed">{action.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Row: Updates & Calendar */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 shrink-0">
              <div className="bg-white rounded-3xl border border-[#efe8ff] shadow-sm p-5">
                <h3 className="text-[11px] font-bold text-[#08133c] uppercase tracking-wider mb-4 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-emerald-500 text-[16px]">campaign</span> Announcements
                </h3>
                <div className="space-y-3">
                  {announcements.slice(0, 3).map((ann, index) => (
                    <div key={ann._id} className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                      index % 3 === 0
                        ? 'bg-gradient-to-r from-[#f0ecff] to-[#eef3ff] border-[#e4dcff] hover:border-[#b9a8ff]'
                        : index % 3 === 1
                          ? 'bg-gradient-to-r from-[#fff0fb] to-[#f0ebff] border-[#f3d7f4] hover:border-[#d798e8]'
                          : 'bg-gradient-to-r from-[#ffeef3] to-[#fff0dc] border-[#f5d5df] hover:border-[#f094aa]'
                    }`}>
                      <p className="text-xs font-bold text-[#08133c] line-clamp-1">{ann.title}</p>
                      <p className="text-[11px] text-[#536389] mt-1 line-clamp-2 leading-relaxed">{ann.content}</p>
                      <p className="text-[9px] text-[#8492bd] mt-2 font-medium uppercase tracking-wider">{format(new Date(ann.createdAt), 'MMM d, yyyy')}</p>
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
            <div className="bg-white/90 rounded-3xl border border-white shadow-[0_18px_45px_rgba(66,82,165,0.10)] p-5">
              <h3 className="text-[10px] font-black text-[#08133c] uppercase mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-[#3158ff] text-[16px]">how_to_reg</span> Attendance Today
              </h3>
              <div className="flex items-center gap-4 mb-5">
                <div className="w-14 h-14 rounded-full bg-[#dfe8ff] flex flex-col items-center justify-center text-[#235cff] border border-white shadow-sm">
                  <span className="text-lg font-black leading-none">{attendance[0]?.status === 'present' ? 'IN' : '--'}</span>
                </div>
                <div>
                  <p className="text-xs font-black text-[#08133c]">{attendance[0]?.status ? attendance[0].status.toUpperCase() : 'Not marked'}</p>
                  <p className="text-[10px] text-[#42527d] font-medium mt-1">
                    {attendance[0]?.checkIn ? `Since ${attendance[0].checkIn}` : 'Awaiting check-in'}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#f2f6ff] p-3 rounded-xl">
                  <p className="text-[9px] font-black text-[#7a87ad] uppercase">Clock In</p>
                  <p className="text-[12px] font-black text-[#08133c] mt-1">{attendance[0]?.checkIn || '--:--'}</p>
                </div>
                <div className="bg-[#f2f6ff] p-3 rounded-xl">
                  <p className="text-[9px] font-black text-[#7a87ad] uppercase">Clock Out</p>
                  <p className="text-[12px] font-black text-[#08133c] mt-1">{attendance[0]?.checkOut || '--:--'}</p>
                </div>
              </div>
            </div>

            {/* Team Section */}
            <div className="bg-white/90 rounded-3xl border border-white shadow-[0_18px_45px_rgba(66,82,165,0.10)] p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-[10px] font-black text-[#08133c] uppercase flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#3158ff] text-[16px]">diversity_3</span> Team
                </h3>
                <span className="text-[9px] font-black text-[#3158d8] bg-[#eef4ff] px-1.5 py-0.5 rounded-md">
                  {visibleTeam.length}
                </span>
              </div>
              <div className="space-y-3 max-h-72 overflow-y-auto custom-scrollbar pr-1">
                {visibleTeam.map((member, i) => (
                  <div key={member._id || i} className="flex items-center justify-between gap-3 rounded-2xl border border-[#e6ecff] bg-gradient-to-br from-white to-[#f8faff] p-2.5 group">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative shrink-0">
                        <div className="w-8 h-8 rounded-full bg-[#eef4ff] border border-white flex items-center justify-center text-[10px] font-black text-[#6b78a8]">
                          {member.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div className={`absolute -right-0.5 -bottom-0.5 w-2.5 h-2.5 rounded-full border-2 border-white ${
                          member.presence === 'online' ? 'bg-emerald-500' : member.presence === 'away' ? 'bg-amber-400' : 'bg-slate-300'
                        }`} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-black text-[#08133c] truncate">{member.name}</p>
                        <p className="text-[9px] text-[#7a87ad] font-medium truncate">
                          {member.presence === 'online' ? 'Present now' : `Not present${member.lastActive ? ` - ${member.lastActive}` : ''}`}
                        </p>
                      </div>
                    </div>
                    <button 
                      onClick={() => navigate(`/intern/messages/${member._id}`)}
                      title={`Message ${member.name}`}
                      aria-label={`Message ${member.name}`}
                      className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-[#6b78a8] hover:bg-[#eef4ff] hover:text-[#3158ff] transition-all shadow-sm"
                    >
                      <span className="material-symbols-outlined text-[16px]">forum</span>
                    </button>
                  </div>
                ))}
              </div>
              <button onClick={() => navigate('/intern/messages')} className="mt-5 w-full py-2 bg-[#f2f6ff] border border-[#e6ecff] rounded-xl text-[10px] font-black text-[#22376e] hover:bg-[#e8efff] transition-all uppercase">
                Open All Chats
              </button>
            </div>

            {/* Activity Feed */}
            <div className="bg-white/90 rounded-3xl border border-white shadow-[0_18px_45px_rgba(66,82,165,0.10)] p-5 flex-1">
              <h3 className="text-[10px] font-black text-[#08133c] uppercase mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-[#3158ff] text-[16px]">history</span> Recent Activity
              </h3>
              <div className="space-y-4 relative before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-px before:bg-[#e3eaff]">
                {updates.map((update, i) => (
                  <div key={update._id} className="relative z-10 flex gap-3">
                    <div className="w-6 h-6 rounded-full bg-white border-2 border-[#e3eaff] flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[12px] text-[#3158ff]">update</span>
                    </div>
                    <div>
                      <p className="text-[11px] font-black text-[#08133c] leading-tight line-clamp-1">{update.title}</p>
                      <p className="text-[10px] text-[#42527d] mt-1 line-clamp-2 leading-relaxed">{update.content}</p>
                      <p className="text-[9px] text-[#6b78a8] mt-1 uppercase">
                        {update.createdAt ? format(new Date(update.createdAt), 'HH:mm') : 'Recently'}
                      </p>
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
