import { useEffect, useState, useMemo } from 'react';
import { milestonesAPI, projectsAPI } from '../../api';
import PageWrapper from '../../components/PageWrapper';
import LoadingSpinner from '../../components/LoadingSpinner';
import { format, isBefore, startOfToday } from 'date-fns';
import Modal from '../../components/Modal';
import toast from 'react-hot-toast';

export default function PMOTimeline() {
  const [milestones, setMilestones] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all'); // all, upcoming, completed, overdue
  const [createForm, setCreateForm] = useState({
      title: '', description: '', dueDate: new Date().toISOString().split('T')[0], project: '', critical: false, progress: 0, status: 'pending'
  });

  useEffect(() => {
    Promise.all([
      milestonesAPI.getAll(),
      projectsAPI.getAll()
    ]).then(([m, p]) => {
      setMilestones(m.data.data);
      setProjects(p.data.data);
    }).finally(() => setLoading(false));
  }, []);

  const handleCreateMilestone = async (e) => {
      e.preventDefault();
      if (!createForm.title || !createForm.project) return toast.error('Title and Project are required');
      
      setIsSubmitting(true);
      try {
          const res = await milestonesAPI.create(createForm);
          const newMilestone = res.data?.data || { ...createForm, _id: Date.now().toString(), createdAt: new Date() };
          setMilestones(prev => [newMilestone, ...prev]);
          setShowModal(false);
          setCreateForm({
              title: '', description: '', dueDate: new Date().toISOString().split('T')[0], project: '', critical: false, progress: 0, status: 'pending'
          });
          toast.success('Strategic milestone added to timeline');
      } catch (err) {
          toast.error('Failed to create milestone');
      } finally {
          setIsSubmitting(false);
      }
  };

  const { timeline, stats } = useMemo(() => {
    const today = startOfToday();
    
    // Sort milestones chronologically
    const sorted = [...milestones].sort((a,b) => new Date(a.dueDate) - new Date(b.dueDate));
    
    const overdue = sorted.filter(m => isBefore(new Date(m.dueDate), today) && m.status !== 'completed');
    const upcoming = sorted.filter(m => !isBefore(new Date(m.dueDate), today) && m.status !== 'completed');
    const completed = sorted.filter(m => m.status === 'completed');
    const critical = sorted.filter(m => m.critical && m.status !== 'completed');

    let filtered = [...overdue, ...upcoming, ...completed];
    if (activeFilter === 'upcoming') filtered = upcoming;
    if (activeFilter === 'completed') filtered = completed;
    if (activeFilter === 'overdue') filtered = overdue;

    return { 
        timeline: filtered,
        stats: { overdue, upcoming, completed, critical } 
    };
  }, [milestones, activeFilter]);

  if (loading) return <LoadingSpinner text="Constructing Timeline..." />;

  return (
    <PageWrapper>
      <div className="flex-1 flex flex-col gap-6 min-h-0">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center shrink-0">
          <div>
            <h1 className="font-headline font-bold text-2xl text-slate-900 tracking-tight">Timeline & Milestones</h1>
            <p className="text-slate-500 text-sm mt-0.5">Track sprint progression, delivery deadlines, and project phases</p>
          </div>
          <div className="flex gap-3 mt-3 sm:mt-0">
              <button 
                onClick={() => setShowModal(true)}
                className="btn-primary px-4 py-2 text-xs flex items-center gap-2 font-bold uppercase tracking-wider"
              >
                  <span className="material-symbols-outlined text-base">add_task</span> Add Milestone
              </button>
          </div>
        </div>

        <div className="flex-1 flex flex-col xl:flex-row gap-6 min-h-0 min-w-0">
          
          {/* Main Workspace */}
          <div className="flex-1 flex flex-col gap-6 overflow-y-auto custom-scrollbar pr-2 pb-4 min-w-0">
            
            {/* Visual Timeline Tracking */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm flex-1 p-6 relative">
                {timeline.length === 0 ? (
                    <div className="text-center py-20 text-slate-400">
                        <span className="material-symbols-outlined text-5xl mb-3 block">linear_scale</span>
                        <p className="font-bold">No milestones defined</p>
                        <p className="text-sm">Create milestones to establish a project timeline.</p>
                    </div>
                ) : (
                    <div className="relative border-l-2 border-slate-100 ml-3 md:ml-6 pb-6">
                        {timeline.map((m, index) => {
                            const isOverdue = isBefore(new Date(m.dueDate), startOfToday()) && m.status !== 'completed';
                            const isCompleted = m.status === 'completed';
                            
                            let colorClass = 'bg-primary ring-primary/20';
                            let icon = 'schedule';
                            if (isCompleted) { colorClass = 'bg-emerald-500 ring-emerald-500/20'; icon = 'check'; }
                            else if (isOverdue) { colorClass = 'bg-rose-500 ring-rose-500/20'; icon = 'warning'; }
                            else if (m.critical) { colorClass = 'bg-amber-500 ring-amber-500/20'; icon = 'priority_high'; }

                            return (
                                <div key={m._id} className="relative pl-8 md:pl-10 pb-8 last:pb-0 group">
                                    {/* Timeline Node */}
                                    <div className={`absolute -left-3.5 md:-left-4 top-1 w-7 h-7 md:w-8 md:h-8 rounded-full ${colorClass} ring-4 ring-white flex items-center justify-center text-white shadow-sm z-10 transition-transform group-hover:scale-110`}>
                                        <span className="material-symbols-outlined text-[14px]">{icon}</span>
                                    </div>
                                    
                                    <div className={`bg-white rounded-2xl border ${isOverdue ? 'border-rose-200 shadow-rose-50' : 'border-slate-100'} shadow-sm p-5 hover:shadow-md transition-shadow`}>
                                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                                            <div>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <h3 className="text-sm font-bold text-slate-900">{m.title}</h3>
                                                    {m.critical && !isCompleted && <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-700 text-[8px] font-bold uppercase tracking-wider">Critical</span>}
                                                    {isOverdue && <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[8px] font-bold uppercase tracking-wider">Overdue</span>}
                                                </div>
                                                <p className="text-[10px] font-bold text-primary uppercase tracking-wider mb-2">{m.project?.name || 'Unassigned Project'}</p>
                                                <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">{m.description}</p>
                                            </div>
                                            <div className="text-left md:text-right shrink-0 bg-slate-50 p-3 rounded-xl border border-slate-100">
                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Deadline</p>
                                                <p className={`text-sm font-bold ${isOverdue ? 'text-rose-600' : 'text-slate-800'}`}>
                                                    {format(new Date(m.dueDate), 'MMMM d, yyyy')}
                                                </p>
                                                <div className="mt-3">
                                                    <div className="flex justify-between text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                                                        <span>Progress</span>
                                                        <span>{m.progress}%</span>
                                                    </div>
                                                    <div className="w-full md:w-32 bg-slate-200 rounded-full h-1.5">
                                                        <div className={`h-1.5 rounded-full ${isCompleted ? 'bg-emerald-500' : 'bg-primary'}`} style={{ width: `${m.progress}%` }}></div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
          </div>

          {/* Context Panel */}
          <div className="w-full xl:w-80 flex flex-col gap-6 shrink-0 overflow-y-auto custom-scrollbar pr-1 pb-4">
            
            {/* Quick Summary */}
            <div className="grid grid-cols-2 gap-4">
                <button 
                    onClick={() => setActiveFilter(activeFilter === 'upcoming' ? 'all' : 'upcoming')}
                    className={`rounded-3xl border transition-all p-4 text-center ${activeFilter === 'upcoming' ? 'bg-amber-50 border-amber-200 shadow-inner scale-95' : 'bg-white border-slate-100 shadow-sm hover:border-amber-200'}`}
                >
                    <span className="material-symbols-outlined text-3xl text-amber-500 mb-2">flag</span>
                    <p className="text-2xl font-black text-slate-900">{stats.upcoming.length}</p>
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Upcoming</p>
                </button>
                <button 
                    onClick={() => setActiveFilter(activeFilter === 'completed' ? 'all' : 'completed')}
                    className={`rounded-3xl border transition-all p-4 text-center ${activeFilter === 'completed' ? 'bg-emerald-50 border-emerald-200 shadow-inner scale-95' : 'bg-white border-slate-100 shadow-sm hover:border-emerald-200'}`}
                >
                    <span className="material-symbols-outlined text-3xl text-emerald-500 mb-2">check_circle</span>
                    <p className="text-2xl font-black text-slate-900">{stats.completed.length}</p>
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Completed</p>
                </button>
            </div>

            {/* Critical Milestones */}
            {(stats.critical.length > 0) && (
              <div className="bg-amber-50 rounded-3xl border border-amber-100 shadow-sm p-5">
                <h3 className="text-[10px] font-bold text-amber-800 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-amber-500 text-[16px]">priority_high</span> Critical Path
                </h3>
                <div className="space-y-3">
                    {stats.critical.map(m => (
                        <div key={m._id} className="bg-white p-3 rounded-xl border border-amber-200/50">
                            <p className="text-xs font-bold text-slate-800 mb-0.5">{m.title}</p>
                            <p className="text-[10px] text-slate-500 font-medium">Due: {format(new Date(m.dueDate), 'MMM d, yyyy')}</p>
                        </div>
                    ))}
                </div>
              </div>
            )}

            {/* Dependency Alerts */}
            {(stats.overdue.length > 0) && (
              <div className="bg-rose-50 rounded-3xl border border-rose-100 shadow-sm p-5">
                <h3 className="text-[10px] font-bold text-rose-800 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-rose-500 text-[16px]">schema</span> Dependency Alerts
                </h3>
                <p className="text-xs text-rose-700 leading-relaxed mb-4">
                    The following overdue milestones are delaying subsequent project phases:
                </p>
                <div className="space-y-3">
                    {stats.overdue.slice(0, 3).map(m => (
                        <div key={m._id} className="bg-white p-3 rounded-xl border border-rose-200/50">
                            <p className="text-xs font-bold text-rose-900 mb-0.5 truncate">{m.title}</p>
                            <p className="text-[10px] text-rose-700 font-medium">{m.project?.name}</p>
                        </div>
                    ))}
                </div>
              </div>
            )}

            {/* Project Deadlines Map */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-5">
              <h3 className="text-[10px] font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-indigo-500 text-[16px]">calendar_month</span> Project Deadlines
              </h3>
              <div className="space-y-3">
                  {projects.filter(p => p.status !== 'completed').sort((a,b) => new Date(a.endDate) - new Date(b.endDate)).map(p => (
                      <div key={p._id} className="flex justify-between items-center py-2 border-b border-slate-50 last:border-0">
                          <span className="text-xs font-bold text-slate-700 truncate pr-2 max-w-[150px]">{p.name}</span>
                          <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded uppercase tracking-wider whitespace-nowrap">
                              {format(new Date(p.endDate), 'MMM d')}
                          </span>
                      </div>
                  ))}
              </div>
            </div>

          </div>

        </div>
      </div>

      {/* Add Milestone Modal */}
      <Modal 
        isOpen={showModal} 
        onClose={() => setShowModal(false)} 
        title="Establish New Milestone"
      >
        <form onSubmit={handleCreateMilestone} className="space-y-4">
            <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Milestone Title <span className="text-rose-500">*</span></label>
                <input 
                    type="text" required
                    placeholder="E.g., Infrastructure Freeze, API Integration"
                    className="w-full text-sm font-bold text-slate-800 bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    value={createForm.title}
                    onChange={(e) => setCreateForm({...createForm, title: e.target.value})}
                />
            </div>
            <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Associated Project <span className="text-rose-500">*</span></label>
                <select 
                    required
                    className="w-full text-sm font-bold text-slate-800 bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 focus:outline-none focus:border-primary"
                    value={createForm.project}
                    onChange={(e) => setCreateForm({...createForm, project: e.target.value})}
                >
                    <option value="">Select Target Project</option>
                    {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                </select>
            </div>
            <div className="grid grid-cols-2 gap-6">
                <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Target Date</label>
                    <input 
                        type="date" required
                        className="w-full text-sm font-bold text-slate-800 bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 focus:outline-none focus:border-primary"
                        value={createForm.dueDate}
                        onChange={(e) => setCreateForm({...createForm, dueDate: e.target.value})}
                    />
                </div>
                <div className="flex items-end pb-3">
                    <label className="flex items-center gap-3 cursor-pointer group">
                        <input 
                            type="checkbox"
                            className="w-5 h-5 rounded-md border-slate-200 text-amber-500 focus:ring-amber-500 cursor-pointer"
                            checked={createForm.critical}
                            onChange={(e) => setCreateForm({...createForm, critical: e.target.checked})}
                        />
                        <span className="text-[11px] font-black uppercase text-slate-600 group-hover:text-amber-600 transition-colors">Critical Path</span>
                    </label>
                </div>
            </div>
            <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Strategic Context</label>
                <textarea 
                    placeholder="Describe the deliverables for this milestone..."
                    className="w-full text-sm text-slate-700 leading-relaxed bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 focus:outline-none focus:border-primary resize-none"
                    rows="3"
                    value={createForm.description}
                    onChange={(e) => setCreateForm({...createForm, description: e.target.value})}
                />
            </div>
            <div className="pt-2">
                <button 
                    type="submit" disabled={isSubmitting}
                    className="w-full py-4 bg-primary text-white font-black uppercase tracking-widest rounded-xl shadow-lg shadow-primary/20 hover:scale-[1.01] active:scale-95 transition-all disabled:opacity-50"
                >
                    {isSubmitting ? 'Establishing...' : 'Confirm Milestone Entry'}
                </button>
            </div>
        </form>
      </Modal>
    </PageWrapper>
  );
}

