import { useEffect, useState, useMemo } from 'react';
import { tasksAPI, usersAPI, projectsAPI } from '../../api';
import PageWrapper from '../../components/PageWrapper';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function PMOTasks() {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('board'); // board or list
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    title: '',
    project: '',
    assignedTo: '',
    priority: 'Medium',
    type: 'Development',
    dueDate: format(new Date(), 'yyyy-MM-dd')
  });

  useEffect(() => {
    Promise.all([
      tasksAPI.getAll(),
      usersAPI.getAll({ role: 'intern' }),
      projectsAPI.getAll()
    ]).then(([t, u, p]) => {
      setTasks(t.data.data);
      setUsers(u.data.data);
      setProjects(p.data.data);
    }).finally(() => setLoading(false));
  }, []);

  const { groupedTasks, stats } = useMemo(() => {
    const grouped = {
        pending: tasks.filter(t => t.status === 'pending' || t.status === 'todo'),
        in_progress: tasks.filter(t => t.status === 'in_progress'),
        review: tasks.filter(t => t.status === 'review'),
        done: tasks.filter(t => t.status === 'done' || t.status === 'completed'),
    };
    
    const today = new Date().toISOString().split('T')[0];
    const overdue = tasks.filter(t => t.dueDate < today && !['done', 'completed'].includes(t.status));
    const recent = tasks.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
    
    const capacity = users.map(u => {
        const assigned = tasks.filter(t => t.assignedTo?._id === u._id && !['done', 'completed'].includes(t.status));
        return { ...u, assignedCount: assigned.length, overload: assigned.length > 4 };
    }).sort((a,b) => b.assignedCount - a.assignedCount);

    return { groupedTasks: grouped, stats: { overdue, recent, capacity } };
  }, [tasks, users]);

  const renderTaskCard = (t) => (
      <div key={t._id} className="bg-white rounded-xl border border-[#e5ecff] shadow-sm hover:shadow-md transition-all p-4">
          <div className="flex justify-between items-start mb-2">
              <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider ${t.priority === 'High' ? 'bg-[#ffdce8] text-[#d9154f]' : t.priority === 'Medium' ? 'bg-[#fff0c7] text-[#b66a00]' : 'bg-[#d7f8e6] text-[#00875f]'}`}>
                  {t.priority}
              </span>
              {t.dueDate < new Date().toISOString().split('T')[0] && !['done', 'completed'].includes(t.status) && (
                  <span className="material-symbols-outlined text-[14px] text-rose-500" title="Overdue">warning</span>
              )}
          </div>
          <h4 className="text-xs font-bold text-[#08133c] mb-1 leading-snug">{t.title}</h4>
          <p className="text-[10px] text-[#536389] truncate mb-3">{t.project?.name || 'No Project'}</p>
          
          <div className="flex items-center justify-between pt-3 border-t border-[#eef3ff]">
              <div className="flex items-center gap-1.5">
                  <div className="w-5 h-5 rounded-full bg-[#eef1ff] flex items-center justify-center text-[9px] font-bold text-[#655cff]">
                      {t.assignedTo?.name ? t.assignedTo.name.charAt(0) : '?'}
                  </div>
                  <span className="text-[10px] font-medium text-[#42527d]">{t.assignedTo?.name?.split(' ')[0] || 'Unassigned'}</span>
              </div>
              <span className="text-[9px] font-bold text-[#8a96b8] uppercase tracking-wider">{format(new Date(t.dueDate), 'MMM d')}</span>
          </div>
      </div>
  );

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!form.title || !form.project || !form.assignedTo) {
        return toast.error('Please fill all required fields');
    }

    setIsSubmitting(true);
    try {
        const res = await tasksAPI.create(form);
        if (res.data.success) {
            const project = projects.find(p => p._id === form.project);
            const assignedTo = users.find(u => u._id === form.assignedTo);
            setTasks(prev => [{
                ...res.data.data,
                status: res.data.data.status || 'pending',
                project: project || res.data.data.project,
                assignedTo: assignedTo || res.data.data.assignedTo,
            }, ...prev]);
            setShowModal(false);
            setForm({
                title: '',
                project: '',
                assignedTo: '',
                priority: 'Medium',
                type: 'Development',
                dueDate: format(new Date(), 'yyyy-MM-dd')
            });
            toast.success('Task assigned successfully');
        }
    } catch (err) {
        toast.error('Failed to assign task');
    } finally {
        setIsSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading Task Engine..." />;

  return (
    <PageWrapper>
      <div className="flex-1 flex flex-col gap-6 min-h-0">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center shrink-0">
          <div>
            <h1 className="font-headline font-bold text-2xl text-[#08133c] tracking-tight">Task Assignment Engine</h1>
            <p className="text-[#536389] text-sm mt-0.5">Manage workflow, assignments, and review bottlenecks</p>
          </div>
          <div className="flex gap-3 mt-3 sm:mt-0 bg-white border border-[#e5ecff] p-1 rounded-xl shadow-sm">
              <button 
                onClick={() => setView('board')} 
                className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1 transition-all ${view === 'board' ? 'bg-[#eef7ff] shadow-sm text-[#229fdd]' : 'text-[#6b78a8] hover:text-[#229fdd]'}`}
              >
                  <span className="material-symbols-outlined text-[16px]">view_column</span> Board
              </button>
              <button 
                onClick={() => setView('list')} 
                className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1 transition-all ${view === 'list' ? 'bg-[#eef7ff] shadow-sm text-[#229fdd]' : 'text-[#6b78a8] hover:text-[#229fdd]'}`}
              >
                  <span className="material-symbols-outlined text-[16px]">table_rows</span> List
              </button>
          </div>
        </div>

        <div className="flex-1 flex flex-col xl:flex-row gap-6 min-h-0 min-w-0">
          
          {/* Main Workspace */}
          <div className="flex-1 flex flex-col gap-6 overflow-y-auto custom-scrollbar pr-1 min-w-0">
            
            {view === 'board' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-4 gap-4 items-start">
                    {/* Pending */}
                    <div className="bg-[#f4f0ff] rounded-2xl p-4 border border-[#d8c9ff]">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-[11px] font-bold text-[#08133c] uppercase tracking-wider">Pending <span className="ml-1 text-[#8a73ff] bg-white/70 px-1.5 rounded">{groupedTasks.pending.length}</span></h3>
                        </div>
                        <div className="space-y-3">{groupedTasks.pending.map(renderTaskCard)}</div>
                    </div>
                    {/* In Progress */}
                    <div className="bg-[#eef5ff] rounded-2xl p-4 border border-[#bad4ff]">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-[11px] font-bold text-[#134dff] uppercase tracking-wider">In Progress <span className="ml-1 text-[#4c8bff] bg-white/70 px-1.5 rounded">{groupedTasks.in_progress.length}</span></h3>
                        </div>
                        <div className="space-y-3">{groupedTasks.in_progress.map(renderTaskCard)}</div>
                    </div>
                    {/* Review */}
                    <div className="bg-[#fff5df] rounded-2xl p-4 border border-[#ffd59d]">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-[11px] font-bold text-[#b66a00] uppercase tracking-wider">Review <span className="ml-1 text-[#ff9800] bg-white/70 px-1.5 rounded">{groupedTasks.review.length}</span></h3>
                        </div>
                        <div className="space-y-3">{groupedTasks.review.map(renderTaskCard)}</div>
                    </div>
                    {/* Done */}
                    <div className="bg-[#e8f9f2] rounded-2xl p-4 border border-[#9ee8c7]">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-[11px] font-bold text-[#00875f] uppercase tracking-wider">Done <span className="ml-1 text-[#22c982] bg-white/70 px-1.5 rounded">{groupedTasks.done.length}</span></h3>
                        </div>
                        <div className="space-y-3">{groupedTasks.done.map(renderTaskCard)}</div>
                    </div>
                </div>
            ) : (
                <div className="rounded-3xl border border-[#eef3ff] shadow-[0_18px_45px_rgba(66,82,165,0.08)] theme-blue">
                    <table className="w-full text-left text-xs whitespace-nowrap">
                        <thead className="bg-[#f8fbff] text-[10px] font-bold text-[#6b78a8] uppercase tracking-wider sticky top-0 shadow-sm z-10">
                            <tr>
                                <th className="px-6 py-4">Task Details</th>
                                <th className="px-6 py-4">Project</th>
                                <th className="px-6 py-4">Assignee</th>
                                <th className="px-6 py-4">Priority & Due</th>
                                <th className="px-6 py-4">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#eef3ff]">
                            {tasks.map(t => (
                                <tr key={t._id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-6 py-4">
                                        <p className="font-bold text-slate-800">{t.title}</p>
                                    </td>
                                    <td className="px-6 py-4 text-slate-600">{t.project?.name || '—'}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-600">{t.assignedTo?.name?.charAt(0) || '?'}</div>
                                            <span className="font-medium text-slate-700">{t.assignedTo?.name || 'Unassigned'}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col gap-1">
                                            <span className={`self-start px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider ${t.priority === 'High' ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-600'}`}>{t.priority}</span>
                                            <span className="text-[10px] text-slate-500">{format(new Date(t.dueDate), 'MMM d, yyyy')}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4"><StatusBadge status={t.status} /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

          </div>

          {/* Context Panel */}
          <div className="w-full xl:w-80 flex flex-col gap-6 shrink-0 overflow-y-auto custom-scrollbar pr-1">
            
            {/* Quick Assign */}
            <button 
                onClick={() => setShowModal(true)}
                className="w-full bg-gradient-to-r from-[#6a45f2] to-[#2daee8] text-white font-bold text-xs uppercase tracking-wider py-4 rounded-3xl transition-all hover:scale-[1.01] shadow-[0_14px_28px_rgba(74,90,230,0.24)] flex flex-col items-center justify-center gap-1 border border-transparent"
            >
                <span className="material-symbols-outlined text-2xl">person_add</span>
                Assign New Task
            </button>

            {/* Workload / Capacity */}
            <div className="rounded-3xl border border-[#eef3ff] shadow-[0_18px_45px_rgba(66,82,165,0.08)] p-5 theme-orange">
              <h3 className="text-[10px] font-bold text-[#08133c] uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[#655cff] text-[16px]">group_work</span> Team Capacity
              </h3>
              <div className="space-y-4">
                  {stats.capacity.slice(0, 5).map(u => (
                      <div key={u._id}>
                          <div className="flex justify-between items-center mb-1.5">
                              <span className="text-xs font-bold text-[#08133c]">{u.name}</span>
                              <span className={`text-[10px] font-bold uppercase tracking-wider ${u.overload ? 'text-rose-500' : 'text-slate-400'}`}>
                                  {u.assignedCount} Active
                              </span>
                          </div>
                          <div className="w-full bg-[#e5ecff] rounded-full h-1.5">
                              <div className={`h-1.5 rounded-full ${u.overload ? 'bg-[#ef3f67]' : 'bg-[#655cff]'}`} style={{ width: `${Math.min(100, (u.assignedCount / 6) * 100)}%` }}></div>
                          </div>
                          {u.overload && <p className="text-[9px] text-rose-500 mt-1 font-medium">Over capacity — reassign tasks</p>}
                      </div>
                  ))}
              </div>
            </div>

            {/* Overdue Items */}
            <div className="rounded-3xl border border-[#ffc5d3] shadow-[0_18px_45px_rgba(66,82,165,0.08)] p-5 flex-1 min-h-0 flex flex-col theme-purple">
              <h3 className="text-[10px] font-bold text-[#d9154f] uppercase tracking-wider mb-4 flex items-center gap-1.5 shrink-0">
                <span className="material-symbols-outlined text-rose-500 text-[16px]">event_busy</span> Overdue Tasks
              </h3>
              <div className="space-y-3 overflow-y-auto custom-scrollbar pr-1">
                  {stats.overdue.map(t => (
                      <div key={t._id} className="p-3 bg-[#fff0f4] rounded-xl border border-[#ffc5d3] hover:bg-[#ffe8ef] transition-colors">
                          <p className="text-xs font-bold text-[#08133c] mb-1 line-clamp-1">{t.title}</p>
                          <div className="flex items-center justify-between text-[10px] font-medium text-[#536389]">
                              <span>{t.assignedTo?.name?.split(' ')[0]}</span>
                              <span className="text-rose-600 font-bold">{format(new Date(t.dueDate), 'MMM d')}</span>
                          </div>
                      </div>
                  ))}
                  {stats.overdue.length === 0 && (
                      <p className="text-xs text-slate-400 text-center py-4">No overdue tasks.</p>
                  )}
              </div>
            </div>

          </div>

        </div>
      </div>
      
      {/* Assign Task Modal */}
      <Modal 
        isOpen={showModal} 
        onClose={() => setShowModal(false)} 
        title="Assign Rapid Task"
      >
        <form onSubmit={handleCreateTask} className="space-y-5">
            <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Task Title</label>
                <input 
                    type="text" 
                    required
                    placeholder="e.g., Implement OAuth2.0 Flow"
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all"
                    value={form.title}
                    onChange={e => setForm({...form, title: e.target.value})}
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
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
                <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Assignee</label>
                    <select 
                        required
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm outline-none focus:border-primary transition-all"
                        value={form.assignedTo}
                        onChange={e => setForm({...form, assignedTo: e.target.value})}
                    >
                        <option value="">Select Intern</option>
                        {users.map(u => <option key={u._id} value={u._id}>{u.name}</option>)}
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
                <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Priority</label>
                    <select 
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm outline-none focus:border-primary transition-all"
                        value={form.priority}
                        onChange={e => setForm({...form, priority: e.target.value})}
                    >
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                        <option value="Critical">Critical</option>
                    </select>
                </div>
                <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Type</label>
                    <select 
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm outline-none focus:border-primary transition-all"
                        value={form.type}
                        onChange={e => setForm({...form, type: e.target.value})}
                    >
                        <option value="Development">Dev</option>
                        <option value="Design">Design</option>
                        <option value="Research">Research</option>
                        <option value="QA">QA</option>
                    </select>
                </div>
                <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Due Date</label>
                    <input 
                        type="date" 
                        required
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm outline-none focus:border-primary transition-all"
                        value={form.dueDate}
                        onChange={e => setForm({...form, dueDate: e.target.value})}
                    />
                </div>
            </div>

            <div className="pt-4 flex gap-3">
                <button 
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 px-6 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider text-slate-500 hover:bg-slate-100 transition-all"
                >
                    Cancel
                </button>
                <button 
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 bg-primary text-white px-6 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 disabled:opacity-50 transition-all"
                >
                    {isSubmitting ? 'Assigning...' : 'Assign Task'}
                </button>
            </div>
        </form>
      </Modal>
    </PageWrapper>
  );
}
