import { useEffect, useState, useMemo } from 'react';
import { projectsAPI, tasksAPI, milestonesAPI, usersAPI } from '../../api';
import PageWrapper from '../../components/PageWrapper';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function PMOProjects() {
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [milestones, setMilestones] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('active'); // active, delayed, priority
  const [selectedProject, setSelectedProject] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [isCreatingProject, setIsCreatingProject] = useState(false);
  const [createForm, setCreateForm] = useState({
      name: '', description: '', endDate: new Date().toISOString().split('T')[0], status: 'active', priority: 'Medium', progress: 0
  });

  const startEditing = () => {
      setEditForm(selectedProject);
      setIsEditing(true);
  };

  const handleSaveProject = async () => {
      try {
          await projectsAPI.update(selectedProject._id, editForm);
          setProjects(prev => prev.map(p => p._id === selectedProject._id ? { ...p, ...editForm } : p));
          setSelectedProject({ ...selectedProject, ...editForm });
          setIsEditing(false);
          toast.success('Project details updated successfully');
      } catch (err) {
          toast.error('Failed to update project details');
      }
  };

  const handleCreateProject = async () => {
      if (!createForm.name || !createForm.description) return toast.error('Name and description are required');
      try {
          const res = await projectsAPI.create(createForm);
          // since it's mock, we'll manually prepend if not returned
          const newProject = res.data?.data || { _id: Date.now().toString(), ...createForm, createdAt: new Date() };
          setProjects(prev => [newProject, ...prev]);
          setIsCreatingProject(false);
          setCreateForm({ name: '', description: '', endDate: new Date().toISOString().split('T')[0], status: 'active', priority: 'Medium', progress: 0 });
          toast.success('Project created successfully');
      } catch (err) {
          toast.error('Failed to create project');
      }
  };

  useEffect(() => {
    Promise.all([
      projectsAPI.getAll(),
      tasksAPI.getAll(),
      milestonesAPI.getAll(),
      usersAPI.getAll({ role: 'intern' })
    ]).then(([p, t, m, u]) => {
      setProjects(p.data.data);
      setTasks(t.data.data);
      setMilestones(m.data.data);
      setUsers(u.data.data);
    }).finally(() => setLoading(false));
  }, []);

  const stats = useMemo(() => {
    const active = projects.filter(p => p.status === 'active');
    const delayed = projects.filter(p => p.status === 'delayed');
    const completed = projects.filter(p => p.status === 'completed');
    const blockedTasks = tasks.filter(t => t.status === 'blocked');
    
    // Resource Allocation: map users to project counts
    const allocation = users.map(u => ({
        ...u,
        taskCount: tasks.filter(t => t.assignedTo?._id === u._id && t.status !== 'completed').length
    })).sort((a,b) => b.taskCount - a.taskCount);

    return { active, delayed, completed, blockedTasks, allocation };
  }, [projects, tasks, users]);

  const filteredProjects = useMemo(() => {
    if (activeTab === 'delayed') return stats.delayed;
    if (activeTab === 'priority') return projects.filter(p => p.priority === 'High');
    return stats.active;
  }, [activeTab, projects, stats]);

  if (loading) return <LoadingSpinner text="Loading Projects Hub..." />;

  return (
    <PageWrapper>
      <div className="flex-1 flex flex-col gap-6 min-h-0">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center shrink-0">
          <div>
            <h1 className="font-headline font-bold text-2xl text-slate-900 tracking-tight">Projects Hub</h1>
            <p className="text-slate-500 text-sm mt-0.5">Track progression, health, and resourcing for all initiatives</p>
          </div>

        </div>

        <div className="flex-1 flex flex-col xl:flex-row gap-6 min-h-0 min-w-0">
          
          {/* Main Workspace */}
          <div className="flex-1 flex flex-col gap-6 min-w-0 min-h-0">
            
            {/* Filter Tabs */}
            <div className="flex items-center gap-4 border-b border-slate-200 shrink-0">
                <button 
                    onClick={() => setActiveTab('active')}
                    className={`pb-3 text-[11px] font-bold uppercase tracking-wider border-b-2 transition-colors ${activeTab === 'active' ? 'border-primary text-primary' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
                >
                    Active Projects ({stats.active.length})
                </button>
                <button 
                    onClick={() => setActiveTab('delayed')}
                    className={`pb-3 text-[11px] font-bold uppercase tracking-wider border-b-2 transition-colors ${activeTab === 'delayed' ? 'border-rose-500 text-rose-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
                >
                    Delayed ({stats.delayed.length})
                </button>
                <button 
                    onClick={() => setActiveTab('priority')}
                    className={`pb-3 text-[11px] font-bold uppercase tracking-wider border-b-2 transition-colors ${activeTab === 'priority' ? 'border-amber-500 text-amber-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
                >
                    High Priority
                </button>
            </div>

            {/* Projects List */}
            <div className="flex-1 overflow-y-auto custom-scrollbar pr-1 space-y-4">
                {filteredProjects.map(p => {
                    const projectTasks = tasks.filter(t => t.project?._id === p._id);
                    const completedTasks = projectTasks.filter(t => t.status === 'completed').length;
                    const projectMilestones = milestones.filter(m => m.project?._id === p._id);
                    
                    return (
                    <div key={p._id} className="rounded-3xl border border-transparent shadow-sm hover:shadow-md hover:border-primary/30 transition-all p-6 theme-mint">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
                            <div>
                                <div className="flex items-center gap-3 mb-1">
                                    <h3 className="text-lg font-bold text-slate-900">{p.name}</h3>
                                    <StatusBadge status={p.status} />
                                    {p.priority === 'High' && <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-700">High Priority</span>}
                                </div>
                                <p className="text-xs text-slate-500">{p.description}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Deadline</p>
                                <p className="text-sm font-bold text-slate-800">{format(new Date(p.endDate), 'MMM d, yyyy')}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-5">
                            <div>
                                <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                                    <span>Progress</span>
                                    <span className={p.progress < 50 ? 'text-amber-600' : 'text-emerald-600'}>{p.progress}%</span>
                                </div>
                                <div className="w-full bg-slate-100 rounded-full h-1.5">
                                    <div className={`h-1.5 rounded-full ${p.progress < 50 ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ width: `${p.progress}%` }}></div>
                                </div>
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Task Completion</p>
                                <p className="text-xs font-bold text-slate-700">{completedTasks} / {projectTasks.length} Tasks</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Milestones</p>
                                <p className="text-xs font-bold text-slate-700">{projectMilestones.length} Tracked</p>
                            </div>
                        </div>

                        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                            <div className="flex items-center gap-2">
                                <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-[10px]">
                                    {p.manager?.name ? p.manager.name.charAt(0) : 'U'}
                                </div>
                                <span className="text-[11px] font-bold text-slate-600">PM: {p.manager?.name || 'Unassigned'}</span>
                            </div>
                            <button onClick={() => setSelectedProject(p)} className="text-primary hover:text-primary-focus text-xs font-bold flex items-center gap-1 transition-colors">
                                View Details <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                            </button>
                        </div>
                    </div>
                )})}
                {filteredProjects.length === 0 && (
                    <div className="bg-slate-50 rounded-3xl border border-dashed border-slate-200 p-12 text-center">
                        <span className="material-symbols-outlined text-4xl text-slate-300 mb-3 block">folder_open</span>
                        <h3 className="text-sm font-bold text-slate-700 mb-1">No projects found</h3>
                        <p className="text-xs text-slate-500">There are no projects matching this filter criteria.</p>
                    </div>
                )}
            </div>

          </div>

          {/* Context Panel */}
          <div className="w-full xl:w-80 flex flex-col gap-6 shrink-0 overflow-y-auto custom-scrollbar pr-1">
            


            {/* Project Insights */}
            <div className="rounded-3xl border border-transparent shadow-sm p-5 theme-blue">
              <h3 className="text-[10px] font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-primary text-[16px]">pie_chart</span> Portfolio Insights
              </h3>
              <div className="space-y-4">
                  <div>
                      <div className="flex justify-between text-xs mb-1">
                          <span className="text-slate-600 font-medium">Completed</span>
                          <span className="font-bold text-emerald-600">{stats.completed.length}</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-1">
                          <div className="h-1 rounded-full bg-emerald-500" style={{ width: `${(stats.completed.length / (projects.length || 1)) * 100}%` }}></div>
                      </div>
                  </div>
                  <div>
                      <div className="flex justify-between text-xs mb-1">
                          <span className="text-slate-600 font-medium">At Risk / Delayed</span>
                          <span className="font-bold text-rose-600">{stats.delayed.length}</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-1">
                          <div className="h-1 rounded-full bg-rose-500" style={{ width: `${(stats.delayed.length / (projects.length || 1)) * 100}%` }}></div>
                      </div>
                  </div>
              </div>
            </div>

            {/* Resource Allocation */}
            <div className="rounded-3xl border border-transparent shadow-sm p-5 flex-1 min-h-0 flex flex-col theme-orange">
              <h3 className="text-[10px] font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-1.5 shrink-0">
                <span className="material-symbols-outlined text-emerald-500 text-[16px]">groups</span> Resource Allocation
              </h3>
              <div className="space-y-3 overflow-y-auto custom-scrollbar pr-1">
                  {stats.allocation.slice(0, 5).map(u => (
                      <div key={u._id} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 text-[10px] font-bold">
                                  {u.name.charAt(0)}
                              </div>
                              <span className="text-xs font-bold text-slate-700">{u.name}</span>
                          </div>
                          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${u.taskCount > 3 ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-600'}`}>
                              {u.taskCount} Tasks
                          </span>
                      </div>
                  ))}
              </div>
            </div>

          </div>

        </div>
      </div>

      {/* Project Details Modal */}
      {selectedProject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
              <div className="rounded-3xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 theme-purple">
                  <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-start bg-slate-50 shrink-0">
                      <div className="flex-1 mr-4">
                          {isEditing ? (
                              <div className="space-y-3">
                                  <input 
                                      type="text" 
                                      className="w-full text-2xl font-bold text-slate-900 tracking-tight bg-white border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-primary"
                                      value={editForm.name || ''}
                                      onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                                  />
                                  <textarea 
                                      className="w-full text-sm text-slate-700 leading-relaxed bg-white border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-primary resize-none"
                                      rows="2"
                                      value={editForm.description || ''}
                                      onChange={(e) => setEditForm({...editForm, description: e.target.value})}
                                  />
                              </div>
                          ) : (
                              <>
                                  <div className="flex items-center gap-3 mb-2">
                                      <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{selectedProject.name}</h2>
                                      <StatusBadge status={selectedProject.status} />
                                  </div>
                                  <p className="text-sm text-slate-500 leading-relaxed">{selectedProject.description}</p>
                              </>
                          )}
                      </div>
                      <button onClick={() => { setSelectedProject(null); setIsEditing(false); }} className="p-2 hover:bg-slate-200 rounded-full transition-colors shrink-0">
                          <span className="material-symbols-outlined text-slate-500">close</span>
                      </button>
                  </div>
                  <div className="p-8 overflow-y-auto custom-scrollbar space-y-8 flex-1">
                      
                      {/* Project Meta */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Deadline</p>
                              {isEditing ? (
                                  <input 
                                      type="date"
                                      className="w-full text-sm font-bold text-slate-800 bg-white border border-slate-200 rounded px-2 py-1 focus:outline-none focus:border-primary"
                                      value={editForm.endDate ? new Date(editForm.endDate).toISOString().split('T')[0] : ''}
                                      onChange={(e) => setEditForm({...editForm, endDate: e.target.value})}
                                  />
                              ) : (
                                  <p className="text-sm font-bold text-slate-800">{format(new Date(selectedProject.endDate), 'MMM d, yyyy')}</p>
                              )}
                          </div>
                          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Status</p>
                              {isEditing ? (
                                  <select 
                                      className="w-full text-sm font-bold text-slate-800 bg-white border border-slate-200 rounded px-2 py-1 focus:outline-none focus:border-primary"
                                      value={editForm.status || ''}
                                      onChange={(e) => setEditForm({...editForm, status: e.target.value})}
                                  >
                                      <option value="active">Active</option>
                                      <option value="delayed">Delayed</option>
                                      <option value="completed">Completed</option>
                                  </select>
                              ) : (
                                  <p className="text-sm font-bold text-slate-800 capitalize">{selectedProject.status}</p>
                              )}
                          </div>
                          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Progress</p>
                              {isEditing ? (
                                  <div className="flex items-center gap-2">
                                      <input 
                                          type="number"
                                          min="0" max="100"
                                          className="w-16 text-sm font-bold text-slate-800 bg-white border border-slate-200 rounded px-2 py-1 focus:outline-none focus:border-primary"
                                          value={editForm.progress || 0}
                                          onChange={(e) => setEditForm({...editForm, progress: parseInt(e.target.value) || 0})}
                                      />
                                      <span className="text-sm text-slate-500">%</span>
                                  </div>
                              ) : (
                                  <p className={`text-sm font-bold ${selectedProject.progress < 50 ? 'text-amber-600' : 'text-emerald-600'}`}>{selectedProject.progress}%</p>
                              )}
                          </div>
                          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Priority</p>
                              {isEditing ? (
                                  <select 
                                      className="w-full text-sm font-bold text-slate-800 bg-white border border-slate-200 rounded px-2 py-1 focus:outline-none focus:border-primary"
                                      value={editForm.priority || ''}
                                      onChange={(e) => setEditForm({...editForm, priority: e.target.value})}
                                  >
                                      <option value="Low">Low</option>
                                      <option value="Medium">Medium</option>
                                      <option value="High">High</option>
                                  </select>
                              ) : (
                                  <p className={`text-sm font-bold ${selectedProject.priority === 'High' ? 'text-rose-600' : 'text-slate-800'}`}>{selectedProject.priority}</p>
                              )}
                          </div>
                      </div>

                      {/* Associated Tasks */}
                      <div>
                          <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                              <span className="material-symbols-outlined text-primary text-[18px]">task</span> Project Tasks
                          </h3>
                          <div className="space-y-3">
                              {tasks.filter(t => t.project?._id === selectedProject._id).map(t => (
                                  <div key={t._id} className="flex items-center justify-between p-4 border border-slate-100 rounded-2xl bg-white hover:border-primary/30 transition-colors">
                                      <div className="flex items-center gap-4">
                                          <StatusBadge status={t.status} />
                                          <p className="text-xs font-bold text-slate-800">{t.title}</p>
                                      </div>
                                      <span className="text-[10px] font-medium text-slate-500">{t.assignedTo?.name || 'Unassigned'}</span>
                                  </div>
                              ))}
                              {tasks.filter(t => t.project?._id === selectedProject._id).length === 0 && (
                                  <p className="text-xs text-slate-400 italic">No tasks currently assigned to this project.</p>
                              )}
                          </div>
                      </div>
                  </div>
                  <div className="p-6 border-t border-slate-100 bg-slate-50 shrink-0 flex justify-end gap-3">
                      <button onClick={() => { setIsEditing(false); setSelectedProject(null); }} className="px-6 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider text-slate-600 hover:bg-slate-200 transition-colors">
                          Close
                      </button>
                      {isEditing ? (
                          <button onClick={handleSaveProject} className="px-6 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider bg-emerald-500 text-white hover:bg-emerald-600 shadow-sm transition-colors flex items-center gap-2">
                              <span className="material-symbols-outlined text-[16px]">save</span> Save Changes
                          </button>
                      ) : (
                          <button onClick={startEditing} className="px-6 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider bg-primary text-white hover:bg-primary-focus shadow-sm transition-colors flex items-center gap-2">
                              <span className="material-symbols-outlined text-[16px]">edit</span> Edit Project
                          </button>
                      )}
                  </div>
              </div>
          </div>
      )}

      {/* Create Project Modal */}
      {isCreatingProject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
              <div className="rounded-3xl w-full max-w-2xl flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 theme-mint">
                  <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50 shrink-0">
                      <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                          <span className="material-symbols-outlined text-primary">rocket_launch</span> Launch New Project
                      </h2>
                      <button onClick={() => setIsCreatingProject(false)} className="p-2 hover:bg-slate-200 rounded-full transition-colors shrink-0">
                          <span className="material-symbols-outlined text-slate-500">close</span>
                      </button>
                  </div>
                  <div className="p-8 overflow-y-auto custom-scrollbar space-y-6">
                      
                      <div className="space-y-4">
                          <div>
                              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Project Name <span className="text-rose-500">*</span></label>
                              <input 
                                  type="text" 
                                  placeholder="E.g., Q3 Platform Overhaul"
                                  className="w-full text-sm font-bold text-slate-800 bg-white border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                                  value={createForm.name}
                                  onChange={(e) => setCreateForm({...createForm, name: e.target.value})}
                              />
                          </div>
                          <div>
                              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Description <span className="text-rose-500">*</span></label>
                              <textarea 
                                  placeholder="Describe the scope and objectives..."
                                  className="w-full text-sm text-slate-700 leading-relaxed bg-white border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary resize-none"
                                  rows="3"
                                  value={createForm.description}
                                  onChange={(e) => setCreateForm({...createForm, description: e.target.value})}
                              />
                          </div>
                      </div>

                      <div className="grid grid-cols-2 gap-6 pt-2">
                          <div>
                              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Target Deadline</label>
                              <input 
                                  type="date"
                                  className="w-full text-sm font-bold text-slate-800 bg-white border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:border-primary"
                                  value={createForm.endDate}
                                  onChange={(e) => setCreateForm({...createForm, endDate: e.target.value})}
                              />
                          </div>
                          <div>
                              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Priority Level</label>
                              <select 
                                  className="w-full text-sm font-bold text-slate-800 bg-white border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:border-primary"
                                  value={createForm.priority}
                                  onChange={(e) => setCreateForm({...createForm, priority: e.target.value})}
                              >
                                  <option value="Low">Low Priority</option>
                                  <option value="Medium">Medium Priority</option>
                                  <option value="High">High Priority</option>
                              </select>
                          </div>
                      </div>
                  </div>
                  <div className="p-6 border-t border-slate-100 bg-slate-50 shrink-0 flex justify-end gap-3">
                      <button onClick={() => setIsCreatingProject(false)} className="px-6 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider text-slate-600 hover:bg-slate-200 transition-colors">
                          Cancel
                      </button>
                      <button onClick={handleCreateProject} className="px-6 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider bg-primary text-white hover:bg-primary-focus shadow-sm transition-colors flex items-center gap-2">
                          <span className="material-symbols-outlined text-[16px]">add_box</span> Create Project
                      </button>
                  </div>
              </div>
          </div>
      )}

    </PageWrapper>
  );
}
