import { useEffect, useState } from 'react';
import { tasksAPI, projectsAPI } from '../../api';
import PageWrapper from '../../components/PageWrapper';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import Modal from '../../components/Modal';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const STATUSES = ['pending', 'in_progress', 'review', 'done'];

export default function InternTasks() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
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

  const load = async () => {
    setLoading(true);
    try {
      const [res, projRes] = await Promise.all([
        tasksAPI.getAll(),
        projectsAPI.getAll()
      ]);
      setTasks(res.data.data);
      setProjects(projRes.data.data);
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
        project: '',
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

  const filtered = tasks.filter(t => {
    const matchSearch = t.title.toLowerCase().includes(search.toLowerCase()) || t.type.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || t.status === filter;
    return matchSearch && matchFilter;
  });

  return (
    <PageWrapper>
      <div className="flex-1 flex flex-col gap-5 min-h-0">
        
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center shrink-0">
          <div>
            <h1 className="font-headline font-bold text-2xl text-slate-900 tracking-tight">Task Workspace</h1>
            <p className="text-slate-500 text-sm mt-0.5">Manage your sprints, backlogs, and daily tasks</p>
          </div>
          <div className="flex items-center gap-3 mt-3 sm:mt-0">
            <div className="bg-white border border-slate-200 rounded-xl p-1 flex shadow-sm">
              <button onClick={() => setView('list')} className={`px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 transition-all ${view === 'list' ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}>
                <span className="material-symbols-outlined text-[14px]">format_list_bulleted</span> List
              </button>
              <button onClick={() => setView('board')} className={`px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 transition-all ${view === 'board' ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}>
                <span className="material-symbols-outlined text-[14px]">view_kanban</span> Board
              </button>
            </div>
            <button onClick={() => setShowModal(true)} className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-primary/90 transition-all shadow-sm shadow-primary/20">
              <span className="material-symbols-outlined text-[18px]">add</span> New Task
            </button>
          </div>
        </div>

        {/* Workspace Content */}
        <div className="flex-1 flex gap-5 min-h-0">
          
          {/* Left Navigation Pane */}
          <div className="w-56 flex flex-col gap-5 shrink-0 overflow-y-auto custom-scrollbar">
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-4">
              <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-2">Views</h3>
              <div className="space-y-1">
                <button className="w-full flex items-center justify-between px-3 py-2 bg-primary/10 text-primary rounded-xl font-bold text-xs transition-colors">
                  <span className="flex items-center gap-2"><span className="material-symbols-outlined text-[16px]">inbox</span> My Issues</span>
                  <span className="bg-primary text-white text-[9px] px-1.5 py-0.5 rounded-md">12</span>
                </button>
                <button className="w-full flex items-center justify-between px-3 py-2 text-slate-600 hover:bg-slate-50 rounded-xl font-medium text-xs transition-colors">
                  <span className="flex items-center gap-2"><span className="material-symbols-outlined text-[16px]">dataset</span> Backlog</span>
                </button>
                <button className="w-full flex items-center justify-between px-3 py-2 text-slate-600 hover:bg-slate-50 rounded-xl font-medium text-xs transition-colors">
                  <span className="flex items-center gap-2"><span className="material-symbols-outlined text-[16px]">done_all</span> Completed</span>
                </button>
              </div>
              
              <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 mt-6 px-2">Projects</h3>
              <div className="space-y-1">
                {['Core API V2', 'Frontend Migration', 'Internal Tools'].map((p, i) => (
                  <button key={i} className="w-full flex items-center gap-2 px-3 py-2 text-slate-600 hover:bg-slate-50 rounded-xl font-medium text-xs transition-colors">
                    <span className={`w-2 h-2 rounded-full ${i===0 ? 'bg-purple-500' : i===1 ? 'bg-blue-500' : 'bg-emerald-500'}`}></span>
                    <span className="truncate">{p}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-5 text-white shadow-sm flex-1">
              <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center mb-3">
                <span className="material-symbols-outlined text-white text-xl">insights</span>
              </div>
              <h3 className="text-sm font-bold mb-1">Sprint Overview</h3>
              <p className="text-[11px] text-slate-300 mb-4 leading-relaxed">You are 2 days ahead of schedule for the current sprint.</p>
              <div className="w-full bg-white/10 rounded-full h-1.5 mb-2">
                <div className="bg-emerald-400 h-1.5 rounded-full w-[70%]"></div>
              </div>
              <div className="flex justify-between text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                <span>Progress</span>
                <span className="text-white">70%</span>
              </div>
            </div>
          </div>

          {/* Main Task Area */}
          <div className="flex-1 flex flex-col bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden min-w-0">
            {/* Top Toolbar */}
            <div className="p-4 border-b border-slate-50 flex items-center gap-3 shrink-0 bg-slate-50/50">
              <div className="relative flex-1 max-w-sm">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">search</span>
                <input
                  className="w-full bg-white border border-slate-200 rounded-xl py-2 pl-9 pr-4 text-xs outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition-all"
                  placeholder="Search tasks..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
              <div className="flex bg-white border border-slate-200 rounded-xl overflow-hidden p-0.5">
                {['all', ...STATUSES].map(s => (
                  <button
                    key={s}
                    onClick={() => setFilter(s)}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${filter === s ? 'bg-primary/10 text-primary' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'}`}
                  >
                    {s === 'all' ? 'All' : s.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            {/* Task View Area */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-5 bg-slate-50/20">
              {loading ? (
                <div className="flex justify-center items-center h-full"><LoadingSpinner size="md" /></div>
              ) : filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center mb-4">
                    <span className="material-symbols-outlined text-slate-300 text-3xl">task</span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-800">No tasks found</h3>
                  <p className="text-xs text-slate-400 mt-1 max-w-[250px]">You have no tasks matching this criteria. Enjoy your free time or request a new assignment.</p>
                </div>
              ) : view === 'list' ? (
                <div className="space-y-2">
                  {filtered.map(task => (
                    <div key={task._id} className="group bg-white border border-slate-100 p-3 rounded-2xl hover:shadow-sm hover:border-slate-200 transition-all flex items-center gap-4">
                      <div className="shrink-0 flex items-center justify-center w-8 h-8 rounded-lg bg-slate-50 group-hover:bg-primary/5 text-slate-300 group-hover:text-primary transition-colors cursor-pointer">
                        <span className="material-symbols-outlined text-[18px]">radio_button_unchecked</span>
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{task.project?.name || 'GEN-101'}</span>
                          <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                          <span className="text-[10px] text-slate-500 font-medium bg-slate-100 px-1.5 py-0.5 rounded-md">{task.type}</span>
                        </div>
                        <p className="font-bold text-slate-800 text-sm truncate">{task.title}</p>
                      </div>

                      <div className="shrink-0 flex items-center gap-6">
                        <div className="hidden md:flex items-center gap-1.5 text-slate-400">
                          <span className="material-symbols-outlined text-[14px]">calendar_today</span>
                          <span className="text-[11px] font-medium">{task.dueDate ? format(new Date(task.dueDate), 'MMM d') : 'No Date'}</span>
                        </div>
                        <div className="w-24">
                          <StatusBadge status={task.priority?.toLowerCase()} />
                        </div>
                        <div className="w-32">
                          <select
                            className={`w-full text-[11px] font-bold uppercase tracking-wider border rounded-xl px-2 py-1.5 outline-none transition-all cursor-pointer ${
                              task.status === 'done' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' :
                              task.status === 'in_progress' ? 'bg-blue-50 border-blue-200 text-blue-700' :
                              'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                            }`}
                            value={task.status}
                            onChange={e => updateStatus(task._id, e.target.value)}
                            disabled={task.status === 'done'}
                          >
                            {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                          </select>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 text-[10px] font-bold border-2 border-white shadow-sm shrink-0">
                          ME
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex gap-4 h-full overflow-x-auto custom-scrollbar pb-2">
                  {STATUSES.filter(s => filter === 'all' || filter === s).map(status => (
                    <div key={status} className="w-72 shrink-0 flex flex-col bg-slate-50 rounded-2xl p-3 border border-slate-100">
                      <div className="flex items-center justify-between mb-3 px-1">
                        <h3 className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">{status.replace('_', ' ')}</h3>
                        <span className="bg-white text-slate-500 text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                          {filtered.filter(t => t.status === status).length}
                        </span>
                      </div>
                      <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3 pr-1">
                        {filtered.filter(t => t.status === status).map(task => (
                          <div key={task._id} className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm cursor-pointer hover:border-primary/30 hover:shadow-md transition-all group">
                            <div className="flex justify-between items-start mb-2">
                              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider bg-slate-100 px-1.5 py-0.5 rounded-md">{task.project?.name || 'GEN'}</span>
                              <span className="material-symbols-outlined text-[14px] text-slate-300 group-hover:text-slate-400">more_horiz</span>
                            </div>
                            <p className="font-bold text-[13px] text-slate-800 leading-snug mb-3">{task.title}</p>
                            <div className="flex items-center justify-between mt-auto">
                              <StatusBadge status={task.priority?.toLowerCase()} />
                              <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 text-[8px] font-bold border-2 border-white shadow-sm shrink-0">
                                ME
                              </div>
                            </div>
                          </div>
                        ))}
                        {filtered.filter(t => t.status === status).length === 0 && (
                          <div className="h-24 border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center">
                            <span className="text-xs text-slate-400 font-medium">Drop tasks here</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Activity/Guide Pane */}
          <div className="w-64 shrink-0 flex flex-col gap-5 overflow-y-auto custom-scrollbar">
            
            {/* Quick Guide */}
            <div className="bg-blue-50 rounded-3xl border border-blue-100 p-4">
              <h3 className="text-[10px] font-bold text-blue-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[14px]">lightbulb</span> Quick Guide
              </h3>
              <p className="text-[11px] text-blue-600/80 leading-relaxed mb-3">
                Keep your tasks updated daily. Move tasks to "Review" when you need a PR approved.
              </p>
              <button className="text-[10px] font-bold text-blue-700 bg-blue-100 hover:bg-blue-200 px-3 py-1.5 rounded-lg transition-colors w-full">
                Read Workflow Docs
              </button>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-4 flex-1">
              <h3 className="text-[10px] font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-slate-400 text-[14px]">history</span> Activity
              </h3>
              <div className="relative pl-3 space-y-4 before:absolute before:left-[15px] before:top-2 before:bottom-2 before:w-px before:bg-slate-100">
                {[
                  { user: 'Sarah PM', action: 'assigned you a task', task: 'Fix login UI', time: '1h ago' },
                  { user: 'You', action: 'completed', task: 'Setup redux store', time: 'Yesterday' },
                  { user: 'System', action: 'moved to sprint', task: 'Create auth flows', time: '2 days ago' }
                ].map((act, i) => (
                  <div key={i} className="relative z-10 flex gap-3">
                    <div className="w-5 h-5 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center shrink-0 shadow-sm mt-0.5">
                      <span className="text-[8px] font-bold text-slate-500">{act.user[0]}</span>
                    </div>
                    <div>
                      <p className="text-[11px] leading-tight text-slate-600">
                        <span className="font-bold text-slate-800">{act.user}</span> {act.action}
                      </p>
                      <p className="text-[11px] font-bold text-primary truncate max-w-[150px]">{act.task}</p>
                      <p className="text-[9px] text-slate-400 mt-0.5">{act.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      </div>
      {/* Create Task Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="New Personal Task">
        <form onSubmit={handleCreateTask} className="space-y-5">
            <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Task Title</label>
                <input 
                    type="text" 
                    required
                    placeholder="e.g., Update README"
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
