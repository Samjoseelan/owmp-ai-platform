import { useEffect, useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { tasksAPI, projectsAPI, usersAPI } from '../../api';
import PageWrapper from '../../components/PageWrapper';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import Modal from '../../components/Modal';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const STATUSES = ['pending', 'in_progress', 'review', 'done'];

const STATUS_CONFIG = {
  pending: { label: 'Pending', icon: 'schedule', color: 'text-[#7654f6]', bg: 'bg-[#efe8ff]' },
  in_progress: { label: 'In Progress', icon: 'cyclone', color: 'text-[#2563eb]', bg: 'bg-[#e8f1ff]' },
  review: { label: 'Review', icon: 'fact_check', color: 'text-[#ff8a1f]', bg: 'bg-[#fff0dc]' },
  done: { label: 'Completed', icon: 'check_circle', color: 'text-[#16b87e]', bg: 'bg-[#e2f8ee]' }
};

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
  const lastActive = member.lastActive?.toLowerCase() || '';
  if (lastActive.includes('now')) return 'online';
  if (lastActive.includes('min')) return (parseInt(lastActive, 10) || 0) <= 5 ? 'online' : 'away';
  if (lastActive.includes('hour')) return 'away';
  return member.presence || 'offline';
};

export default function InternProjects() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const statusParam = searchParams.get('status') || '';
  const projectParam = searchParams.get('project') || '';
  const taskParam = searchParams.get('task') || '';
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [view, setView] = useState('list'); // 'list' | 'board'

  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    title: '',
    project: '',
    priority: 'Medium',
    type: 'Development',
    dueDate: format(new Date(), 'yyyy-MM-dd')
  });

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (projectParam) setSelectedProjectId(projectParam);
  }, [projectParam]);

  const load = async () => {
    setLoading(true);
    try {
      const [res, projRes, userRes] = await Promise.all([
        tasksAPI.getAll(),
        projectsAPI.getAll(),
        usersAPI.getAll()
      ]);
      setTasks(res.data.data);
      setProjects(projRes.data.data);
      setUsers(userRes.data.data || []);
      
      // Default to first project if available
      if (projRes.data.data.length > 0 && !selectedProjectId) {
        setSelectedProjectId(projRes.data.data[0]._id);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!form.title || !form.project) return toast.error('Please fill required fields');
    setIsSubmitting(true);
    try {
      const res = await tasksAPI.create(form);
      setTasks(prev => [res.data.data, ...prev]);
      setShowModal(false);
      setForm({
        title: '',
        project: selectedProjectId || '',
        priority: 'Medium',
        type: 'Development',
        dueDate: format(new Date(), 'yyyy-MM-dd')
      });
      toast.success('Task created successfully');
    } catch {
      toast.error('Failed to create task');
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await tasksAPI.updateStatus(id, status);
      setTasks(prev => prev.map(t => t._id === id ? { ...t, status } : t));
      toast.success('Task status updated');
    } catch {
      toast.error('Failed to update status');
    }
  };

  const selectedProject = useMemo(() => 
    projects.find(p => p._id === selectedProjectId), 
    [projects, selectedProjectId]
  );

  const filteredTasks = useMemo(() => {
    return tasks.filter(t => {
      const matchSearch = t.title.toLowerCase().includes(search.toLowerCase()) || 
                          t.type.toLowerCase().includes(search.toLowerCase());
      const matchProject = !selectedProjectId || t.project?._id === selectedProjectId || t.project === selectedProjectId;
      const matchStatus = !statusParam || t.status === statusParam;
      return matchSearch && matchProject && matchStatus;
    });
  }, [tasks, search, selectedProjectId, statusParam]);

  const selectedProjectTeam = useMemo(() => {
    if (!selectedProject) return [];

    const userById = new Map(users.map(user => [normalizeUserId(user._id), user]));
    const memberIds = (selectedProject.members || selectedProject.team || []).map(getMemberId).filter(Boolean);
    const projectName = selectedProject.name?.toLowerCase() || '';
    const internUsers = users.filter(user => user.role === 'intern');

    const membersById = memberIds
      .map(id => userById.get(id))
      .filter(member => member?.role === 'intern')
      .map(member => ({ ...member, presence: getPresence(member) }));

    if (membersById.length > 0) return membersById;

    const membersByProjectName = internUsers.filter(user => (
      user.projects || []
    ).some(name => {
      const userProjectName = name.toLowerCase();
      return projectName.includes(userProjectName) || userProjectName.includes(projectName);
    }));

    const fallbackMembers = membersByProjectName.length > 0 ? membersByProjectName : internUsers;

    return fallbackMembers.map(member => ({ ...member, presence: getPresence(member) }));
  }, [selectedProject, users]);

  const visibleProjectTeam = selectedProjectTeam.length > 0 ? selectedProjectTeam : FALLBACK_TEAM;

  const groupedTasks = useMemo(() => {
    const groups = {
      done: [],
      in_progress: [],
      review: [],
      pending: []
    };
    filteredTasks.forEach(t => {
      if (groups[t.status]) groups[t.status].push(t);
      else groups.pending.push(t);
    });
    return groups;
  }, [filteredTasks]);

  return (
    <PageWrapper>
      <div className="flex-1 flex flex-col gap-5 min-h-0">
        
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center shrink-0">
          <div>
            <h1 className="font-headline font-bold text-2xl text-[#08133c] tracking-tight">Project Workspace</h1>
            <p className="text-[#536389] text-sm mt-0.5">
              {selectedProject ? `Managing ${selectedProject.name}` : 'Select a project to view tasks'}
            </p>
          </div>
          <div className="flex items-center gap-3 mt-3 sm:mt-0">
            <div className="bg-white border border-[#e5ecff] rounded-xl p-1 flex shadow-sm">
              <button onClick={() => setView('list')} className={`px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 transition-all ${view === 'list' ? 'bg-[#eef7ff] text-[#229fdd]' : 'text-[#6b78a8] hover:text-[#229fdd]'}`}>
                <span className="material-symbols-outlined text-[14px]">format_list_bulleted</span> List
              </button>
              <button onClick={() => setView('board')} className={`px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 transition-all ${view === 'board' ? 'bg-[#eef7ff] text-[#229fdd]' : 'text-[#6b78a8] hover:text-[#229fdd]'}`}>
                <span className="material-symbols-outlined text-[14px]">view_kanban</span> Board
              </button>
            </div>
            <button onClick={() => setShowModal(true)} className="flex items-center gap-2 bg-gradient-to-r from-[#6a45f2] to-[#2daee8] text-white px-4 py-2 rounded-xl text-sm font-semibold hover:scale-[1.01] transition-all shadow-[0_14px_28px_rgba(74,90,230,0.24)]">
              <span className="material-symbols-outlined text-[18px]">add</span> New Task
            </button>
          </div>
        </div>

        {/* Workspace Content */}
        <div className="flex-1 flex gap-5 min-h-0">
          
          {/* Left Navigation Pane - Projects List */}
          <div className="w-64 flex flex-col gap-5 shrink-0 overflow-y-auto custom-scrollbar">
            <div className="bg-white rounded-3xl border border-[#eef3ff] shadow-[0_18px_45px_rgba(66,82,165,0.08)] p-4">
              <div className="flex items-center justify-between mb-2 px-2">
                <h3 className="text-[10px] font-bold text-[#9aa6c4] uppercase tracking-wider">PROJECTS</h3>
                <div className="flex gap-2">
                  <span className="text-[9px] font-bold text-[#229fdd] bg-[#eef9ff] px-1.5 py-0.5 rounded-md" title="Active">
                    {projects.filter(p => p.status === 'active').length} Active
                  </span>
                  <span className="text-[9px] font-bold text-[#9aa6c4] bg-[#f3f6fb] px-1.5 py-0.5 rounded-md" title="Total">
                    {projects.length} Total
                  </span>
                </div>
              </div>
              <p className="text-[11px] text-[#536389] font-medium px-2 mb-4">Assigned to you</p>
              
              <div className="space-y-1">
                {projects.map((p) => (
                  <button 
                    key={p._id} 
                    onClick={() => setSelectedProjectId(p._id)}
                    className={`w-full text-left group px-3 py-2.5 rounded-2xl transition-all ${
                      selectedProjectId === p._id ? 'bg-[#eefaff] border border-[#bfeeff]' : 'hover:bg-[#f7fbff] border border-transparent'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className={`text-[12px] font-bold truncate ${selectedProjectId === p._id ? 'text-[#229fdd]' : 'text-[#08133c]'}`}>
                        {p.name}
                      </span>
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        p.status === 'active' ? 'bg-emerald-500' : p.status === 'delayed' ? 'bg-rose-500' : 'bg-slate-300'
                      }`} />
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-[#edf2f8] rounded-full h-1 overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${selectedProjectId === p._id ? 'bg-[#27aee4]' : 'bg-[#cbd5e1]'}`}
                          style={{ width: `${p.progress}%` }}
                        />
                      </div>
                      <span className="text-[9px] font-bold text-[#9aa6c4]">{p.progress}%</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-[#6f48f6] to-[#28a8f4] rounded-3xl p-5 text-white shadow-sm flex-1">
              <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center mb-3">
                <span className="material-symbols-outlined text-white text-xl">insights</span>
              </div>
              <h3 className="text-sm font-bold mb-1">Sprint Insights</h3>
              <p className="text-[11px] text-slate-300 mb-4 leading-relaxed">
                {selectedProject ? `Status for ${selectedProject.name}` : 'Select a project for insights'}
              </p>
              <div className="w-full bg-white/10 rounded-full h-1.5 mb-2">
                <div 
                  className="bg-white h-1.5 rounded-full transition-all duration-500" 
                  style={{ width: `${selectedProject?.progress || 0}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                <span>Progress</span>
                <span className="text-white">{selectedProject?.progress || 0}%</span>
              </div>
            </div>
          </div>

          {/* Main Task Area */}
          <div className="flex-1 flex flex-col bg-white rounded-3xl border border-[#eef3ff] shadow-[0_18px_45px_rgba(66,82,165,0.08)] overflow-hidden min-w-0">
            {/* Top Toolbar */}
            <div className="p-4 border-b border-[#eef3ff] flex items-center gap-3 shrink-0 bg-[#f8fbff]">
              <div className="relative flex-1 max-w-sm">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#9aa6c4] text-sm">search</span>
                <input
                  className="w-full bg-white border border-[#e5ecff] rounded-xl py-2 pl-9 pr-4 text-xs outline-none focus:border-[#9bdfff] focus:ring-2 focus:ring-[#2daee8]/10 transition-all"
                  placeholder="Search tasks in this project..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
            </div>

            {/* Task View Area */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-5 bg-[#f8fbff]/60">
              {loading ? (
                <div className="flex justify-center items-center h-full"><LoadingSpinner size="md" /></div>
              ) : filteredTasks.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center mb-4">
                    <span className="material-symbols-outlined text-slate-300 text-3xl">task</span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-800">No tasks found</h3>
                  <p className="text-xs text-slate-400 mt-1 max-w-[250px]">Try searching for something else or select a different project.</p>
                </div>
              ) : view === 'list' ? (
                <div className="space-y-8">
                  {/* Status Grouped Sections */}
                  {STATUSES.map(status => {
                    const statusTasks = groupedTasks[status];
                    if (statusTasks.length === 0) return null;

                    return (
                      <div key={status} className="space-y-3">
                        <div className="flex items-center gap-2 px-2">
                          <span className={`material-symbols-outlined text-[18px] ${STATUS_CONFIG[status].color}`}>
                            {STATUS_CONFIG[status].icon}
                          </span>
                          <h3 className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                            {STATUS_CONFIG[status].label} ({statusTasks.length})
                          </h3>
                        </div>
                        <div className="space-y-2">
                          {statusTasks.map(task => (
                            <div key={task._id} className={`group bg-white border p-3 rounded-2xl hover:shadow-sm hover:border-[#bfeeff] transition-all flex items-center gap-4 ${
                              taskParam === task._id ? 'border-[#2daee8] ring-4 ring-[#2daee8]/10' : 'border-[#eef3ff]'
                            }`}>
                              <div className={`shrink-0 flex items-center justify-center w-8 h-8 rounded-lg ${task.status === 'done' ? 'bg-[#e2f8ee] text-[#16b87e]' : 'bg-[#f0f5ff] text-[#9aa6c4]'} group-hover:bg-[#eefaff] group-hover:text-[#229fdd] transition-colors cursor-pointer`}>
                                <span className="material-symbols-outlined text-[18px]">
                                  {task.status === 'done' ? 'check_circle' : 'radio_button_unchecked'}
                                </span>
                              </div>
                              
                              <div className="flex-1 min-w-0">
                                <p className={`font-bold text-sm truncate ${task.status === 'done' ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                                  {task.title}
                                </p>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <span className="text-[10px] text-slate-400 font-medium">{task.type}</span>
                                  {task.dueDate && (
                                    <>
                                      <span className="w-0.5 h-0.5 rounded-full bg-slate-300"></span>
                                      <span className="text-[10px] text-slate-400 font-medium">Due {format(new Date(task.dueDate), 'MMM d')}</span>
                                    </>
                                  )}
                                </div>
                              </div>

                              <div className="shrink-0 flex items-center gap-4">
                                <div className="w-24">
                                  <StatusBadge status={task.priority?.toLowerCase()} />
                                </div>
                                <div className="w-32">
                                  <select
                                    className={`w-full text-[11px] font-bold uppercase tracking-wider border rounded-xl px-2 py-1.5 outline-none transition-all cursor-pointer ${
                                      task.status === 'done' ? 'bg-[#e2f8ee] border-[#9ee8c7] text-[#16855f]' :
                                      task.status === 'in_progress' ? 'bg-[#e8f1ff] border-[#bad4ff] text-[#235cff]' :
                                      'bg-white border-[#e5ecff] text-[#536389] hover:border-[#bfeeff]'
                                    }`}
                                    value={task.status}
                                    onChange={e => updateStatus(task._id, e.target.value)}
                                  >
                                    {STATUSES.map(s => <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>)}
                                  </select>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="flex gap-4 h-full overflow-x-auto custom-scrollbar pb-2">
                  {STATUSES.map(status => (
                    <div key={status} className={`w-72 shrink-0 flex flex-col rounded-2xl p-3 border border-white ${STATUS_CONFIG[status].bg}`}>
                      <div className="flex items-center justify-between mb-3 px-1">
                        <div className="flex items-center gap-2">
                          <span className={`material-symbols-outlined text-[16px] ${STATUS_CONFIG[status].color}`}>
                            {STATUS_CONFIG[status].icon}
                          </span>
                          <h3 className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">{STATUS_CONFIG[status].label}</h3>
                        </div>
                        <span className="bg-white text-slate-500 text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                          {groupedTasks[status].length}
                        </span>
                      </div>
                      <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3 pr-1">
                        {groupedTasks[status].map(task => (
                          <div key={task._id} className={`bg-white/90 p-3.5 rounded-xl border shadow-sm cursor-pointer hover:border-[#bfeeff] hover:shadow-md transition-all group ${
                            taskParam === task._id ? 'border-[#2daee8] ring-4 ring-[#2daee8]/10' : 'border-white'
                          }`}>
                            <p className={`font-bold text-[13px] leading-snug mb-3 ${task.status === 'done' ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                              {task.title}
                            </p>
                            <div className="flex items-center justify-between mt-auto">
                              <StatusBadge status={task.priority?.toLowerCase()} />
                              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{task.type}</span>
                            </div>
                          </div>
                        ))}
                        {groupedTasks[status].length === 0 && (
                          <div className="h-24 border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center">
                            <span className="text-xs text-slate-400 font-medium">Empty</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Activity Pane */}
          <div className="w-64 shrink-0 flex flex-col gap-5 overflow-y-auto custom-scrollbar">
            {selectedProject && (
              <div className="bg-white rounded-3xl border border-[#eef3ff] shadow-[0_18px_45px_rgba(66,82,165,0.08)] p-5">
                <h3 className="text-[10px] font-bold text-[#08133c] uppercase tracking-wider mb-4">Project Details</h3>
                <div className="space-y-4">
                  <div>
                    <p className="text-[9px] font-bold text-[#9aa6c4] uppercase tracking-widest mb-1">Description</p>
                    <p className="text-[11px] text-[#42527d] leading-relaxed">{selectedProject.description}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-[9px] font-bold text-[#9aa6c4] uppercase tracking-widest mb-1">Start Date</p>
                      <p className="text-[11px] text-[#08133c] font-bold">{selectedProject.startDate}</p>
                    </div>
                    <div>
                      <p className="text-[9px] font-bold text-[#9aa6c4] uppercase tracking-widest mb-1">Due Date</p>
                      <p className="text-[11px] text-[#08133c] font-bold">{selectedProject.endDate}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {selectedProject && (
              <div className="bg-white rounded-3xl border border-[#eef3ff] shadow-[0_18px_45px_rgba(66,82,165,0.08)] p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-[10px] font-bold text-[#08133c] uppercase tracking-wider flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[#16b87e] text-[15px]">diversity_3</span> Team
                  </h3>
                  <span className="text-[9px] font-bold text-[#6b78a8] bg-[#f2f6ff] px-1.5 py-0.5 rounded-md">
                    {visibleProjectTeam.length}
                  </span>
                </div>

                <div className="space-y-3 max-h-72 overflow-y-auto custom-scrollbar pr-1">
                  {visibleProjectTeam.map(member => (
                      <div key={member._id} className="flex items-center justify-between gap-3 rounded-2xl border border-[#eef3ff] bg-gradient-to-br from-white to-[#f8fbff] p-2.5">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="relative shrink-0">
                            <div className="w-8 h-8 rounded-full bg-[#eef4ff] border border-white flex items-center justify-center text-[10px] font-black text-[#6b78a8]">
                              {member.name.split(' ').map(name => name[0]).join('')}
                            </div>
                            <div className={`absolute -right-0.5 -bottom-0.5 w-2.5 h-2.5 rounded-full border-2 border-white ${
                              member.presence === 'online' ? 'bg-emerald-500' : member.presence === 'away' ? 'bg-amber-400' : 'bg-slate-300'
                            }`} />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[11px] font-bold text-[#08133c] truncate">{member.name}</p>
                            <p className="text-[9px] text-[#8a96b8] font-medium truncate">
                              {member.presence === 'online' ? 'Present now' : `Not present${member.lastActive ? ` - ${member.lastActive}` : ''}`}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => navigate(`/intern/messages/${member._id}`)}
                          title={`Message ${member.name}`}
                          aria-label={`Message ${member.name}`}
                          className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-[#8a96b8] hover:bg-[#eefaff] hover:text-[#229fdd] transition-all shadow-sm shrink-0"
                        >
                          <span className="material-symbols-outlined text-[16px]">forum</span>
                        </button>
                      </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-white rounded-3xl border border-[#eef3ff] shadow-[0_18px_45px_rgba(66,82,165,0.08)] p-4 flex-1">
              <h3 className="text-[10px] font-bold text-[#08133c] uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[#655cff] text-[14px]">history</span> Team Activity
              </h3>
              <div className="relative pl-3 space-y-4 before:absolute before:left-[15px] before:top-2 before:bottom-2 before:w-px before:bg-[#e3eaff]">
                {[
                  { user: 'Sarah PM', action: 'assigned you a task', task: 'Fix login UI', time: '1h ago' },
                  { user: 'You', action: 'completed', task: 'Setup redux store', time: 'Yesterday' }
                ].map((act, i) => (
                  <div key={i} className="relative z-10 flex gap-3">
                    <div className="w-5 h-5 rounded-full bg-[#eef4ff] border-2 border-white flex items-center justify-center shrink-0 shadow-sm mt-0.5">
                      <span className="text-[8px] font-bold text-[#6b78a8]">{act.user[0]}</span>
                    </div>
                    <div>
                      <p className="text-[11px] leading-tight text-[#536389]">
                        <span className="font-bold text-[#08133c]">{act.user}</span> {act.action}
                      </p>
                      <p className="text-[11px] font-bold text-[#229fdd] truncate max-w-[150px]">{act.task}</p>
                      <p className="text-[9px] text-[#8a96b8] mt-0.5">{act.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="New Project Task">
        <form onSubmit={handleCreateTask} className="space-y-5">
            <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Task Title</label>
                <input 
                    type="text" 
                    required
                    placeholder="e.g., Update API documentation"
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm outline-none focus:border-primary transition-all"
                    value={form.title}
                    onChange={e => setForm({...form, title: e.target.value})}
                />
            </div>
            <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Project</label>
                <select 
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm outline-none focus:border-primary transition-all"
                    value={form.project}
                    onChange={e => setForm({...form, project: e.target.value})}
                >
                    <option value="">Select Project</option>
                    {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                </select>
            </div>
            <div className="grid grid-cols-3 gap-4">
                <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Priority</label>
                    <select className="w-full bg-slate-50 border rounded-2xl px-3 py-3 text-xs outline-none focus:border-primary" value={form.priority} onChange={e => setForm({...form, priority: e.target.value})}>
                        <option>Low</option><option>Medium</option><option>High</option>
                    </select>
                </div>
                <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Type</label>
                    <select className="w-full bg-slate-50 border rounded-2xl px-3 py-3 text-xs outline-none focus:border-primary" value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
                        <option>Development</option><option>Design</option><option>Research</option>
                    </select>
                </div>
                <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Due Date</label>
                    <input type="date" required className="w-full bg-slate-50 border rounded-2xl px-3 py-3 text-xs outline-none focus:border-primary" value={form.dueDate} onChange={e => setForm({...form, dueDate: e.target.value})} />
                </div>
            </div>
            <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-6 py-3 rounded-2xl font-bold text-xs uppercase text-slate-500 hover:bg-slate-100">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="flex-1 bg-primary text-white px-6 py-3 rounded-2xl font-bold text-xs uppercase shadow-lg hover:scale-[1.02] disabled:opacity-50">{isSubmitting ? 'Creating...' : 'Create Task'}</button>
            </div>
        </form>
      </Modal>
    </PageWrapper>
  );
}
