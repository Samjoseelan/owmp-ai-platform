import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { usersAPI, tasksAPI, attendanceAPI, documentsAPI, performanceAPI } from '../../api';
import PageWrapper from '../../components/PageWrapper';
import LoadingSpinner from '../../components/LoadingSpinner';
import InternDetailModal from '../../components/InternDetailModal';
import { format } from 'date-fns';

function StatWidget({ label, value, icon, color, trend }) {
  const colors = {
    blue: 'bg-blue-50 text-blue-600 border-blue-100',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    teal: 'bg-teal-50 text-teal-600 border-teal-100',
    amber: 'bg-amber-50 text-amber-600 border-amber-100',
    rose: 'bg-rose-50 text-rose-600 border-rose-100',
    indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
  };

  return (
    <div className="rounded-2xl border border-transparent p-4 shadow-sm hover:shadow-md transition-shadow theme-purple">
      <div className="flex justify-between items-start mb-3">
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center border ${colors[color]}`}>
          <span className="material-symbols-outlined text-[20px]">{icon}</span>
        </div>
        {trend && (
          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-lg ${trend.includes('+') ? 'text-emerald-600 bg-emerald-50' : 'text-rose-600 bg-rose-50'}`}>
            {trend}
          </span>
        )}
      </div>
      <p className="text-2xl font-black text-slate-900 leading-none">{value}</p>
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-2">{label}</p>
    </div>
  );
}

