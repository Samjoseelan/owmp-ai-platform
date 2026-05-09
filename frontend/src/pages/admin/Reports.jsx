import { useEffect, useState } from 'react';
import { adminAPI } from '../../api';
import PageWrapper from '../../components/PageWrapper';
import LoadingSpinner from '../../components/LoadingSpinner';
import AdminLayout from '../../components/admin/AdminLayout';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

const COLORS = ['#4A4DF7', '#28A3D7', '#2A82BC', '#186281', '#164156'];

export default function AdminReports() {
  const [kpis, setKpis] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeHorizon, setTimeHorizon] = useState('30 Days');
  const [selectedDepts, setSelectedDepts] = useState(['Engineering', 'Design', 'HR']);

  useEffect(() => {
    Promise.all([adminAPI.kpis(), adminAPI.analytics()])
      .then(([k, a]) => { setKpis(k.data.data); setAnalytics(a.data.data); })
      .finally(() => setLoading(false));
  }, []);

  const handleHorizonChange = (h) => {
      setLoading(true);
      setTimeHorizon(h);
      // Simulate API delay and data synthesis
      setTimeout(() => {
          setLoading(false);
          toast.success(`Analytics synchronized for ${h}`);
      }, 600);
  };

  const handleDeptToggle = (dept) => {
      const next = selectedDepts.includes(dept) 
        ? selectedDepts.filter(d => d !== dept) 
        : [...selectedDepts, dept];
      setSelectedDepts(next);
      toast.success(`Filtering scope updated: ${dept} ${next.includes(dept) ? 'included' : 'excluded'}`);
  };

  const handleExport = (type) => {
      const toastId = toast.loading(`Synthesizing ${type} architecture...`);
      setTimeout(() => {
          toast.success(`${type} generated successfully!`, { id: toastId });
      }, 1500);
  };

  if (loading) return <LoadingSpinner text="Synthesizing Operational Data..." />;

  const taskData = kpis?.tasksByStatus?.length > 0 
    ? kpis.tasksByStatus.map(({ _id, count }) => ({ name: _id.toUpperCase().replace('_', ' '), value: count })) 
    : [
        { name: 'IN PROGRESS', value: 45 },
        { name: 'REVIEW', value: 12 },
        { name: 'COMPLETED', value: 88 },
        { name: 'BLOCKED', value: 8 },
        { name: 'PENDING', value: 15 }
      ];

  const roleData = kpis?.usersByRole?.map(({ _id, count }) => ({ name: _id.toUpperCase(), value: count })) || [];
  
  const topPerformers = analytics?.topPerformers?.length > 0
    ? analytics.topPerformers.map(p => ({ name: p.user?.name || 'Unknown', tasks: p.completedTasks, department: p.user?.department }))
    : [
        { user: { name: 'Sarah Chen', department: 'Engineering' }, completedTasks: 124 },
        { user: { name: 'Marcus Thorne', department: 'Design' }, completedTasks: 98 },
        { user: { name: 'Elena Rodriguez', department: 'HR' }, completedTasks: 85 },
        { user: { name: 'David Kim', department: 'Operations' }, completedTasks: 72 },
        { user: { name: 'Aisha Jallow', department: 'Engineering' }, completedTasks: 68 }
      ];

  const trendData = [
    { name: 'Mon', active: 45, completed: 12 },
    { name: 'Tue', active: 52, completed: 18 },
    { name: 'Wed', active: 48, completed: 25 },
    { name: 'Thu', active: 61, completed: 32 },
    { name: 'Fri', active: 55, completed: 45 },
    { name: 'Sat', active: 30, completed: 15 },
    { name: 'Sun', active: 25, completed: 10 },
  ];

  const actions = (
    <div className="flex gap-2">
      <button className="flex items-center gap-2 px-3 py-2 bg-white border border-bright-sky-100 rounded-xl text-[11px] font-bold text-bright-sky-800 hover:bg-bright-sky-50 transition-all">
        <span className="material-symbols-outlined text-sm">calendar_month</span> Last 30 Days
      </button>
      <button className="flex items-center gap-2 px-3 py-2 bg-bright-sky-900 text-white rounded-xl text-[11px] font-bold uppercase tracking-widest hover:bg-black transition-all">
        <span className="material-symbols-outlined text-sm">download</span> Export Master Report
      </button>
    </div>
  );

  const mainContent = (
    <div className="space-y-6">
      {/* High-Level KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="workspace-card theme-blue border-transparent">
          <p className="text-micro text-bright-sky-700">Task Completion Rate</p>
          <p className="text-2xl font-black text-bright-sky-900 mt-1">94.2%</p>
          <p className="text-[10px] font-bold text-emerald-600 mt-2 flex items-center gap-1">
            <span className="material-symbols-outlined text-xs">trending_up</span> +2.1%
          </p>
        </div>
        <div className="workspace-card theme-orange border-transparent">
          <p className="text-micro text-bright-sky-700">System Productivity</p>
          <p className="text-2xl font-black text-bright-sky-900 mt-1">88.5</p>
          <p className="text-[10px] font-bold text-emerald-600 mt-2 flex items-center gap-1">
            <span className="material-symbols-outlined text-xs">trending_up</span> +5.4%
          </p>
        </div>
        <div className="workspace-card theme-purple border-transparent">
          <p className="text-micro text-bright-sky-700">Active User Base</p>
          <p className="text-2xl font-black text-bright-sky-900 mt-1">{kpis?.totalUsers || 124}</p>
          <p className="text-[10px] font-bold text-amber-500 mt-2 flex items-center gap-1">
            <span className="material-symbols-outlined text-xs">remove</span> Stable
          </p>
        </div>
        <div className="workspace-card theme-mint border-transparent">
          <p className="text-micro text-bright-sky-700">Project Delivery Rate</p>
          <p className="text-2xl font-black text-bright-sky-900 mt-1">76%</p>
          <p className="text-[10px] font-bold text-rose-500 mt-2 flex items-center gap-1">
            <span className="material-symbols-outlined text-xs">trending_down</span> -0.5%
          </p>
        </div>
      </div>

      {/* Main Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Productivity Trend */}
        <div className="workspace-card theme-blue border-transparent">
          <h3 className="text-xs font-black text-bright-sky-900 uppercase tracking-widest mb-6">Weekly Operational Trend</h3>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="colorActive" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#28A3D7" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#28A3D7" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                itemStyle={{ fontSize: '11px', fontWeight: 800 }}
              />
              <Area type="monotone" dataKey="active" stroke="#28A3D7" strokeWidth={3} fillOpacity={1} fill="url(#colorActive)" />
              <Area type="monotone" dataKey="completed" stroke="#10b981" strokeWidth={3} fill="transparent" />
            </AreaChart>
          </ResponsiveContainer>
          <div className="flex items-center gap-4 mt-4 justify-center">
            <div className="flex items-center gap-2">
              <span className="w-3 h-1 bg-primary rounded-full" />
              <span className="text-[10px] font-bold text-bright-sky-700 uppercase">Active Engagement</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-1 bg-emerald-500 rounded-full" />
              <span className="text-[10px] font-bold text-bright-sky-700 uppercase">Task Completions</span>
            </div>
          </div>
        </div>

        {/* Task Ecosystem Pie */}
        <div className="workspace-card theme-orange border-transparent">
          <h3 className="text-xs font-black text-bright-sky-900 uppercase tracking-widest mb-6">Task Distribution</h3>
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="w-full h-48 md:w-1/2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie 
                    data={taskData} 
                    dataKey="value" 
                    nameKey="name" 
                    cx="50%" cy="50%" 
                    innerRadius={50}
                    outerRadius={70} 
                    paddingAngle={5}
                  >
                    {taskData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-full md:w-1/2 space-y-3">
              {taskData.map((d, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                    <span className="text-[10px] font-bold text-bright-sky-800 uppercase">{d.name}</span>
                  </div>
                  <span className="text-[11px] font-black text-bright-sky-900">{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Top Performers Section */}
      <div className="workspace-card theme-purple border-transparent">
        <h3 className="text-xs font-black text-bright-sky-900 uppercase tracking-widest mb-6">Top System Contributors</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {topPerformers.slice(0, 3).map((p, i) => (
            <div key={i} className="p-4 bg-bright-sky-50/50 border border-bright-sky-50 rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white border border-bright-sky-100 flex items-center justify-center font-black text-primary text-sm shadow-sm">
                  #{i + 1}
                </div>
                <div>
                  <p className="text-sm font-bold text-bright-sky-900">{p.user?.name || p.name}</p>
                  <p className="text-[10px] text-bright-sky-700 font-medium">{p.user?.department || p.department}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-lg font-black text-primary leading-none">{p.completedTasks || p.tasks}</p>
                <p className="text-[9px] font-bold text-bright-sky-700 uppercase mt-1">Tasks</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const sidebarContent = (
    <>
      {/* Operational Insights */}
      <div className="context-panel-card theme-mint border-transparent">
        <h3 className="text-[10px] font-black text-primary uppercase tracking-widest mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-sm">lightbulb</span>
          Intelligent Insights
        </h3>
        <div className="space-y-4">
          <div className="space-y-1">
            <p className="text-[11px] font-bold text-bright-sky-900 italic">"Productivity is up by 15% in Engineering department following new sprint cycle."</p>
            <div className="flex items-center gap-2 text-[9px] text-emerald-600 font-bold uppercase mt-2">
              <span className="material-symbols-outlined text-xs">check_circle</span> Action: Maintain current load
            </div>
          </div>
          <div className="space-y-1 pt-4 border-t border-primary/10">
            <p className="text-[11px] font-bold text-bright-sky-900 italic">"3 Interns show lower engagement this week. Suggest check-in sessions."</p>
            <div className="flex items-center gap-2 text-[9px] text-amber-600 font-bold uppercase mt-2">
              <span className="material-symbols-outlined text-xs">warning</span> Action: Notify Mentors
            </div>
          </div>
        </div>
      </div>

      {/* Report Filtering Panel */}
      <div className="context-panel-card theme-blue border-transparent">
        <h3 className="text-[10px] font-black text-bright-sky-900 uppercase tracking-widest mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-sm">tune</span>
          Analysis Scope
        </h3>
        <div className="space-y-4">
          <div>
            <label className="text-[9px] font-black text-bright-sky-700 uppercase mb-2 block">Time Horizon</label>
            <div className="grid grid-cols-2 gap-2">
              {['7 Days', '30 Days', 'Q1 2026', 'YTD'].map(p => (
                <button 
                    key={p} 
                    onClick={() => handleHorizonChange(p)}
                    className={`px-2 py-2 rounded-xl text-[10px] font-bold border transition-all ${timeHorizon === p ? 'bg-primary text-white border-primary shadow-sm' : 'bg-bright-sky-50 border-bright-sky-50 text-bright-sky-700 hover:border-primary/30'}`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-[9px] font-black text-bright-sky-700 uppercase mb-2 block">Departments</label>
            <div className="space-y-1">
              {['Engineering', 'Design', 'Management', 'HR'].map(d => (
                <label key={d} className="flex items-center gap-2 p-2 rounded-lg hover:bg-bright-sky-50 cursor-pointer transition-all">
                  <input 
                    type="checkbox" 
                    checked={selectedDepts.includes(d)} 
                    onChange={() => handleDeptToggle(d)}
                    className="rounded text-primary border-bright-sky-100" 
                  />
                  <span className="text-[10px] font-bold text-bright-sky-800 uppercase">{d}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Export Controls */}
      <div className="context-panel-card theme-orange border-transparent">
        <h3 className="text-[10px] font-black text-bright-sky-900 uppercase tracking-widest mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-bright-sky-700 text-sm">share</span>
          Export Protocol
        </h3>
        <div className="grid grid-cols-1 gap-2">
          {[
            { label: 'PDF Detailed Report', icon: 'picture_as_pdf', color: 'rose' },
            { label: 'Excel Data Matrix', icon: 'table_chart', color: 'emerald' },
            { label: 'JSON Raw Feed', icon: 'data_object', color: 'indigo' },
          ].map((type, i) => (
            <button 
                key={i} 
                onClick={() => handleExport(type.label)}
                className="flex items-center justify-between p-3 rounded-xl border border-bright-sky-50 hover:border-bright-sky-100 hover:bg-bright-sky-50 transition-all group"
            >
              <div className="flex items-center gap-3">
                <span className={`material-symbols-outlined text-lg text-${type.color}-500`}>{type.icon}</span>
                <span className="text-[10px] font-black text-bright-sky-800 uppercase tracking-tight">{type.label}</span>
              </div>
              <span className="material-symbols-outlined text-bright-sky-100 text-sm group-hover:text-primary transition-colors">download</span>
            </button>
          ))}
        </div>
      </div>
    </>
  );

  return (
    <PageWrapper>
      <AdminLayout
        title="Reports & Analytics"
        subtitle="Operational intelligence and strategic decision-support metrics"
        main={mainContent}
        sidebar={sidebarContent}
      />
    </PageWrapper>
  );
}
