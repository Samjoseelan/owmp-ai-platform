import { useEffect, useState, useMemo } from 'react';
import { announcementsAPI } from '../../api';
import PageWrapper from '../../components/PageWrapper';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const ALL_ROLES = ['intern', 'hr', 'pmo', 'admin'];

export default function HRCommunication() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ title: '', content: '', targetRoles: ['intern'], pinned: false });
  const [sending, setSending] = useState(false);

  useEffect(() => {
    announcementsAPI.getAll().then(r => setAnnouncements(r.data.data)).finally(() => setLoading(false));
  }, []);

  const stats = useMemo(() => {
    return {
      total: announcements.length,
      scheduled: announcements.filter(a => a.status === 'scheduled').length,
      totalViews: announcements.reduce((acc, curr) => acc + (curr.views || 0), 0),
      totalClicks: announcements.reduce((acc, curr) => acc + (curr.clicks || 0), 0)
    };
  }, [announcements]);

  const toggleRole = (role) => {
    setForm(p => ({
      ...p,
      targetRoles: p.targetRoles.includes(role) ? p.targetRoles.filter(r => r !== role) : [...p.targetRoles, role]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await announcementsAPI.create({ ...form, status: 'sent', views: 0, clicks: 0 });
      setAnnouncements(p => [res.data.data, ...p]);
      setForm({ title: '', content: '', targetRoles: ['intern'], pinned: false });
      toast.success('Announcement broadcasted');
    } catch { toast.error('Failed to broadcast announcement'); } finally { setSending(false); }
  };

  if (loading) return <LoadingSpinner text="Loading Communication Hub..." />;

  return (
    <PageWrapper>
      <div className="flex-1 flex flex-col gap-6 min-h-0">
        
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center shrink-0">
          <div>
            <h1 className="font-headline font-bold text-2xl text-slate-900 tracking-tight">Communication Hub</h1>
            <p className="text-slate-500 text-sm mt-0.5">Broadcast updates, track engagement, and manage internal messaging</p>
          </div>
        </div>

        <div className="flex-1 flex flex-col xl:flex-row gap-6 min-h-0">
          
          {/* Main Workspace Area - Center Scrollable Column */}
          <div className="flex-1 flex flex-col gap-6 min-w-0 h-full overflow-y-auto custom-scrollbar-lavender pr-2">
            
            {/* Compose Area */}
            <div className="rounded-3xl border border-transparent shadow-sm flex flex-col shrink-0 theme-purple">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                  <h3 className="text-[11px] font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-primary text-[16px]">campaign</span> Compose Broadcast
                  </h3>
              </div>
              <div className="p-6">
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label className="text-[10px] uppercase tracking-widest font-extrabold text-slate-500 block mb-2">Subject</label>
                    <input className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-slate-400 font-medium text-slate-800" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="E.g. Q1 Performance Review Guidelines" required />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase tracking-widest font-extrabold text-slate-500 block mb-2">Message Body</label>
                    <textarea className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-slate-400 font-medium text-slate-800 resize-none" rows={4} value={form.content} onChange={e => setForm(p => ({ ...p, content: e.target.value }))} placeholder="Write your announcement..." required />
                  </div>
                  
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <label className="text-[10px] uppercase tracking-widest font-extrabold text-slate-500 block mb-2">Target Audience</label>
                        <div className="flex gap-2 flex-wrap">
                        {ALL_ROLES.map(r => (
                            <button type="button" key={r} onClick={() => toggleRole(r)}
                            className={`px-4 py-2 rounded-lg text-[10px] font-bold transition-all capitalize uppercase tracking-wider ${form.targetRoles.includes(r) ? 'bg-primary text-white shadow-sm' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>
                            {r}
                            </button>
                        ))}
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" checked={form.pinned} onChange={e => setForm(p => ({...p, pinned: e.target.checked}))} className="w-4 h-4 rounded text-primary border-slate-300 focus:ring-primary" />
                            <span className="text-xs font-bold text-slate-600">Pin to Top</span>
                        </label>
                        <button type="submit" disabled={sending} className="btn-primary px-6 py-2.5 text-xs uppercase tracking-wider font-bold flex items-center gap-2">
                        {sending ? <><div className="spinner" /> Sending...</> : <><span className="material-symbols-outlined text-[16px]">send</span> Broadcast</>}
                        </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>

            {/* Sent Announcements List - Natural Growth */}
            <div className="rounded-3xl border border-transparent shadow-sm flex flex-col min-h-0 overflow-hidden shrink-0 theme-mint">
                {/* Header Row */}
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between shrink-0 bg-white">
                    <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.15em] flex items-center gap-2">
                        <span className="material-symbols-outlined text-indigo-500 text-[18px]">history_edu</span> Sent Broadcasts
                    </h3>
                    <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50/50 rounded-full border border-emerald-100/50">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                        <span className="text-[9px] font-black text-emerald-700 uppercase tracking-widest">Live Feed</span>
                    </div>
                </div>
                
                {/* List Area - No internal scroll, grows with content */}
                <div className="bg-slate-50/30">
                  <div className="divide-y divide-slate-100">
                    {announcements.filter(a => a.status === 'sent').map((a) => (
                        <div 
                          key={a._id}
                          className="p-4 bg-white hover:bg-slate-50/50 transition-all flex flex-col gap-3 group"
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap mb-1.5">
                                        <h4 className="font-bold text-slate-900 text-sm tracking-tight truncate max-w-[280px]">
                                          {a.title}
                                        </h4>
                                        <div className="flex gap-1">
                                            {a.targetRoles?.map(r => (
                                              <span key={r} className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-600 text-[8px] font-black uppercase tracking-widest border border-indigo-100/30">
                                                {r}
                                              </span>
                                            ))}
                                        </div>
                                    </div>
                                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                                      BY <span className="text-slate-600">{a.sentBy?.name || 'ADMIN'}</span> 
                                      <span className="text-slate-200">·</span> 
                                      {format(new Date(a.createdAt), 'MMM d, yyyy · HH:mm')}
                                    </p>
                                </div>
                                <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <button title="Resend" className="w-7 h-7 rounded-lg bg-slate-100 text-slate-500 hover:bg-primary hover:text-white transition-all flex items-center justify-center">
                                    <span className="material-symbols-outlined text-[16px]">replay</span>
                                  </button>
                                  <button title="Delete" className="w-7 h-7 rounded-lg bg-slate-100 text-slate-500 hover:bg-rose-500 hover:text-white transition-all flex items-center justify-center">
                                    <span className="material-symbols-outlined text-[16px]">delete</span>
                                  </button>
                                </div>
                            </div>

                            <p className="text-xs text-slate-500 leading-relaxed line-clamp-2 italic">
                              {a.content}
                            </p>
                            
                            {/* Stats Row - Fully Visible */}
                            <div className="flex items-center justify-between pt-1 mt-auto">
                                <div className="flex items-center gap-4">
                                    <div className="flex items-center gap-1.5 text-slate-400">
                                        <span className="material-symbols-outlined text-[16px]">visibility</span>
                                        <span className="text-[10px] font-black text-slate-700">{a.views || 0}</span>
                                        <span className="text-[9px] font-bold uppercase tracking-tighter">Impressions</span>
                                    </div>
                                    <div className="flex items-center gap-1.5 text-slate-400">
                                        <span className="material-symbols-outlined text-[16px]">touch_app</span>
                                        <span className="text-[10px] font-black text-slate-700">{a.clicks || 0}</span>
                                        <span className="text-[9px] font-bold uppercase tracking-tighter">Engagements</span>
                                    </div>
                                </div>
                                
                                <div className="flex items-center gap-1.5 px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded-md border border-emerald-100">
                                  <span className="w-1 h-1 rounded-full bg-emerald-500"></span>
                                  <span className="text-[8px] font-black uppercase tracking-widest">Delivered</span>
                                </div>
                            </div>
                        </div>
                    ))}
                    {announcements.filter(a => a.status === 'sent').length === 0 && (
                      <div className="flex flex-col items-center justify-center py-20 text-slate-300">
                        <span className="material-symbols-outlined text-[32px] mb-2">mail_lock</span>
                        <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Archive is currently empty</p>
                      </div>
                    )}
                  </div>
                </div>
            </div>

          </div>

          {/* Right Sidebar Area - Context Panel */}
          <div className="w-full xl:w-80 flex flex-col gap-6 shrink-0 h-full overflow-y-auto custom-scrollbar pr-1">
            
            {/* Engagement Summary */}
            <div className="rounded-3xl border border-transparent shadow-sm p-5 theme-blue">
              <h3 className="text-[10px] font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-teal-500 text-[16px]">insights</span> Engagement Summary
              </h3>
              <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-teal-50 rounded-xl border border-teal-100">
                      <div className="flex items-center gap-2 text-teal-700">
                          <span className="material-symbols-outlined">visibility</span>
                          <span className="text-[11px] font-bold uppercase tracking-wider">Total Views</span>
                      </div>
                      <span className="text-xl font-black text-teal-900">{stats.totalViews}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-indigo-50 rounded-xl border border-indigo-100">
                      <div className="flex items-center gap-2 text-indigo-700">
                          <span className="material-symbols-outlined">touch_app</span>
                          <span className="text-[11px] font-bold uppercase tracking-wider">Interactions</span>
                      </div>
                      <span className="text-xl font-black text-indigo-900">{stats.totalClicks}</span>
                  </div>
              </div>
            </div>

            {/* Scheduled Announcements */}
            <div className="rounded-3xl border border-transparent shadow-sm p-5 flex-1 min-h-0 theme-orange">
              <h3 className="text-[10px] font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-amber-500 text-[16px]">schedule_send</span> Scheduled
              </h3>
              <div className="space-y-3">
                  {announcements.filter(a => a.status === 'scheduled').map(a => (
                      <div key={a._id} className="p-3 bg-slate-50 border border-slate-100 rounded-xl">
                          <h4 className="text-xs font-bold text-slate-800 truncate mb-1">{a.title}</h4>
                          <div className="flex items-center justify-between">
                              <span className="text-[9px] font-medium text-slate-500 uppercase tracking-wider">
                                  {format(new Date(a.createdAt), 'MMM d · HH:mm')}
                              </span>
                              <span className="text-[9px] font-black text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded">QUEUED</span>
                          </div>
                      </div>
                  ))}
                  {announcements.filter(a => a.status === 'scheduled').length === 0 && (
                      <div className="text-center py-6 bg-slate-50 rounded-xl border border-slate-100 border-dashed">
                          <span className="material-symbols-outlined text-slate-300 text-2xl mb-1">check_circle</span>
                          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Queue is empty</p>
                      </div>
                  )}
              </div>
            </div>

          </div>

        </div>
      </div>
    </PageWrapper>
  );
}
