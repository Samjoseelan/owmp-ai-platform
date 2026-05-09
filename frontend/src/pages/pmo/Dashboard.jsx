import { useEffect, useState, useMemo } from 'react';
import { projectsAPI, tasksAPI, milestonesAPI, usersAPI } from '../../api';
import PageWrapper from '../../components/PageWrapper';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import AdminLayout from '../../components/admin/AdminLayout';
import Modal from '../../components/Modal';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function PMODashboard() {
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [milestones, setMilestones] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal States
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showMilestoneModal, setShowMilestoneModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form States
  const [projectForm, setProjectForm] = useState({
    name: '',
    client: '',
    budget: '',
    endDate: format(new Date(), 'yyyy-MM-dd'),
    manager: '',
    status: 'active'
  });

  const [taskForm, setTaskForm] = useState({
    title: '',
    project: '',
    assignedTo: '',
    priority: 'Medium',
    type: 'Development',
    dueDate: format(new Date(), 'yyyy-MM-dd')
  });

  const [milestoneForm, setMilestoneForm] = useState({
    title: '',
    project: '',
    description: '',
    dueDate: format(new Date(), 'yyyy-MM-dd'),
    critical: false,
    status: 'pending'
  });

  useEffect(() => {
    Promise.all([
      projectsAPI.getAll(),
      tasksAPI.getAll(),
      milestonesAPI.getAll(),
      usersAPI.getAll({ role: 'intern' })
    ]).then(([p, t, m, u]) => {
      setProjects(p.data.data || []);
      setTasks(t.data.data || []);
      setMilestones(m.data.data || []);
      setUsers(u.data.data || []);
    }).catch(err => {
      console.error('Data sync failure:', err);
    }).finally(() => setLoading(false));
  }, []);



  const handleProvisionProject = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
        // Auto-generate code if not present (required by backend)
        const projectData = {
            ...projectForm,
            code: projectForm.name.substring(0, 3).toUpperCase() + Math.floor(100 + Math.random() * 900)
        };
        const res = await projectsAPI.create(projectData);
        if (res.data.success) {
            const newProject = res.data.data;
            setProjects(prev => [newProject, ...prev]);
            setShowProjectModal(false);
            setProjectForm({
                name: '', client: '', budget: '',
                endDate: format(new Date(), 'yyyy-MM-dd'),
                manager: '', status: 'active'
            });
            toast.success(`Project ${newProject.name} provisioned successfully`);
        }
    } catch (err) {
        toast.error('Provisioning failed');
    } finally {
        setIsSubmitting(false);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
        const res = await tasksAPI.create(taskForm);
        if (res.data.success) {
            setTasks(prev => [res.data.data, ...prev]);
            setShowTaskModal(false);
            setTaskForm({
                title: '', project: '', assignedTo: '',
                priority: 'Medium', type: 'Development',
                dueDate: format(new Date(), 'yyyy-MM-dd')
            });
            toast.success('Rapid task assigned');
        }
    } catch (err) {
        toast.error('Task assignment failed');
    } finally {
        setIsSubmitting(false);
    }
  };

  const handleCreateMilestone = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
        const res = await milestonesAPI.create(milestoneForm);
        if (res.data.success) {
            setMilestones(prev => [res.data.data, ...prev]);
            setShowMilestoneModal(false);
            setMilestoneForm({
                title: '', project: '', description: '',
                dueDate: format(new Date(), 'yyyy-MM-dd'),
                critical: false, status: 'pending'
            });
            toast.success('Strategic milestone established');
        }
    } catch (err) {
        toast.error('Milestone creation failed');
    } finally {
        setIsSubmitting(false);
    }
  };

  const stats = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const overdueTasks = tasks.filter(t => t.dueDate < today && t.status !== 'completed');
    const dueToday = tasks.filter(t => t.dueDate?.startsWith(today));
    const completedTasks = tasks.filter(t => t.status === 'completed');
    const blockedTasks = tasks.filter(t => t.status === 'blocked');
    const activeProjects = projects.filter(p => p.status === 'active' || p.status === 'delayed');
    
    return {
      activeProjects,
      overdueTasks,
      dueToday,
      completedTasks,
      blockedTasks,
      upcomingMilestones: milestones.filter(m => m.status === 'pending')
        .sort((a,b) => new Date(a.dueDate) - new Date(b.dueDate))
        .slice(0, 3)
    };
  }, [projects, tasks, milestones]);

  if (loading) return <LoadingSpinner text="Synchronizing Operations Data..." />;

  const actions = (
    <>

      <button 
        onClick={() => setShowProjectModal(true)}
        className="flex items-center gap-2 px-3 py-2 bg-bright-sky-900 text-white rounded-xl text-[11px] font-bold uppercase tracking-widest hover:bg-black transition-all shadow-lg shadow-bright-sky-100"
      >
        <span className="material-symbols-outlined text-sm">add</span> Provision Project
      </button>
    </>
  );

  const mainContent = (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="workspace-card theme-mint border-transparent">
          <p className="text-micro text-bright-sky-700">Active Execution</p>
          <div className="flex items-center justify-between mt-1">
            <span className="text-2xl font-black text-bright-sky-900">{stats.activeProjects.length}</span>
            <span className="material-symbols-outlined text-primary">account_tree</span>
          </div>
        </div>
        <div className="workspace-card theme-blue border-transparent">
          <p className="text-micro text-rose-500">Overdue Liabilities</p>
          <div className="flex items-center justify-between mt-1">
            <span className="text-2xl font-black text-rose-600">{stats.overdueTasks.length}</span>
            <span className="material-symbols-outlined text-rose-500">warning</span>
          </div>
        </div>
        <div className="workspace-card theme-orange border-transparent">
          <p className="text-micro text-amber-600">Immediate Deadlines</p>
          <div className="flex items-center justify-between mt-1">
            <span className="text-2xl font-black text-amber-600">{stats.dueToday.length}</span>
            <span className="material-symbols-outlined text-amber-500">today</span>
          </div>
        </div>
        <div className="workspace-card theme-purple border-transparent">
          <p className="text-micro text-emerald-600">Throughput Velocity</p>
          <div className="flex items-center justify-between mt-1">
            <span className="text-2xl font-black text-emerald-600">{stats.completedTasks.length}</span>
            <span className="material-symbols-outlined text-emerald-500">task_alt</span>
          </div>
        </div>
      </div>

      {/* Active Projects Execution */}
      <div className="workspace-card theme-mint border-transparent">
        <div className="px-6 py-4 border-b border-bright-sky-50 flex items-center justify-between bg-bright-sky-50/30">
          <h3 className="text-[11px] font-black text-bright-sky-900 uppercase tracking-widest flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-base">trending_up</span> Critical Project Paths
          </h3>
        </div>
        <div className="p-6 space-y-6">
          {stats.activeProjects.slice(0, 3).map(p => (
            <div key={p._id} className="group">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h4 className="text-sm font-bold text-bright-sky-900 group-hover:text-primary transition-colors">{p.name}</h4>
                  <p className="text-[10px] text-bright-sky-700 font-medium">PM: {p.manager?.name || 'Unassigned'} · Due {format(new Date(p.endDate), 'MMM d, yyyy')}</p>
                </div>
                <StatusBadge status={p.status} />
              </div>
              <div className="w-full bg-bright-sky-50 rounded-full h-1.5 mb-2 overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-1000 ${p.progress < 50 ? 'bg-amber-500' : 'bg-emerald-500'}`} 
                  style={{ width: `${p.progress}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-[9px] font-bold text-bright-sky-700 uppercase tracking-widest">
                <span>Phase Progress</span>
                <span className="text-bright-sky-900 font-black">{p.progress}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Sprint Activity - Fixed Visibility & Density */}
      <div className="workspace-card theme-blue border-transparent">
        <div className="px-6 py-4 border-b border-bright-sky-50 flex items-center justify-between bg-bright-sky-50/30">
          <h3 className="text-[11px] font-black text-bright-sky-900 uppercase tracking-widest flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-base">assignment</span> Operational Sprint Feed
          </h3>
          <button className="text-[10px] font-bold text-primary hover:underline">View All Tasks</button>
        </div>
        <div className="flex-1 overflow-auto custom-scrollbar">
          <table className="w-full text-left table-dense">
            <thead className="bg-bright-sky-50/50 sticky top-0 backdrop-blur-md shadow-sm z-10">
              <tr>
                <th className="px-6 py-3">Task Descriptor</th>
                <th className="px-6 py-3">Ownership</th>
                <th className="px-6 py-3">Project Link</th>
                <th className="px-6 py-3">Execution Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-bright-sky-50">
              {tasks.slice(0, 8).map(t => (
                <tr key={t._id} className="hover:bg-bright-sky-50/30 transition-colors group">
                  <td className="px-6 py-4">
                    <p className="font-bold text-bright-sky-900 group-hover:text-primary transition-colors truncate max-w-[240px]">{t.title}</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-bright-sky-100 flex items-center justify-center text-[10px] font-black text-primary">
                        {t.assignedTo?.name?.[0] || '?'}
                      </div>
                      <span className="font-semibold text-bright-sky-800">{t.assignedTo?.name || 'Unassigned'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-medium text-bright-sky-700">{t.project?.name || '—'}</td>
                  <td className="px-6 py-4"><StatusBadge status={t.status} /></td>
                </tr>
              ))}
              {tasks.length === 0 && (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center text-bright-sky-400 font-medium italic">
                    No active sprint task detected in current cycle.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const sidebarContent = (
    <>
      {/* Rapid Controls */}
      <div className="context-panel-card theme-orange border-transparent">
        <h3 className="text-[10px] font-black text-primary uppercase tracking-widest mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-base">bolt</span> High-Velocity Actions
        </h3>
        <div className="grid grid-cols-1 gap-2">
          <button 
            onClick={() => setShowTaskModal(true)}
            className="flex items-center gap-3 p-3 bg-white hover:bg-primary hover:text-white text-bright-sky-800 transition-all rounded-xl group border border-bright-sky-50 hover:border-primary shadow-sm"
          >
            <span className="material-symbols-outlined text-lg group-hover:scale-110 transition-transform">add_task</span>
            <span className="text-[10px] font-black uppercase tracking-widest">Assign Rapid Task</span>
          </button>
          <button 
            onClick={() => setShowMilestoneModal(true)}
            className="flex items-center gap-3 p-3 bg-white hover:bg-primary hover:text-white text-bright-sky-800 transition-all rounded-xl group border border-bright-sky-50 hover:border-primary shadow-sm"
          >
            <span className="material-symbols-outlined text-lg group-hover:scale-110 transition-transform">flag</span>
            <span className="text-[10px] font-black uppercase tracking-widest">Set Major Milestone</span>
          </button>
        </div>
      </div>

      {/* Delivery Risks */}
      {(stats.overdueTasks.length > 0 || stats.blockedTasks.length > 0) && (
        <div className="context-panel-card theme-purple border-transparent">
          <h3 className="text-[10px] font-black text-rose-800 uppercase tracking-widest mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-base">gpp_bad</span> Operational Risks
          </h3>
          <div className="space-y-3">
            {stats.blockedTasks.slice(0, 2).map(t => (
              <div key={t._id} className="bg-white p-3 rounded-xl border border-rose-100 shadow-sm">
                <p className="text-[9px] font-black text-rose-600 uppercase mb-1 tracking-tighter">Execution Blocked</p>
                <p className="text-[11px] font-bold text-bright-sky-900 leading-tight">{t.title}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-[9px] text-bright-sky-700 font-bold">{t.assignedTo?.name}</span>
                  <StatusBadge status="blocked" />
                </div>
              </div>
            ))}
            {stats.overdueTasks.slice(0, 2).map(t => (
              <div key={t._id} className="bg-white p-3 rounded-xl border border-rose-100 shadow-sm">
                <p className="text-[9px] font-black text-rose-600 uppercase mb-1 tracking-tighter">Overdue Deadline</p>
                <p className="text-[11px] font-bold text-bright-sky-900 leading-tight">{t.title}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-[9px] text-bright-sky-700 font-bold">{t.assignedTo?.name}</span>
                  <span className="text-[9px] text-rose-500 font-black">{format(new Date(t.dueDate), 'MMM d')}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Upcoming Milestones */}
      <div className="context-panel-card theme-mint border-transparent">
        <h3 className="text-[10px] font-black text-bright-sky-900 uppercase tracking-widest mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-amber-500 text-base">flag_circle</span> Strategic Milestones
        </h3>
        <div className="space-y-5">
          {stats.upcomingMilestones.map((m, i) => (
            <div key={m._id} className="relative pl-5 border-l-2 border-bright-sky-50 group">
              <div className={`absolute -left-[5px] top-0 w-2 h-2 rounded-full ${m.critical ? 'bg-rose-500 animate-pulse' : 'bg-primary'} ring-4 ring-white`}></div>
              <p className="text-[11px] font-black text-bright-sky-900 mb-0.5 group-hover:text-primary transition-colors">{m.title}</p>
              <p className="text-[9px] font-bold text-bright-sky-700 uppercase tracking-widest mb-1">{format(new Date(m.dueDate), 'MMM d')} · {m.project?.name}</p>
              <p className="text-[10px] text-bright-sky-600 leading-relaxed italic line-clamp-2">{m.description}</p>
            </div>
          ))}
          {stats.upcomingMilestones.length === 0 && (
            <div className="text-center py-6">
              <span className="material-symbols-outlined text-2xl text-bright-sky-200 mb-1">done_all</span>
              <p className="text-[10px] font-bold text-bright-sky-400 uppercase">Operational Clear</p>
            </div>
          )}
        </div>
      </div>
    </>
  );

  return (
    <PageWrapper>
      <AdminLayout
        title="Operations Command Center"
        subtitle="Live project tracking, execution metrics, and strategic team alignment"
        actions={actions}
        main={mainContent}
        sidebar={sidebarContent}
      />

      {/* Provision Project Modal */}
      <Modal 
        isOpen={showProjectModal} 
        onClose={() => setShowProjectModal(false)} 
        title="Provision New Project"
      >
        <form onSubmit={handleProvisionProject} className="space-y-4">
            <div>
                <label className="text-micro mb-1 block uppercase">Project Name</label>
                <input 
                    type="text" required
                    className="w-full bg-bright-sky-50 border border-bright-sky-100 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary"
                    value={projectForm.name}
                    onChange={e => setProjectForm({...projectForm, name: e.target.value})}
                />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="text-micro mb-1 block uppercase">Client</label>
                    <input 
                        type="text" required
                        className="w-full bg-bright-sky-50 border border-bright-sky-100 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary"
                        value={projectForm.client}
                        onChange={e => setProjectForm({...projectForm, client: e.target.value})}
                    />
                </div>
                <div>
                    <label className="text-micro mb-1 block uppercase">Budget (USD)</label>
                    <input 
                        type="number" required
                        className="w-full bg-bright-sky-50 border border-bright-sky-100 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary"
                        value={projectForm.budget}
                        onChange={e => setProjectForm({...projectForm, budget: e.target.value})}
                    />
                </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="text-micro mb-1 block uppercase">Deadline</label>
                    <input 
                        type="date" required
                        className="w-full bg-bright-sky-50 border border-bright-sky-100 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary"
                        value={projectForm.endDate}
                        onChange={e => setProjectForm({...projectForm, endDate: e.target.value})}
                    />
                </div>
                <div>
                    <label className="text-micro mb-1 block uppercase">Status</label>
                    <select 
                        className="w-full bg-bright-sky-50 border border-bright-sky-100 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary"
                        value={projectForm.status}
                        onChange={e => setProjectForm({...projectForm, status: e.target.value})}
                    >
                        <option value="active">Active</option>
                        <option value="on-hold">On Hold</option>
                        <option value="completed">Completed</option>
                    </select>
                </div>
            </div>
            <button 
                type="submit" disabled={isSubmitting}
                className="w-full py-4 bg-bright-sky-900 text-white font-black uppercase tracking-widest rounded-xl hover:bg-black transition-all"
            >
                {isSubmitting ? 'Provisioning...' : 'Confirm Provisioning'}
            </button>
        </form>
      </Modal>

      {/* Assign Rapid Task Modal */}
      <Modal 
        isOpen={showTaskModal} 
        onClose={() => setShowTaskModal(false)} 
        title="Assign Rapid Task"
      >
        <form onSubmit={handleCreateTask} className="space-y-4">
            <div>
                <label className="text-micro mb-1 block uppercase">Task Title</label>
                <input 
                    type="text" required
                    className="w-full bg-bright-sky-50 border border-bright-sky-100 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary"
                    value={taskForm.title}
                    onChange={e => setTaskForm({...taskForm, title: e.target.value})}
                />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="text-micro mb-1 block uppercase">Project Link</label>
                    <select 
                        required
                        className="w-full bg-bright-sky-50 border border-bright-sky-100 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary"
                        value={taskForm.project}
                        onChange={e => setTaskForm({...taskForm, project: e.target.value})}
                    >
                        <option value="">Select Project</option>
                        {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                    </select>
                </div>
                <div>
                    <label className="text-micro mb-1 block uppercase">Intern Assignee</label>
                    <select 
                        required
                        className="w-full bg-bright-sky-50 border border-bright-sky-100 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary"
                        value={taskForm.assignedTo}
                        onChange={e => setTaskForm({...taskForm, assignedTo: e.target.value})}
                    >
                        <option value="">Select Intern</option>
                        {users.map(u => <option key={u._id} value={u._id}>{u.name}</option>)}
                    </select>
                </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
                <div>
                    <label className="text-micro mb-1 block uppercase">Priority</label>
                    <select 
                        className="w-full bg-bright-sky-50 border border-bright-sky-100 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary"
                        value={taskForm.priority}
                        onChange={e => setTaskForm({...taskForm, priority: e.target.value})}
                    >
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                        <option value="Critical">Critical</option>
                    </select>
                </div>
                <div>
                    <label className="text-micro mb-1 block uppercase">Type</label>
                    <select 
                        className="w-full bg-bright-sky-50 border border-bright-sky-100 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary"
                        value={taskForm.type}
                        onChange={e => setTaskForm({...taskForm, type: e.target.value})}
                    >
                        <option value="Development">Dev</option>
                        <option value="Design">Design</option>
                        <option value="QA">QA</option>
                    </select>
                </div>
                <div>
                    <label className="text-micro mb-1 block uppercase">Deadline</label>
                    <input 
                        type="date" required
                        className="w-full bg-bright-sky-50 border border-bright-sky-100 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary"
                        value={taskForm.dueDate}
                        onChange={e => setTaskForm({...taskForm, dueDate: e.target.value})}
                    />
                </div>
            </div>
            <button 
                type="submit" disabled={isSubmitting}
                className="w-full py-4 bg-primary text-white font-black uppercase tracking-widest rounded-xl shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
            >
                {isSubmitting ? 'Assigning...' : 'Assign Rapid Task'}
            </button>
        </form>
      </Modal>

      {/* Set Major Milestone Modal */}
      <Modal 
        isOpen={showMilestoneModal} 
        onClose={() => setShowMilestoneModal(false)} 
        title="Set Strategic Milestone"
      >
        <form onSubmit={handleCreateMilestone} className="space-y-4">
            <div>
                <label className="text-micro mb-1 block uppercase">Milestone Title</label>
                <input 
                    type="text" required
                    className="w-full bg-bright-sky-50 border border-bright-sky-100 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary"
                    placeholder="e.g., Beta Launch, Feature Freeze"
                    value={milestoneForm.title}
                    onChange={e => setMilestoneForm({...milestoneForm, title: e.target.value})}
                />
            </div>
            <div>
                <label className="text-micro mb-1 block uppercase">Associated Project</label>
                <select 
                    required
                    className="w-full bg-bright-sky-50 border border-bright-sky-100 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary"
                    value={milestoneForm.project}
                    onChange={e => setMilestoneForm({...milestoneForm, project: e.target.value})}
                >
                    <option value="">Select Project Link</option>
                    {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="text-micro mb-1 block uppercase">Deadline</label>
                    <input 
                        type="date" required
                        className="w-full bg-bright-sky-50 border border-bright-sky-100 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary"
                        value={milestoneForm.dueDate}
                        onChange={e => setMilestoneForm({...milestoneForm, dueDate: e.target.value})}
                    />
                </div>
                <div className="flex items-end pb-3">
                    <label className="flex items-center gap-3 cursor-pointer group">
                        <input 
                            type="checkbox"
                            className="w-5 h-5 rounded-md border-bright-sky-100 text-rose-500 focus:ring-rose-500 cursor-pointer"
                            checked={milestoneForm.critical}
                            onChange={e => setMilestoneForm({...milestoneForm, critical: e.target.checked})}
                        />
                        <span className="text-[11px] font-black uppercase text-bright-sky-800 group-hover:text-rose-600 transition-colors">Critical Path</span>
                    </label>
                </div>
            </div>
            <div>
                <label className="text-micro mb-1 block uppercase">Operational Context</label>
                <textarea 
                    className="w-full bg-bright-sky-50 border border-bright-sky-100 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary min-h-[80px]"
                    placeholder="Describe the significance of this milestone..."
                    value={milestoneForm.description}
                    onChange={e => setMilestoneForm({...milestoneForm, description: e.target.value})}
                ></textarea>
            </div>
            <button 
                type="submit" disabled={isSubmitting}
                className="w-full py-4 bg-amber-500 text-white font-black uppercase tracking-widest rounded-xl shadow-lg shadow-amber-100 hover:bg-amber-600 transition-all"
            >
                {isSubmitting ? 'Establishing...' : 'Confirm Strategic Milestone'}
            </button>
        </form>
      </Modal>
    </PageWrapper>
  );
}


