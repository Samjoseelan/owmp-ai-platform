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
        todo: tasks.filter(t => t.status === 'todo'),
        in_progress: tasks.filter(t => t.status === 'in_progress'),
        review: tasks.filter(t => t.status === 'review'),
        completed: tasks.filter(t => t.status === 'completed'),
    };
    
    const today = new Date().toISOString().split('T')[0];
    const overdue = tasks.filter(t => t.dueDate < today && t.status !== 'completed');
    const recent = tasks.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
    
    const capacity = users.map(u => {
        const assigned = tasks.filter(t => t.assignedTo?._id === u._id && t.status !== 'completed');
        return { ...u, assignedCount: assigned.length, overload: assigned.length > 4 };
    }).sort((a,b) => b.assignedCount - a.assignedCount);

    return { groupedTasks: grouped, stats: { overdue, recent, capacity } };
  }, [tasks, users]);

  const renderTaskCard = (t) => (
      <div key={t._id} className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all p-4">
          <div className="flex justify-between items-start mb-2">
              <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider ${t.priority === 'High' ? 'bg-rose-100 text-rose-700' : t.priority === 'Medium' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                  {t.priority}
              </span>
              {t.dueDate < new Date().toISOString().split('T')[0] && t.status !== 'completed' && (
                  <span className="material-symbols-outlined text-[14px] text-rose-500" title="Overdue">warning</span>
              )}
          </div>
          <h4 className="text-xs font-bold text-slate-800 mb-1 leading-snug">{t.title}</h4>
          <p className="text-[10px] text-slate-500 truncate mb-3">{t.project?.name || 'No Project'}</p>
          
          <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <div className="flex items-center gap-1.5">
                  <div className="w-5 h-5 rounded-full bg-indigo-50 flex items-center justify-center text-[9px] font-bold text-indigo-600">
                      {t.assignedTo?.name ? t.assignedTo.name.charAt(0) : '?'}
                  </div>
                  <span className="text-[10px] font-medium text-slate-600">{t.assignedTo?.name?.split(' ')[0] || 'Unassigned'}</span>
              </div>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{format(new Date(t.dueDate), 'MMM d')}</span>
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
            setTasks(prev => [res.data.data, ...prev]);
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
            <h1 className="font-headline font-bold text-2xl text-slate-900 tracking-tight">Task Assignment Engine</h1>
            <p className="text-slate-500 text-sm mt-0.5">Manage workflow, assignments, and review bottlenecks</p>
          </div>
          <div className="flex gap-3 mt-3 sm:mt-0 bg-slate-100 p-1 rounded-xl">
              <button 
                onClick={() => setView('board')} 
                className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1 transition-all ${view === 'board' ? 'bg-white shadow-sm text-primary' : 'text-slate-500 hover:text-slate-700'}`}
              >
                  <span className="material-symbols-outlined text-[16px]">view_column</span> Board
              </button>
              <button 
                onClick={() => setView('list')} 
                className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1 transition-all ${view === 'list' ? 'bg-white shadow-sm text-primary' : 'text-slate-500 hover:text-slate-700'}`}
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
                    {/* To Do */}
                    <div className="bg-slate-50/50 rounded-2xl p-4 border border-slate-100">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">To Do <span className="ml-1 text-slate-400 bg-slate-200 px-1.5 rounded">{groupedTasks.todo.length}</span></h3>
                        </div>
                        <div className="space-y-3">{groupedTasks.todo.map(renderTaskCard)}</div>
                    </div>
                    {/* In Progress */}
                    <div className="bg-blue-50/30 rounded-2xl p-4 border border-blue-100">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-[11px] font-bold text-blue-700 uppercase tracking-wider">In Progress <span className="ml-1 text-blue-400 bg-blue-100 px-1.5 rounded">{groupedTasks.in_progress.length}</span></h3>
                        </div>
                        <div className="space-y-3">{groupedTasks.in_progress.map(renderTaskCard)}</div>
                    </div>
                    {/* Review */}
                    <div className="bg-amber-50/30 rounded-2xl p-4 border border-amber-100">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">Review <span className="ml-1 text-amber-400 bg-amber-100 px-1.5 rounded">{groupedTasks.review.length}</span></h3>
                        </div>
                        <div className="space-y-3">{groupedTasks.review.map(renderTaskCard)}</div>
                    </div>
                    {/* Completed */}
                    <div className="bg-emerald-50/30 rounded-2xl p-4 border border-emerald-100">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">Completed <span className="ml-1 text-emerald-400 bg-emerald-100 px-1.5 rounded">{groupedTasks.completed.length}</span></h3>
                        </div>
                        <div className="space-y-3">{groupedTasks.completed.map(renderTaskCard)}</div>
                    </div>
                </div>
            ) : (
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm">
                    <table className="w-full text-left text-xs whitespace-nowrap">
                        <thead className="bg-slate-50 text-[10px] font-bold text-slate-500 uppercase tracking-wider sticky top-0 shadow-sm z-10">
                            <tr>
                                <th className="px-6 py-4">Task Details</th>
                                <th className="px-6 py-4">Project</th>
                                <th className="px-6 py-4">Assignee</th>
                                <th className="px-6 py-4">Priority & Due</th>
                                <th className="px-6 py-4">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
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
                className="w-full bg-primary hover:bg-primary-focus text-white font-bold text-xs uppercase tracking-wider py-4 rounded-3xl transition-colors shadow-sm flex flex-col items-center justify-center gap-1 border border-transparent"
            >
                <span className="material-symbols-outlined text-2xl">person_add</span>
                Assign New Task
            </button>

            {/* Workload / Capacity */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-5">
              <h3 className="text-[10px] font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-indigo-500 text-[16px]">group_work</span> Team Capacity
              </h3>
              <div className="space-y-4">
                  {stats.capacity.slice(0, 5).map(u => (
                      <div key={u._id}>
                          <div className="flex justify-between items-center mb-1.5">
                              <span className="text-xs font-bold text-slate-700">{u.name}</span>
                              <span className={`text-[10px] font-bold uppercase tracking-wider ${u.overload ? 'text-rose-500' : 'text-slate-400'}`}>
                                  {u.assignedCount} Active
                              </span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-1.5">
                              <div className={`h-1.5 rounded-full ${u.overload ? 'bg-rose-500' : 'bg-indigo-500'}`} style={{ width: `${Math.min(100, (u.assignedCount / 6) * 100)}%` }}></div>
                          </div>
                          {u.overload && <p className="text-[9px] text-rose-500 mt-1 font-medium">Over capacity — reassign tasks</p>}
                      </div>
                  ))}
              </div>
            </div>

            {/* Overdue Items */}
            <div className="bg-white rounded-3xl border border-rose-100 shadow-sm p-5 flex-1 min-h-0 flex flex-col">
              <h3 className="text-[10px] font-bold text-rose-800 uppercase tracking-wider mb-4 flex items-center gap-1.5 shrink-0">
                <span className="material-symbols-outlined text-rose-500 text-[16px]">event_busy</span> Overdue Tasks
              </h3>
              <div className="space-y-3 overflow-y-auto custom-scrollbar pr-1">
                  {stats.overdue.map(t => (
                      <div key={t._id} className="p-3 bg-rose-50/50 rounded-xl border border-rose-100 hover:bg-rose-50 transition-colors">
                          <p className="text-xs font-bold text-slate-800 mb-1 line-clamp-1">{t.title}</p>
                          <div className="flex items-center justify-between text-[10px] font-medium text-slate-500">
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
