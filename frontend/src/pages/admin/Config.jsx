import { useState } from 'react';
import PageWrapper from '../../components/PageWrapper';
import AdminLayout from '../../components/admin/AdminLayout';
import toast from 'react-hot-toast';

export default function AdminConfig() {
  const [config, setConfig] = useState({
    jwt_expires: '7d',
    max_upload_size: '10',
    allow_self_registration: false,
    maintenance_mode: false,
    default_intern_password: 'Intern@123',
    default_password: 'Password@123',
    backup_frequency: 'Daily',
    api_rate_limit: 1000,
    enforce_2fa: true,
  });

  const handleSave = (e) => {
    e.preventDefault();
    toast.success('System configuration updated (Persistence Layer: Staging)');
  };

  const actions = (
    <button onClick={handleSave} className="flex items-center gap-2 bg-bright-sky-900 text-white px-5 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-widest hover:bg-black transition-all shadow-lg shadow-bright-sky-100">
      <span className="material-symbols-outlined text-sm">save</span>
      Commit Changes
    </button>
  );

  const mainContent = (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Authentication & Security Protocols */}
      <div className="workspace-card theme-blue border-transparent">
        <h3 className="text-xs font-black text-bright-sky-900 uppercase tracking-widest mb-6 border-b border-bright-sky-50 pb-3 flex items-center gap-2">
          <span className="material-symbols-outlined text-sm text-primary">security</span>
          Authentication Protocols
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="text-micro text-bright-sky-700 block mb-2 ml-1">JWT Encryption Expiry</label>
            <input className="w-full bg-bright-sky-50 border border-bright-sky-50 rounded-2xl px-4 py-3 text-sm outline-none focus:ring-4 focus:ring-primary/5" value={config.jwt_expires} onChange={e => setConfig(p => ({ ...p, jwt_expires: e.target.value }))} />
            <p className="text-[9px] text-bright-sky-700 mt-1.5 font-medium ml-1">Default security token lifespan (e.g. 7d, 24h)</p>
          </div>
          <div>
            <label className="text-micro text-bright-sky-700 block mb-2 ml-1">Default Initialization Password</label>
            <input className="w-full bg-bright-sky-50 border border-bright-sky-50 rounded-2xl px-4 py-3 text-sm outline-none focus:ring-4 focus:ring-primary/5" value={config.default_password} onChange={e => setConfig(p => ({ ...p, default_password: e.target.value }))} />
            <p className="text-[9px] text-bright-sky-700 mt-1.5 font-medium ml-1">Applied to all new identity provisions</p>
          </div>
        </div>
        <div className="mt-6 flex flex-col gap-4">
          <div className="flex items-center justify-between p-4 bg-bright-sky-50/50 rounded-2xl border border-bright-sky-50">
            <div>
              <p className="font-bold text-bright-sky-800 text-xs uppercase tracking-tight">Allow Self-Registration</p>
              <p className="text-[10px] text-bright-sky-700 font-medium">Public endpoints will accept new user registrations</p>
            </div>
            <button type="button" onClick={() => setConfig(p => ({ ...p, allow_self_registration: !p.allow_self_registration }))}
              className={`w-12 h-6 rounded-full transition-all duration-500 ease-in-out ${config.allow_self_registration ? 'bg-primary shadow-lg shadow-primary/20' : 'bg-bright-sky-200'} relative`}>
              <div className={`w-5 h-5 rounded-full bg-white shadow-sm absolute top-0.5 transition-all duration-500 ease-in-out ${config.allow_self_registration ? 'translate-x-6' : 'translate-x-0.5'}`} 
                   style={{ transform: `translateX(${config.allow_self_registration ? '1.5rem' : '0.125rem'})` }} />
            </button>
          </div>
          <div className="flex items-center justify-between p-4 bg-bright-sky-50/50 rounded-2xl border border-bright-sky-50">
            <div>
              <p className="font-bold text-bright-sky-800 text-xs uppercase tracking-tight">Enforce Multi-Factor Auth (2FA)</p>
              <p className="text-[10px] text-bright-sky-700 font-medium">Mandatory for HR and Admin role identities</p>
            </div>
            <button type="button" onClick={() => setConfig(p => ({ ...p, enforce_2fa: !p.enforce_2fa }))}
              className={`w-12 h-6 rounded-full transition-all duration-500 ease-in-out ${config.enforce_2fa ? 'bg-primary shadow-lg shadow-primary/20' : 'bg-bright-sky-200'} relative`}>
              <div className={`w-5 h-5 rounded-full bg-white shadow-sm absolute top-0.5 transition-all duration-500 ease-in-out ${config.enforce_2fa ? 'translate-x-6' : 'translate-x-0.5'}`}
                   style={{ transform: `translateX(${config.enforce_2fa ? '1.5rem' : '0.125rem'})` }} />
            </button>
          </div>
        </div>
      </div>

      {/* Storage & Resource Limits */}
      <div className="workspace-card theme-orange border-transparent">
        <h3 className="text-xs font-black text-bright-sky-900 uppercase tracking-widest mb-6 border-b border-bright-sky-50 pb-3 flex items-center gap-2">
          <span className="material-symbols-outlined text-sm text-indigo-500">cloud</span>
          Cloud Resource Management
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="text-micro text-bright-sky-700 block mb-2 ml-1">Max Object Upload Size (MB)</label>
            <input type="number" className="w-full bg-bright-sky-50 border border-bright-sky-50 rounded-2xl px-4 py-3 text-sm outline-none focus:ring-4 focus:ring-primary/5" value={config.max_upload_size} onChange={e => setConfig(p => ({ ...p, max_upload_size: e.target.value }))} />
          </div>
          <div>
            <label className="text-micro text-bright-sky-700 block mb-2 ml-1">API Global Rate Limit (req/min)</label>
            <input type="number" className="w-full bg-bright-sky-50 border border-bright-sky-50 rounded-2xl px-4 py-3 text-sm outline-none focus:ring-4 focus:ring-primary/5" value={config.api_rate_limit} onChange={e => setConfig(p => ({ ...p, api_rate_limit: e.target.value }))} />
          </div>
        </div>
      </div>

      {/* Critical System States */}
      <div className="workspace-card theme-purple border-transparent">
        <h3 className="text-xs font-black text-rose-800 uppercase tracking-widest mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-sm">dangerous</span>
          Critical State Controls
        </h3>
        <div className="flex items-center justify-between p-4  rounded-2xl border border-rose-100 shadow-sm theme-mint">
          <div>
            <p className="font-bold text-rose-900 text-xs uppercase tracking-tight">Emergency Maintenance Mode</p>
            <p className="text-[10px] text-bright-sky-700 font-medium">Terminate all non-admin sessions and block public access</p>
          </div>
          <button type="button" onClick={() => {
              const newState = !config.maintenance_mode;
              setConfig(p => ({ ...p, maintenance_mode: newState }));
              if (newState) {
                toast.error('EMERGENCY MAINTENANCE MODE ACTIVATED', { icon: '⚠️' });
              } else {
                toast.success('Maintenance mode terminated. Systems live.');
              }
            }}
            className={`w-12 h-6 rounded-full transition-all duration-500 ease-in-out ${config.maintenance_mode ? 'bg-rose-500 shadow-lg shadow-rose-200' : 'bg-bright-sky-200'} relative`}>
            <div className={`w-5 h-5 rounded-full bg-white shadow-sm absolute top-0.5 transition-all duration-500 ease-in-out ${config.maintenance_mode ? 'translate-x-6' : 'translate-x-0.5'}`}
                 style={{ transform: `translateX(${config.maintenance_mode ? '1.5rem' : '0.125rem'})` }} />
          </button>
        </div>
      </div>
    </form>
  );

  const sidebarContent = (
    <>
      {/* System Information Panel */}
      <div className="context-panel-card theme-mint border-transparent">
        <h3 className="text-[10px] font-black opacity-60 uppercase tracking-widest mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-sm">info</span>
          System Meta-Information
        </h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-bold opacity-40 uppercase tracking-widest">Environment</span>
            <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Production-Live</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-bold opacity-40 uppercase tracking-widest">Primary Node</span>
            <span className="text-[10px] font-black text-white uppercase tracking-widest">Node-01 (Cluster-A)</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-bold opacity-40 uppercase tracking-widest">Active Sessions</span>
            <span className="text-[10px] font-black text-white uppercase tracking-widest">142 Concurrent</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-bold opacity-40 uppercase tracking-widest">Database Latency</span>
            <span className="text-[10px] font-black text-white uppercase tracking-widest">14ms (Primary)</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-bold opacity-40 uppercase tracking-widest">Bandwidth Utilization</span>
            <span className="text-[10px] font-black text-white uppercase tracking-widest">4.2 GB/s</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-bold opacity-40 uppercase tracking-widest">Kernel Version</span>
            <span className="text-[10px] font-black text-white uppercase tracking-widest">v4.8.2-stable</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-bold opacity-40 uppercase tracking-widest">System Uptime</span>
            <span className="text-[10px] font-black text-white uppercase tracking-widest">156d 14h 22m</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-bold opacity-40 uppercase tracking-widest">Last Backup Status</span>
            <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Verified-Success</span>
          </div>
        </div>
        <div className="mt-6 pt-6 border-t border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-[10px] font-black uppercase tracking-widest">SSL encryption: active</span>
          </div>
        </div>
      </div>

      {/* Reliability & Backups */}
      <div className="context-panel-card theme-blue border-transparent">
        <h3 className="text-[10px] font-black text-bright-sky-900 uppercase tracking-widest mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-sm text-indigo-500">backup</span>
          Data Integrity
        </h3>
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-[10px] font-bold mb-1">
              <span className="text-bright-sky-700 uppercase">Snapshot Health</span>
              <span className="text-emerald-600">Optimal</span>
            </div>
            <div className="w-full h-1.5 bg-bright-sky-50 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500" style={{ width: '92%' }} />
            </div>
          </div>
          <div className="p-3 bg-bright-sky-50 rounded-xl border border-bright-sky-50">
            <p className="text-[9px] font-black text-bright-sky-700 uppercase">Last Backup Anchor</p>
            <p className="text-[11px] font-bold text-bright-sky-900 mt-1">Today, 04:00 AM (UTC)</p>
          </div>
          <button className="w-full py-2.5 bg-indigo-50 text-indigo-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-100 transition-all">
            Trigger Manual Snapshot
          </button>
        </div>
      </div>

      {/* Recent Config Changes */}
      <div className="context-panel-card theme-orange border-transparent">
        <h3 className="text-[10px] font-black text-bright-sky-900 uppercase tracking-widest mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-sm text-amber-500">history</span>
          Change Control Log
        </h3>
        <div className="space-y-4">
          {[
            { user: 'Admin_Root', change: 'Modified JWT Expiry', time: '2 days ago' },
            { user: 'System', action: 'Auto-updated Node cluster', time: '4 days ago' },
            { user: 'Admin_Root', change: 'Disabled Self-Registration', time: '1 week ago' },
          ].map((log, i) => (
            <div key={i} className="relative pl-4 before:absolute before:left-0 before:top-1.5 before:w-1 before:h-1 before:bg-bright-sky-200 before:rounded-full">
              <p className="text-[10px] font-bold text-bright-sky-900 leading-tight">{log.change || log.action}</p>
              <p className="text-[9px] text-bright-sky-700 font-medium mt-1">{log.user} • {log.time}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );

  return (
    <PageWrapper>
      <AdminLayout
        title="System Configuration"
        subtitle="Manage global system settings, infrastructure protocols, and security states"
        actions={actions}
        main={mainContent}
        sidebar={sidebarContent}
      />
    </PageWrapper>
  );
}