export default function HRDashboard() {
  const navigate = useNavigate();
  const [interns, setInterns] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [evaluations, setEvaluations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const loadData = async () => {
    try {
      const [usersRes, tasksRes, attRes, docsRes, evalRes] = await Promise.all([
        usersAPI.getAll({ role: 'intern' }),
        tasksAPI.getAll(),
        attendanceAPI.getAll(),
        documentsAPI.getAll({ limit: 5 }),
        performanceAPI.getAll()
      ]);
      setInterns(usersRes.data.data || []);
      setTasks(tasksRes.data.data || []);
      setAttendance(attRes.data.data || []);
      setDocuments(docsRes.data.data || []);
      setEvaluations(evalRes.data.data || []);
    } catch (err) {
      console.error('Failed to load HR data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const stats = useMemo(() => {
    const today = format(new Date(), 'yyyy-MM-dd');
    const todayAtt = attendance.filter(a => a.date === today);
    return {
      total: interns.length,
      activeTasks: tasks.filter(t => t.status !== 'done').length,
      presentToday: todayAtt.filter(a => a.status === 'present').length,
      absentToday: todayAtt.filter(a => a.status === 'absent').length,
      onLeave: todayAtt.filter(a => a.status === 'leave').length,
      avgScore: evaluations.length ? (evaluations.reduce((acc, curr) => acc + curr.overallScore, 0) / evaluations.length).toFixed(1) : 'N/A',
    };
  }, [interns, tasks, attendance, evaluations]);

  const openInternDetails = (id) => {
    setSelectedId(id);
    setIsModalOpen(true);
  };

  if (loading) return <LoadingSpinner text="Loading Operational Workspace..." />;

  return (
    <PageWrapper>
      <div className="flex-1 flex flex-col gap-6 min-h-0">
        
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center shrink-0">
          <div>
            <h1 className="font-headline font-bold text-2xl text-slate-900 tracking-tight">HR Control Center</h1>
            <p className="text-slate-500 text-sm mt-0.5">Global oversight of talent, operations, and compliance</p>
          </div>
          <div className="flex items-center gap-3 mt-3 sm:mt-0">
            <button onClick={() => navigate('/hr/attendance')} className="flex items-center gap-2 bg-white border border-slate-200 px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-all shadow-sm">
              <span className="material-symbols-outlined text-[18px]">how_to_reg</span> Daily Roll Call
            </button>
            <button onClick={() => navigate('/hr/onboarding')} className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-primary/90 transition-all shadow-sm shadow-primary/20">
              <span className="material-symbols-outlined text-[18px]">person_add</span> Onboard Intern
            </button>
          </div>
        </div>

        {/* Dense Dashboard Content */}
        <div className="flex-1 flex flex-col xl:flex-row gap-6 min-h-0">
          
          {/* Main Workspace Area */}
          <div className="flex-1 flex flex-col gap-6 overflow-y-auto custom-scrollbar pr-1 min-w-0">
            
            {/* KPI Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 shrink-0">
              <StatWidget label="Active Interns" value={stats.total} icon="groups" color="blue" trend="+2%" />
              <StatWidget label="Avg Performance" value={stats.avgScore} icon="monitoring" color="emerald" trend="+0.4" />
              <StatWidget label="Present Today" value={stats.presentToday} icon="event_available" color="teal" />
              <StatWidget label="Active Projects" value="4" icon="account_tree" color="indigo" />
            </div>

            {/* Main Content Split */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-0 shrink-0">
                {/* Recent Interns Section */}
                <div className="rounded-3xl border border-transparent shadow-sm flex flex-col min-h-0 theme-mint">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
                    <h3 className="text-[11px] font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-indigo-500 text-[16px]">recent_actors</span> Recent Interns
                    </h3>
                    <button onClick={() => navigate('/hr/attendance')} className="text-[10px] font-bold text-primary hover:underline">View All</button>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                    {interns.slice(0, 5).map(u => (
                        <div key={u._id} onClick={() => openInternDetails(u._id)} className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-primary/30 hover:bg-slate-50 cursor-pointer transition-all">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-primary/5 text-primary flex items-center justify-center font-black text-xs border border-primary/10">
                                {u.name.split(' ').map(n => n[0]).join('')}
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-slate-800">{u.name}</p>
                                    <p className="text-[10px] text-slate-500">{u.department}</p>
                                </div>
                            </div>
                            <span className={`px-2 py-1 rounded-md text-[9px] font-bold uppercase ${u.status === 'active' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                                {u.status}
                            </span>
                        </div>
                    ))}
                </div>
                </div>

                {/* Recent Activity / Evaluations Section */}
                <div className="rounded-3xl border border-transparent shadow-sm flex flex-col min-h-0 theme-blue">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
                    <h3 className="text-[11px] font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-amber-500 text-[16px]">dynamic_feed</span> Recent Evaluations
                    </h3>
                    <button onClick={() => navigate('/hr/performance')} className="text-[10px] font-bold text-primary hover:underline">Go to Performance</button>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                    {evaluations.slice(0,4).map(e => (
                        <div key={e._id} className="p-3 rounded-xl border border-slate-100 bg-slate-50">
                            <div className="flex justify-between items-center mb-2">
                                <p className="text-xs font-bold text-slate-800">{e.user.name}</p>
                                <span className="text-xs font-black text-primary">{e.overallScore}/10</span>
                            </div>
                            <p className="text-[10px] text-slate-500 line-clamp-2">"{e.feedback}"</p>
                            <div className="flex items-center gap-2 mt-2">
                                <span className="material-symbols-outlined text-[12px] text-slate-400">person</span>
                                <span className="text-[9px] text-slate-400 font-medium">By {e.evaluator.name}</span>
                            </div>
                        </div>
                    ))}
                </div>
                </div>
            </div>

            {/* Operational Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 shrink-0">
              <div className="rounded-3xl border border-transparent shadow-sm p-5 theme-orange">
                <h3 className="text-[11px] font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-rose-500 text-[16px]">rocket_launch</span> Recruitment Pipeline
                </h3>
                <div className="space-y-4">
                  {[
                    { stage: 'Application Review', count: 42, color: 'bg-blue-500' },
                    { stage: 'Technical Assessment', count: 18, color: 'bg-indigo-500' },
                    { stage: 'PM Interview', count: 7, color: 'bg-amber-500' },
                    { stage: 'Final Selection', count: 3, color: 'bg-emerald-500' },
                  ].map((item, i) => (
                    <div key={i} className="space-y-1.5">
                      <div className="flex justify-between items-center text-[11px] font-bold">
                        <span className="text-slate-600">{item.stage}</span>
                        <span className="text-slate-900">{item.count}</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className={`h-full ${item.color}`} style={{ width: `${(item.count / 42) * 100}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-3xl border border-transparent shadow-sm p-5 theme-purple">
                <h3 className="text-[11px] font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-primary text-[16px]">verified</span> Compliance Check
                </h3>
                <div className="space-y-3">
                  {[
                    { label: 'Document Verification', status: '95%', icon: 'task_alt', color: 'text-emerald-500' },
                    { label: 'Security Clearance', status: '88%', icon: 'verified_user', color: 'text-blue-500' },
                    { label: 'Policy Acceptance', status: '100%', icon: 'fact_check', color: 'text-indigo-500' },
                    { label: 'Training Modules', status: '72%', icon: 'model_training', color: 'text-amber-500' },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-100 hover:border-primary/20 transition-all cursor-pointer">
                      <div className="flex items-center gap-3">
                        <span className={`material-symbols-outlined text-[18px] ${item.color}`}>{item.icon}</span>
                        <span className="text-[11px] font-bold text-slate-700">{item.label}</span>
                      </div>
                      <span className="text-[11px] font-black text-slate-900">{item.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>

          {/* Right Sidebar Area - Context Panel */}
          <div className="w-full xl:w-80 flex flex-col gap-6 shrink-0 overflow-y-auto custom-scrollbar pr-1">
            
            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-3">
                <button onClick={() => navigate('/hr/onboarding')} className="flex flex-col items-center justify-center p-4 bg-primary text-white rounded-2xl hover:bg-primary/90 transition-all shadow-sm shadow-primary/20">
                    <span className="material-symbols-outlined mb-1">person_add</span>
                    <span className="text-[10px] font-bold uppercase tracking-wider">Add Intern</span>
                </button>
                <button onClick={() => navigate('/hr/documents')} className="flex flex-col items-center justify-center p-4  border border-slate-200 text-slate-700 rounded-2xl hover:bg-slate-50 transition-all shadow-sm theme-mint">
                    <span className="material-symbols-outlined mb-1">upload_file</span>
                    <span className="text-[10px] font-bold uppercase tracking-wider">Upload Doc</span>
                </button>
            </div>

            {/* Today's Summary */}
            <div className="rounded-3xl border border-transparent shadow-sm p-5 theme-blue">
              <h3 className="text-[10px] font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-teal-500 text-[16px]">today</span> Today's Summary
              </h3>
              <div className="space-y-3">
                  <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded-xl">
                      <span className="text-[11px] font-medium text-slate-600">Present</span>
                      <span className="text-xs font-bold text-slate-900">{stats.presentToday}</span>
                  </div>
                  <div className="flex justify-between items-center bg-rose-50 p-2.5 rounded-xl">
                      <span className="text-[11px] font-medium text-rose-700">Absent</span>
                      <span className="text-xs font-bold text-rose-900">{stats.absentToday}</span>
                  </div>
                  <div className="flex justify-between items-center bg-amber-50 p-2.5 rounded-xl">
                      <span className="text-[11px] font-medium text-amber-700">On Leave</span>
                      <span className="text-xs font-bold text-amber-900">{stats.onLeave}</span>
                  </div>
              </div>
            </div>

            {/* Recent Documents */}
            <div className="rounded-3xl border border-transparent shadow-sm p-5 flex-1 min-h-0 theme-orange">
              <h3 className="text-[10px] font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-primary text-[16px]">folder_open</span> Recent Assets
              </h3>
              <div className="space-y-3 overflow-y-auto custom-scrollbar pr-1">
                {documents.map(doc => (
                  <div key={doc._id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 cursor-pointer group border border-transparent hover:border-slate-100">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-primary/10 group-hover:text-primary transition-all">
                      <span className="material-symbols-outlined text-[18px]">description</span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-slate-700 truncate">{doc.name}</p>
                      <p className="text-[9px] text-slate-400 font-medium uppercase">{doc.size} • {doc.category}</p>
                    </div>
                  </div>
                ))}
              </div>
              <button onClick={() => navigate('/hr/documents')} className="mt-5 w-full py-2 bg-slate-50 border border-slate-100 rounded-xl text-[10px] font-bold text-slate-600 hover:bg-slate-100 transition-all uppercase tracking-wider">
                Browse Archive
              </button>
            </div>

          </div>

        </div>
      </div>

      <InternDetailModal 
        internId={selectedId} 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </PageWrapper>
  );
}
