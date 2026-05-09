import { useEffect, useState, useMemo } from 'react';
import { projectsAPI, tasksAPI, milestonesAPI } from '../../api';
import PageWrapper from '../../components/PageWrapper';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import { format } from 'date-fns';

export default function PMOMonitoring() {
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [milestones, setMilestones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEscalationModal, setShowEscalationModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reschedulingId, setReschedulingId] = useState(null);
  const [isActioning, setIsActioning] = useState(false);

  useEffect(() => {
    Promise.all([
      projectsAPI.getAll(),
      tasksAPI.getAll(),
      milestonesAPI.getAll()
    ]).then(([p, t, m]) => {
      setProjects(p.data.data);
      setTasks(t.data.data);
      setMilestones(m.data.data);
    }).finally(() => setLoading(false));
  }, []);

  const handleIntervene = async (taskId) => {
      setIsActioning(true);
      try {
          const res = await tasksAPI.updateStatus(taskId, 'in_progress');
          if (res.data.success) {
              setTasks(prev => prev.map(t => t._id === taskId ? { ...t, status: 'in_progress' } : t));
              toast.success('Intervention successful: Task unblocked');
          }
      } catch (err) {
          toast.error('Intervention failed');
      } finally {
          setIsActioning(false);
      }
  };

  const handleReschedule = async (milestoneId, newDate) => {
      if (!newDate) return;
      setIsActioning(true);
      try {
          const res = await milestonesAPI.update(milestoneId, { dueDate: newDate, status: 'pending' });
          if (res.data.success) {
              setMilestones(prev => prev.map(m => m._id === milestoneId ? { ...m, dueDate: newDate, status: 'pending' } : m));
              setReschedulingId(null);
              toast.success('Milestone rescheduled successfully');
          }
      } catch (err) {
          toast.error('Rescheduling failed');
      } finally {
          setIsActioning(false);
      }
  };

  const stats = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const overdueTasks = tasks.filter(t => t.dueDate < today && t.status !== 'completed');
    const blockedTasks = tasks.filter(t => t.status === 'blocked');
    const delayedMilestones = milestones.filter(m => m.status === 'delayed' || (m.dueDate < today && m.status !== 'completed'));
    
    // Overall Health Calculation
    const totalItems = projects.length + tasks.length + milestones.length;
    const riskItems = overdueTasks.length + blockedTasks.length + delayedMilestones.length + projects.filter(p => p.status === 'delayed').length;
    const healthScore = totalItems > 0 ? Math.max(0, 100 - Math.round((riskItems / totalItems) * 200)) : 100;

    return { overdueTasks, blockedTasks, delayedMilestones, healthScore, riskItems };
  }, [projects, tasks, milestones]);

  if (loading) return <LoadingSpinner text="Connecting to Telemetry..." />;

  return (
    <PageWrapper>
      <div className="flex-1 flex flex-col gap-6 min-h-0">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center shrink-0">
          <div>
            <h1 className="font-headline font-bold text-2xl text-slate-900 tracking-tight flex items-center gap-2">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                </span>
                Live Monitoring
            </h1>
            <p className="text-slate-500 text-sm mt-0.5">Real-time execution oversight and delivery health</p>
          </div>
          <div className="flex items-center gap-4 mt-3 sm:mt-0  px-5 py-2 rounded-2xl border border-transparent shadow-sm theme-blue">
              <div className="text-right">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">System Health</p>
                  <p className={`text-xl font-black ${stats.healthScore > 80 ? 'text-emerald-600' : stats.healthScore > 50 ? 'text-amber-600' : 'text-rose-600'}`}>
                      {stats.healthScore}%
                  </p>
              </div>
          </div>
        </div>

        <div className="flex-1 flex flex-col xl:flex-row gap-6 min-h-0 min-w-0">
          
          {/* Main Workspace */}
          <div className="flex-1 flex flex-col gap-6 overflow-y-auto custom-scrollbar pr-1 min-w-0">
            
            {/* Delivery Health & Trends */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 shrink-0">
                <div className="bg-gradient-to-br from-slate-900 to-indigo-950 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-6 opacity-20">
                        <span className="material-symbols-outlined text-8xl">radar</span>
                    </div>
                    <h3 className="text-xs font-bold text-indigo-300 uppercase tracking-wider mb-4 relative z-10">Delivery Velocity</h3>
                    <div className="flex items-end gap-4 mb-6 relative z-10">
                        <div className="text-5xl font-black text-white">{tasks.filter(t => t.status === 'completed').length}</div>
                        <div className="text-sm text-indigo-200 font-medium pb-1 border-b border-indigo-500/50">Tasks Completed</div>
                    </div>
                    <div className="space-y-2 relative z-10">
                        <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-indigo-200">
                            <span>Sprint Goal Progress</span>
                            <span>{Math.round((tasks.filter(t => t.status === 'completed').length / (tasks.length || 1)) * 100)}%</span>
                        </div>
                        <div className="w-full bg-slate-800 rounded-full h-1.5">
                            <div className="h-1.5 rounded-full bg-indigo-500" style={{ width: `${Math.round((tasks.filter(t => t.status === 'completed').length / (tasks.length || 1)) * 100)}%` }}></div>
                        </div>
                    </div>
                </div>

                <div className="rounded-3xl border border-transparent shadow-sm p-6 theme-orange">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Sprint Status</h3>
                    <div className="space-y-4">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center text-amber-500 shrink-0">
                                <span className="material-symbols-outlined">pending_actions</span>
                            </div>
                            <div className="flex-1">
                                <div className="flex justify-between text-xs font-bold mb-1">
                                    <span className="text-slate-700">In Progress</span>
                                    <span className="text-slate-900">{tasks.filter(t => t.status === 'in_progress').length}</span>
                                </div>
                                <div className="w-full bg-slate-100 rounded-full h-1">
                                    <div className="h-1 rounded-full bg-amber-500" style={{ width: `${(tasks.filter(t => t.status === 'in_progress').length / (tasks.length || 1)) * 100}%` }}></div>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-500 shrink-0">
                                <span className="material-symbols-outlined">rule</span>
                            </div>
                            <div className="flex-1">
                                <div className="flex justify-between text-xs font-bold mb-1">
                                    <span className="text-slate-700">In Review</span>
                                    <span className="text-slate-900">{tasks.filter(t => t.status === 'review').length}</span>
                                </div>
                                <div className="w-full bg-slate-100 rounded-full h-1">
                                    <div className="h-1 rounded-full bg-indigo-500" style={{ width: `${(tasks.filter(t => t.status === 'review').length / (tasks.length || 1)) * 100}%` }}></div>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-rose-50 flex items-center justify-center text-rose-500 shrink-0">
                                <span className="material-symbols-outlined">gpp_bad</span>
                            </div>
                            <div className="flex-1">
                                <div className="flex justify-between text-xs font-bold mb-1">
                                    <span className="text-slate-700">Blocked</span>
                                    <span className="text-rose-600">{tasks.filter(t => t.status === 'blocked').length}</span>
                                </div>
                                <div className="w-full bg-slate-100 rounded-full h-1">
                                    <div className="h-1 rounded-full bg-rose-500" style={{ width: `${(tasks.filter(t => t.status === 'blocked').length / (tasks.length || 1)) * 100}%` }}></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Detailed Project Progress Tracking */}
            <div className="rounded-3xl border border-transparent shadow-sm flex-1 flex flex-col min-h-0 theme-purple">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
                    <h3 className="text-[11px] font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-primary text-[16px]">monitoring</span> Project Progress Tracking
                    </h3>
                </div>
                <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
                    {projects.map(p => (
                        <div key={p._id} className="border-b border-slate-100 pb-6 last:border-0 last:pb-0">
                            <div className="flex justify-between items-start mb-3">
                                <div>
                                    <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                                        {p.name}
                                        {p.status === 'delayed' && <span className="px-1.5 py-0.5 rounded text-[8px] bg-rose-100 text-rose-700 uppercase">Delayed</span>}
                                    </h4>
                                    <p className="text-[10px] text-slate-500 font-medium mt-0.5">Deadline: {format(new Date(p.endDate), 'MMM d, yyyy')}</p>
                                </div>
                                <div className="text-right">
                                    <span className="text-xl font-black text-slate-800">{p.progress}%</span>
                                </div>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-2 mb-3">
                                <div className={`h-2 rounded-full ${p.progress < 30 ? 'bg-rose-500' : p.progress < 70 ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ width: `${p.progress}%` }}></div>
                            </div>
                            
                            {/* Micro-metrics */}
                            <div className="grid grid-cols-3 gap-2">
                                <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Tasks</p>
                                    <p className="text-xs font-bold text-slate-700">{tasks.filter(t => t.project?._id === p._id).length}</p>
                                </div>
                                <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Milestones</p>
                                    <p className="text-xs font-bold text-slate-700">{milestones.filter(m => m.project?._id === p._id).length}</p>
                                </div>
                                <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Risk</p>
                                    <p className={`text-xs font-bold ${p.status === 'delayed' ? 'text-rose-600' : 'text-emerald-600'}`}>{p.status === 'delayed' ? 'High' : 'Low'}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

          </div>

          {/* Context Panel */}
          <div className="w-full xl:w-80 flex flex-col gap-6 shrink-0 overflow-y-auto custom-scrollbar pr-1">
            
            {/* Live Alerts */}
            <div className="rounded-3xl border border-rose-100 shadow-sm shadow-rose-50 p-5 theme-mint">
              <h3 className="text-[10px] font-bold text-rose-800 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-rose-500 text-[16px]">notifications_active</span> Live Alerts
              </h3>
              <div className="space-y-3">
                  {stats.delayedMilestones.map(m => (
                      <div key={m._id} className="p-3 bg-rose-50 rounded-xl border border-rose-100/50 flex gap-3 items-start">
                          <span className="material-symbols-outlined text-rose-500 text-[18px] mt-0.5">timer_off</span>
                          <div>
                              <p className="text-xs font-bold text-rose-900 leading-tight mb-1">Delayed Milestone</p>
                              <p className="text-[10px] text-rose-700">{m.title}</p>
                          </div>
                      </div>
                  ))}
                  {stats.blockedTasks.map(t => (
                      <div key={t._id} className="p-3 bg-rose-50 rounded-xl border border-rose-100/50 flex gap-3 items-start">
                          <span className="material-symbols-outlined text-rose-500 text-[18px] mt-0.5">block</span>
                          <div>
                              <p className="text-xs font-bold text-rose-900 leading-tight mb-1">Task Blocked</p>
                              <p className="text-[10px] text-rose-700">{t.title}</p>
                          </div>
                      </div>
                  ))}
                  {stats.delayedMilestones.length === 0 && stats.blockedTasks.length === 0 && (
                      <div className="text-center py-4 text-emerald-600">
                          <span className="material-symbols-outlined text-2xl mb-1">verified</span>
                          <p className="text-xs font-bold">No active alerts</p>
                      </div>
                  )}
              </div>
            </div>

            {/* Weekly Summary */}
            <div className="rounded-3xl border border-transparent shadow-sm p-5 theme-blue">
              <h3 className="text-[10px] font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-indigo-500 text-[16px]">calendar_view_week</span> Weekly Summary
              </h3>
              <div className="space-y-4">
                  <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-600 font-medium">Tasks Closed</span>
                      <span className="text-sm font-bold text-slate-900">{tasks.filter(t => t.status === 'completed').length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-600 font-medium">New Assignments</span>
                      <span className="text-sm font-bold text-slate-900">12</span>
                  </div>
                  <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-600 font-medium">Milestones Met</span>
                      <span className="text-sm font-bold text-emerald-600">{milestones.filter(m => m.status === 'completed').length}</span>
                  </div>
                  <div className="pt-3 border-t border-slate-100">
                      <button 
                        onClick={() => setShowReportModal(true)}
                        className="w-full text-center text-[10px] font-bold text-primary hover:text-primary-focus uppercase tracking-wider transition-colors"
                      >
                          View Report
                      </button>
                  </div>
              </div>
            </div>

            {/* Escalation Items */}
            {(stats.riskItems > 0) && (
                <div className="bg-amber-50 rounded-3xl border border-amber-100 shadow-sm p-5">
                  <h3 className="text-[10px] font-bold text-amber-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-amber-500 text-[16px]">priority_high</span> Needs Escalation
                  </h3>
                  <p className="text-xs text-amber-700 leading-relaxed mb-3">
                      There are currently {stats.riskItems} items marked as blocked or delayed that may require PM intervention.
                  </p>
                  <button 
                    onClick={() => setShowEscalationModal(true)}
                    className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-colors shadow-sm"
                  >
                      Review Escalations
                  </button>
                </div>
            )}

          </div>

        </div>
      </div>

      {/* Escalation Review Modal */}
      {showEscalationModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
              <div className="rounded-3xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 theme-orange">
                  <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-amber-50 shrink-0">
                      <h2 className="text-xl font-bold text-amber-900 tracking-tight flex items-center gap-2">
                          <span className="material-symbols-outlined text-amber-600">report_problem</span> Escalation Queue
                      </h2>
                      <button onClick={() => setShowEscalationModal(false)} className="p-2 hover:bg-amber-100 rounded-full transition-colors shrink-0">
                          <span className="material-symbols-outlined text-amber-900/50">close</span>
                      </button>
                  </div>
                  <div className="p-8 overflow-y-auto custom-scrollbar space-y-6">
                      <div className="space-y-4">
                          {stats.blockedTasks.map(t => (
                              <div key={t._id} className="p-4 rounded-2xl border border-rose-100 bg-rose-50/30 flex justify-between items-center">
                                  <div>
                                      <div className="flex items-center gap-2 mb-1">
                                          <span className="px-1.5 py-0.5 rounded text-[8px] bg-rose-100 text-rose-700 uppercase font-black">Blocked Task</span>
                                          <p className="text-xs font-bold text-slate-800">{t.title}</p>
                                      </div>
                                      <p className="text-[10px] text-slate-500">Project Link: {t.project?.name || 'Internal'}</p>
                                  </div>
                                  <button 
                                    disabled={isActioning}
                                    onClick={() => handleIntervene(t._id)} 
                                    className="px-3 py-1.5 rounded-lg bg-white border border-rose-200 text-rose-600 text-[10px] font-bold uppercase hover:bg-rose-50 transition-colors disabled:opacity-50"
                                  >
                                      {isActioning ? '...' : 'Intervene'}
                                  </button>
                              </div>
                          ))}
                          {stats.delayedMilestones.map(m => (
                              <div key={m._id} className="p-4 rounded-2xl border border-amber-100 bg-amber-50/30 flex flex-col gap-4">
                                  <div className="flex justify-between items-center">
                                      <div>
                                          <div className="flex items-center gap-2 mb-1">
                                              <span className="px-1.5 py-0.5 rounded text-[8px] bg-amber-100 text-amber-700 uppercase font-black">Delayed Milestone</span>
                                              <p className="text-xs font-bold text-slate-800">{m.title}</p>
                                          </div>
                                          <p className="text-[10px] text-slate-500">Project Link: {m.project?.name || 'Internal'}</p>
                                      </div>
                                      {reschedulingId !== m._id && (
                                          <button 
                                            disabled={isActioning}
                                            onClick={() => setReschedulingId(m._id)} 
                                            className="px-3 py-1.5 rounded-lg bg-white border border-amber-200 text-amber-600 text-[10px] font-bold uppercase hover:bg-amber-50 transition-colors disabled:opacity-50"
                                          >
                                              Reschedule
                                          </button>
                                      )}
                                  </div>
                                  
                                  {reschedulingId === m._id && (
                                      <div className="flex items-center gap-3 animate-in slide-in-from-top-2 duration-200">
                                          <input 
                                              type="date"
                                              className="flex-1 bg-white border border-amber-200 rounded-lg px-3 py-1.5 text-xs outline-none focus:border-amber-500"
                                              defaultValue={format(new Date(m.dueDate), 'yyyy-MM-dd')}
                                              id={`date-${m._id}`}
                                          />
                                          <button 
                                            onClick={() => handleReschedule(m._id, document.getElementById(`date-${m._id}`).value)}
                                            className="px-3 py-1.5 bg-amber-500 text-white text-[10px] font-bold uppercase rounded-lg hover:bg-amber-600 transition-colors"
                                          >
                                              Confirm
                                          </button>
                                          <button 
                                            onClick={() => setReschedulingId(null)}
                                            className="p-1.5 text-slate-400 hover:text-slate-600 transition-colors"
                                          >
                                              <span className="material-symbols-outlined text-sm">close</span>
                                          </button>
                                      </div>
                                  )}
                              </div>
                          ))}
                      </div>
                  </div>
                  <div className="p-6 border-t border-slate-100 bg-slate-50 shrink-0 flex justify-end">
                      <button onClick={() => setShowEscalationModal(false)} className="px-6 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider bg-slate-900 text-white hover:bg-black transition-colors">
                          Close Queue
                      </button>
                  </div>
              </div>
          </div>
      )}

      {/* Detailed Report Modal */}
      {showReportModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
              <div className="rounded-3xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 theme-purple">
                  <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-indigo-50 shrink-0">
                      <h2 className="text-xl font-bold text-indigo-900 tracking-tight flex items-center gap-2">
                          <span className="material-symbols-outlined text-indigo-600">analytics</span> Operational Intelligence Report
                      </h2>
                      <button onClick={() => setShowReportModal(false)} className="p-2 hover:bg-indigo-100 rounded-full transition-colors shrink-0">
                          <span className="material-symbols-outlined text-indigo-900/50">close</span>
                      </button>
                  </div>
                  <div className="p-8 overflow-y-auto custom-scrollbar space-y-8 flex-1">
                      
                      {/* Summary Section */}
                      <div>
                          <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Executive Summary</h3>
                          <p className="text-sm text-slate-700 leading-relaxed">
                              This report provides a high-fidelity overview of the current operational state. The system health is currently at <span className="font-bold text-indigo-600">{stats.healthScore}%</span>, 
                              reflecting a <span className="font-bold">{stats.healthScore > 80 ? 'stable' : 'monitored'}</span> delivery environment. 
                              We have successfully closed {tasks.filter(t => t.status === 'completed').length} tasks this period, maintaining a steady velocity.
                          </p>
                      </div>

                      {/* Detailed Metrics */}
                      <div className="grid grid-cols-2 gap-6">
                          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2 text-center">Delivery Velocity</p>
                              <div className="flex justify-center items-end gap-1 mb-2">
                                  <span className="text-2xl font-black text-slate-900">{tasks.filter(t => t.status === 'completed').length}</span>
                                  <span className="text-[10px] font-bold text-slate-500 pb-1">Units</span>
                              </div>
                              <p className="text-[9px] text-slate-500 text-center leading-tight">Total tasks transitioned to 'Completed' status within the monitoring window.</p>
                          </div>
                          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2 text-center">Strategic Alignment</p>
                              <div className="flex justify-center items-end gap-1 mb-2">
                                  <span className="text-2xl font-black text-emerald-600">{milestones.filter(m => m.status === 'completed').length}</span>
                                  <span className="text-[10px] font-bold text-emerald-500 pb-1">Met</span>
                              </div>
                              <p className="text-[9px] text-slate-500 text-center leading-tight">Major project milestones achieved, representing key value delivery points.</p>
                          </div>
                      </div>

                      {/* Risk Analysis */}
                      <div>
                          <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Risk & Impediment Analysis</h3>
                          <div className="space-y-3">
                              <div className="flex items-center justify-between text-sm">
                                  <span className="text-slate-600">Blocked Workflows</span>
                                  <span className="font-bold text-rose-600">{stats.blockedTasks.length} Issues</span>
                              </div>
                              <div className="w-full bg-slate-100 rounded-full h-1.5">
                                  <div className="h-1.5 rounded-full bg-rose-500" style={{ width: `${(stats.blockedTasks.length / (tasks.length || 1)) * 100}%` }}></div>
                              </div>
                              <p className="text-[10px] text-slate-500 italic">
                                  {stats.blockedTasks.length > 0 
                                    ? "Blocked items require immediate stakeholder intervention to resume velocity." 
                                    : "No critical blockages detected in the current workflow."}
                              </p>
                          </div>
                      </div>

                      {/* Operational Advice */}
                      <div className="p-4 bg-indigo-900 rounded-2xl text-white">
                          <div className="flex items-center gap-2 mb-2">
                              <span className="material-symbols-outlined text-indigo-300 text-sm">lightbulb</span>
                              <h4 className="text-[10px] font-black uppercase tracking-wider">PMO Recommendation</h4>
                          </div>
                          <p className="text-xs text-indigo-100 leading-relaxed">
                              {stats.healthScore > 90 
                                ? "Maintain current resource allocation. Velocity is optimal." 
                                : "Prioritize 'Intervention' actions on blocked tasks to recover system health score."}
                          </p>
                      </div>
                  </div>
                  <div className="p-6 border-t border-slate-100 bg-slate-50 shrink-0 flex justify-between gap-3">
                      <button 
                        onClick={() => { window.print(); }}
                        className="px-6 py-2.5 rounded-xl font-bold text-[10px] uppercase tracking-wider text-slate-600 hover:bg-slate-200 transition-colors flex items-center gap-2"
                      >
                          <span className="material-symbols-outlined text-sm">print</span> Export PDF
                      </button>
                      <button onClick={() => setShowReportModal(false)} className="px-6 py-2.5 rounded-xl font-bold text-[10px] uppercase tracking-wider bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-colors">
                          Close Report
                      </button>
                  </div>
              </div>
          </div>
      )}
    </PageWrapper>
  );
}

