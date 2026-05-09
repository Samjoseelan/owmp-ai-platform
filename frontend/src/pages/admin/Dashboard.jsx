import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAPI, usersAPI } from '../../api';
import PageWrapper from '../../components/PageWrapper';
import LoadingSpinner from '../../components/LoadingSpinner';
import AdminLayout from '../../components/admin/AdminLayout';
import { mockSystemAlerts, mockSystemActivity, mockSystemHealth, mockRevenueStats } from '../../mock/adminData';

function StatCard({ label, value, subValue, icon, color }) {
  const colors = {
    blue: 'text-blue-600 bg-blue-50 border-blue-100',
    indigo: 'text-indigo-600 bg-indigo-50 border-indigo-100',
    emerald: 'text-emerald-600 bg-emerald-50 border-emerald-100',
    amber: 'text-amber-600 bg-amber-50 border-amber-100',
    rose: 'text-rose-600 bg-rose-50 border-rose-100',
  };

  return (
    <div className="workspace-card theme-purple border-transparent">
      <div className="flex items-start justify-between">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${colors[color]}`}>
          <span className="material-symbols-outlined text-[20px]">{icon}</span>
        </div>
        {subValue && (
          <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">
            {subValue}
          </span>
        )}
      </div>
      <div className="mt-4">
        <h3 className="text-2xl font-black text-bright-sky-900 leading-none">{value}</h3>
        <p className="text-micro text-bright-sky-700 mt-2">{label}</p>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [kpis, setKpis] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.kpis()
      .then(res => setKpis(res.data.data))
      .catch(err => console.error('Failed to load KPIs', err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner text="Initializing Command Center..." />;

  const actions = (
    <>
      <button onClick={() => navigate('/admin/users')} className="flex items-center gap-2 bg-white border border-bright-sky-100 px-4 py-2 rounded-xl text-sm font-semibold text-bright-sky-800 hover:bg-bright-sky-50 transition-all shadow-sm">
        <span className="material-symbols-outlined text-[18px]">manage_accounts</span> User Directory
      </button>
      <button className="flex items-center gap-2 bg-bright-sky-900 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-bright-sky-800 transition-all shadow-sm shadow-bright-sky-900/20">
        <span className="material-symbols-outlined text-[18px]">security</span> Security Audit
      </button>
    </>
  );

  const mainContent = (
    <div className="space-y-6">
      {/* System Overview Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Users" value={kpis?.totalUsers || 124} subValue="+5 today" icon="group" color="blue" />
        <StatCard label="Active Sessions" value="42" subValue="Live" icon="sensors" color="indigo" />
        <StatCard label="Monthly Revenue" value={`₹${(mockRevenueStats.totalPaid/1000).toFixed(0)}k`} subValue={mockRevenueStats.growth} icon="payments" color="emerald" />
        <StatCard label="System Load" value="12%" subValue="Optimal" icon="speed" color="amber" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity Feed */}
        <div className="workspace-card theme-mint border-transparent">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xs font-black text-bright-sky-900 uppercase tracking-widest flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-sm">history</span>
              Recent System Activity
            </h3>
            <button className="text-[10px] font-bold text-primary hover:underline">View Audit Log</button>
          </div>
          <div className="space-y-4">
            {mockSystemActivity.map((activity) => (
              <div key={activity.id} className="flex items-start gap-3 pb-4 border-b border-bright-sky-50 last:border-0 last:pb-0">
                <div className="w-8 h-8 rounded-lg bg-bright-sky-50 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-bright-sky-700 text-base">
                    {activity.category === 'Security' ? 'shield' : activity.category === 'Project' ? 'work' : 'person'}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-bright-sky-900 truncate">{activity.action}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[10px] font-bold text-primary uppercase">{activity.user}</span>
                    <span className="text-[10px] text-bright-sky-700">•</span>
                    <span className="text-[10px] text-bright-sky-700">{activity.time}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* System Health Status */}
        <div className="workspace-card theme-blue border-transparent">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xs font-black text-bright-sky-900 uppercase tracking-widest flex items-center gap-2">
              <span className="material-symbols-outlined text-emerald-500 text-sm">dns</span>
              Infrastructure Health
            </h3>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-bold text-emerald-600">All Systems Operational</span>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3">
            {mockSystemHealth.map((item, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-bright-sky-50/50 rounded-xl border border-bright-sky-50">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full bg-${item.color}-500`} />
                  <div>
                    <p className="text-[11px] font-black text-bright-sky-900 uppercase tracking-tight">{item.label}</p>
                    <p className="text-[10px] text-bright-sky-700 font-medium">{item.status}</p>
                  </div>
                </div>
                <span className={`text-[11px] font-bold text-${item.color}-600`}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const sidebarContent = (
    <>
      {/* Operational Alerts */}
      <div className="context-panel-card theme-orange border-transparent">
        <h3 className="text-[10px] font-black text-rose-800 uppercase tracking-widest mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-sm">priority_high</span>
          Operational Alerts
        </h3>
        <div className="space-y-3">
          {mockSystemAlerts.map(alert => (
            <div key={alert.id} className="p-3 bg-white border border-rose-100 rounded-xl shadow-sm">
              <p className="text-[11px] font-bold text-bright-sky-900 leading-tight">{alert.message}</p>
              <p className="text-[9px] text-bright-sky-700 mt-1.5 font-medium">{alert.time}</p>
            </div>
          ))}
        </div>
        <button className="w-full mt-4 py-2.5 bg-rose-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-rose-700 transition-all">
          Resolve Critical Issues
        </button>
      </div>

      {/* Quick Access Actions */}
      <div className="context-panel-card theme-purple border-transparent">
        <h3 className="text-[10px] font-black text-bright-sky-900 uppercase tracking-widest mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-sm">bolt</span>
          Command Actions
        </h3>
        <div className="grid grid-cols-1 gap-2">
          {[
            { label: 'Add New User', icon: 'person_add', action: () => navigate('/admin/users') },
            { label: 'Generate System Report', icon: 'description', action: () => navigate('/admin/reports') },
            { label: 'Flush Cache', icon: 'layers_clear', action: () => {} },
            { label: 'Broadcast Message', icon: 'campaign', action: () => {} },
          ].map((action, i) => (
            <button key={i} onClick={action.action} className="flex items-center gap-3 p-3 rounded-xl border border-bright-sky-50 hover:border-primary/20 hover:bg-primary/5 transition-all group text-left">
              <span className="material-symbols-outlined text-[18px] text-bright-sky-700 group-hover:text-primary">{action.icon}</span>
              <span className="text-[11px] font-bold text-bright-sky-800 group-hover:text-bright-sky-950">{action.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Resource Utilization */}
      <div className="context-panel-card theme-mint border-transparent">
        <h3 className="text-[10px] font-black text-bright-sky-900 uppercase tracking-widest mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-amber-500 text-sm">pie_chart</span>
          Resource Usage
        </h3>
        <div className="space-y-4">
          {[
            { label: 'CPU Usage', value: 24, color: 'blue' },
            { label: 'Memory', value: 58, color: 'indigo' },
            { label: 'Storage', value: 82, color: 'rose' },
          ].map((stat, i) => (
            <div key={i} className="space-y-1.5">
              <div className="flex justify-between items-center text-[10px] font-bold">
                <span className="text-bright-sky-700 uppercase tracking-tight">{stat.label}</span>
                <span className="text-bright-sky-900">{stat.value}%</span>
              </div>
              <div className="w-full h-1.5 bg-bright-sky-50 rounded-full overflow-hidden">
                <div className={`h-full bg-${stat.color}-500`} style={{ width: `${stat.value}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );

  return (
    <PageWrapper>
      <AdminLayout
        title="Command Center"
        subtitle="Live system monitoring and enterprise operations hub"
        actions={actions}
        main={mainContent}
        sidebar={sidebarContent}
      />
    </PageWrapper>
  );
}
