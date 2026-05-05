import { useEffect, useState, useMemo } from 'react';
import { tasksAPI } from '../../api';
import PageWrapper from '../../components/PageWrapper';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function PMOApprovals() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');

  useEffect(() => {
    // We fetch all tasks so we can show Recently Approved as well
    tasksAPI.getAll().then(r => setTasks(r.data.data)).finally(() => setLoading(false));
  }, []);

  const stats = useMemo(() => {
    let pending = tasks.filter(t => t.status === 'review');
    const urgent = pending.filter(t => t.priority === 'High' || t.dueDate < new Date().toISOString().split('T')[0]);
    
    // Quick Metrics
    const approvedToday = tasks.filter(t => t.status === 'done' && (t.updatedAt || t.createdAt).split('T')[0] === new Date().toISOString().split('T')[0]);

    if (activeFilter === 'high') pending = pending.filter(t => t.priority === 'High');
    if (activeFilter === 'overdue') pending = pending.filter(t => t.dueDate < new Date().toISOString().split('T')[0]);
    if (activeFilter === 'mine') pending = pending.filter(t => t.reporterId === 'u3'); // Demo PMO user
    
    // List Logic
    let displayTasks = pending;
    if (activeFilter === 'approved') displayTasks = approvedToday;

    const recentlyApproved = tasks.filter(t => t.status === 'done').sort((a,b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt)).slice(0, 5);
    
    return { pending: displayTasks, urgent, recentlyApproved, approvedTodayCount: approvedToday.length, totalPendingCount: tasks.filter(t => t.status === 'review').length };
  }, [tasks, activeFilter]);

  const handleAction = async (id, action) => {
    try {
      if (action === 'approve') await tasksAPI.approve(id);
      else await tasksAPI.reject(id);
      
      // Update local state instead of refetching for immediate UI feedback
      setTasks(p => p.map(t => t._id === id ? { ...t, status: action === 'approve' ? 'done' : 'pending', updatedAt: new Date().toISOString() } : t));
      toast.success(`Task ${action}d`);
    } catch { toast.error('Action failed'); }
  };

  if (loading) return <LoadingSpinner text="Loading Approval Pipeline..." />;

  return (
    <PageWrapper>
      <div className="flex-1 flex flex-col gap-6 min-h-0">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center shrink-0">
          <div>
            <h1 className="font-headline font-bold text-2xl text-slate-900 tracking-tight">Approvals Pipeline</h1>
            <p className="text-slate-500 text-sm mt-0.5">Live decision queue, task submissions, and escalations</p>
          </div>
        </div>

        <div className="flex-1 flex flex-col xl:flex-row gap-6 min-h-0">
          
          {/* Main Workspace */}
          <div className="flex-1 flex flex-col gap-6 overflow-y-auto custom-scrollbar pr-2 pb-4 min-w-0">
            
            {/* Pending Approvals */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="text-[11px] font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-indigo-500 text-[16px]">
                            {activeFilter === 'approved' ? 'task_alt' : 'pending_actions'}
                        </span> 
                        {activeFilter === 'approved' ? 'Approved Today' : 'Pending Review'} ({stats.pending.length})
                    </h3>
                </div>
                <div className="p-6 space-y-4 bg-slate-50/50">
                    {stats.pending.map(t => (
                        <div key={t._id} className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow p-5 relative overflow-hidden">
                            {t.priority === 'High' && <div className="absolute top-0 left-0 w-1 h-full bg-rose-500"></div>}
                            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        <h3 className="text-sm font-bold text-slate-900">{t.title}</h3>
                                        <StatusBadge status={t.status} />
                                    </div>
                                    <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider mb-2">Project: {t.project?.name || 'Unassigned'}</p>
                                    <p className="text-xs text-slate-600 leading-relaxed mb-4 line-clamp-2">{t.description}</p>
                                    
                                    <div className="flex items-center gap-4 text-[10px] font-medium text-slate-500">
                                        <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[14px]">person</span> {t.assignedTo?.name || 'Unassigned'}</span>
                                        <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[14px]">calendar_today</span> {t.status === 'done' ? 'Completed' : 'Submitted'} {format(new Date(t.updatedAt || t.createdAt), 'MMM d, yyyy')}</span>
                                    </div>
                                </div>
                                {t.status === 'review' && (
                                    <div className="flex gap-2 shrink-0 md:flex-col">
                                        <button
                                            onClick={() => handleAction(t._id, 'approve')}
                                            className="flex-1 md:flex-none px-4 py-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-500 hover:text-white border border-emerald-100 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5"
                                        >
                                            <span className="material-symbols-outlined text-base">check</span> Approve
                                        </button>
                                        <button
                                            onClick={() => handleAction(t._id, 'reject')}
                                            className="flex-1 md:flex-none px-4 py-2 bg-rose-50 text-rose-700 hover:bg-rose-500 hover:text-white border border-rose-100 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5"
                                        >
                                            <span className="material-symbols-outlined text-base">close</span> Reject
                                        </button>
                                    </div>
                                )}
                                {t.status === 'done' && (
                                    <div className="shrink-0 flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-100 font-bold text-[10px] uppercase">
                                        <span className="material-symbols-outlined text-sm">verified</span> Verified
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                    {stats.pending.length === 0 && (
                        <div className="text-center py-10 bg-white rounded-2xl border border-dashed border-slate-200">
                            <span className="material-symbols-outlined text-4xl text-emerald-400 mb-2 block">task_alt</span>
                            <p className="text-sm font-bold text-slate-800">Inbox Zero!</p>
                            <p className="text-xs text-slate-500 mt-1">All task submissions have been reviewed.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Recently Approved Log */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="text-[11px] font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-emerald-500 text-[16px]">history</span> Recently Approved
                    </h3>
                </div>
                <div className="p-0 overflow-x-auto">
                    <table className="w-full text-left text-xs whitespace-nowrap">
                        <thead className="bg-slate-50 text-[10px] font-bold text-slate-500 uppercase tracking-wider sticky top-0 shadow-sm z-10">
                            <tr>
                                <th className="px-6 py-3">Task Details</th>
                                <th className="px-6 py-3">Assignee</th>
                                <th className="px-6 py-3">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {stats.recentlyApproved.map(t => (
                                <tr key={t._id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-6 py-3">
                                        <p className="font-bold text-slate-800 truncate max-w-[200px]">{t.title}</p>
                                    </td>
                                    <td className="px-6 py-3 text-slate-600">{t.assignedTo?.name || 'Unassigned'}</td>
                                    <td className="px-6 py-3">
                                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[9px] font-bold uppercase tracking-wider">Approved</span>
                                    </td>
                                </tr>
                            ))}
                            {stats.recentlyApproved.length === 0 && (
                                <tr>
                                    <td colSpan="3" className="px-6 py-8 text-center text-slate-400 text-xs">No recent approvals found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

          </div>

          {/* Context Panel */}
          <div className="w-full xl:w-80 flex flex-col gap-6 shrink-0 overflow-y-auto custom-scrollbar pr-1 pb-4">
            
            {/* Approval Summary Metrics */}
            <div className="grid grid-cols-2 gap-4">
                <button 
                    onClick={() => setActiveFilter('all')}
                    className={`rounded-3xl border transition-all p-4 text-center ${activeFilter !== 'approved' ? 'bg-indigo-50 border-indigo-100 shadow-inner scale-95' : 'bg-white border-slate-100 shadow-sm hover:border-indigo-100'}`}
                >
                    <p className="text-2xl font-black text-indigo-700">{stats.totalPendingCount}</p>
                    <p className="text-[9px] font-bold text-indigo-600 uppercase tracking-wider mt-1">Pending Review</p>
                </button>
                <button 
                    onClick={() => setActiveFilter(activeFilter === 'approved' ? 'all' : 'approved')}
                    className={`rounded-3xl border transition-all p-4 text-center ${activeFilter === 'approved' ? 'bg-emerald-50 border-emerald-100 shadow-inner scale-95' : 'bg-white border-slate-100 shadow-sm hover:border-emerald-100'}`}
                >
                    <p className="text-2xl font-black text-emerald-700">{stats.approvedTodayCount}</p>
                    <p className="text-[9px] font-bold text-emerald-600 uppercase tracking-wider mt-1">Approved Today</p>
                </button>
            </div>

            {/* Urgent Reviews */}
            {(stats.urgent.length > 0) && (
              <div className="bg-rose-50 rounded-3xl border border-rose-100 shadow-sm p-5">
                <h3 className="text-[10px] font-bold text-rose-800 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-rose-500 text-[16px]">notifications_active</span> Urgent Reviews
                </h3>
                <div className="space-y-3">
                    {stats.urgent.map(t => (
                        <div key={t._id} className="bg-white p-3 rounded-xl border border-rose-200/50">
                            <p className="text-xs font-bold text-slate-800 mb-0.5 truncate">{t.title}</p>
                            <p className="text-[10px] text-rose-600 font-medium">{t.priority === 'High' ? 'High Priority' : 'Overdue'}</p>
                        </div>
                    ))}
                </div>
              </div>
            )}

            {/* Quick Filters */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-5">
              <h3 className="text-[10px] font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-slate-500 text-[16px]">filter_alt</span> Quick Filters
              </h3>
              <div className="space-y-2">
                  <button 
                      onClick={() => setActiveFilter(activeFilter === 'high' ? 'all' : 'high')}
                      className={`w-full text-left px-3 py-2 text-xs font-bold rounded-lg transition-colors ${activeFilter === 'high' ? 'bg-primary text-white shadow-sm' : 'bg-slate-50 hover:bg-slate-100 text-slate-700'}`}>
                      High Priority Only
                  </button>
                  <button 
                      onClick={() => setActiveFilter(activeFilter === 'overdue' ? 'all' : 'overdue')}
                      className={`w-full text-left px-3 py-2 text-xs font-bold rounded-lg transition-colors ${activeFilter === 'overdue' ? 'bg-primary text-white shadow-sm' : 'bg-slate-50 hover:bg-slate-100 text-slate-700'}`}>
                      Overdue Submissions
                  </button>
                  <button 
                      onClick={() => setActiveFilter(activeFilter === 'mine' ? 'all' : 'mine')}
                      className={`w-full text-left px-3 py-2 text-xs font-bold rounded-lg transition-colors ${activeFilter === 'mine' ? 'bg-primary text-white shadow-sm' : 'bg-slate-50 hover:bg-slate-100 text-slate-700'}`}>
                      My Projects Only
                  </button>
              </div>
            </div>

          </div>

        </div>
      </div>
    </PageWrapper>
  );
}
