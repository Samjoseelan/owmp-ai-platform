import { useEffect, useState, useMemo } from 'react';
import { performanceAPI, usersAPI } from '../../api';
import PageWrapper from '../../components/PageWrapper';
import LoadingSpinner from '../../components/LoadingSpinner';
import Modal from '../../components/Modal';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function HRPerformance() {
  const [records, setRecords] = useState([]);
  const [interns, setInterns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ user: '', period: 'Q2 2026', technicalScore: 7, communicationScore: 7, punctualityScore: 7, feedback: '', goals: '' });

  useEffect(() => {
    Promise.all([performanceAPI.getAll(), usersAPI.getAll({ role: 'intern' })])
      .then(([p, u]) => { setRecords(p.data.data); setInterns(u.data.data); })
      .finally(() => setLoading(false));
  }, []);

  const stats = useMemo(() => {
    if (!records.length) return { avgScore: 0, topInterns: [], needsAttention: [] };
    const avgScore = (records.reduce((acc, curr) => acc + curr.overallScore, 0) / records.length).toFixed(1);
    const sorted = [...records].sort((a, b) => b.overallScore - a.overallScore);
    const topInterns = sorted.slice(0, 3);
    const needsAttention = sorted.filter(r => r.overallScore < 7).slice(0, 3);
    return { avgScore, topInterns, needsAttention };
  }, [records]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const goals = form.goals ? form.goals.split('\n').filter(Boolean).map(g => ({ title: g.trim(), status: 'pending' })) : [];
      const res = await performanceAPI.create({ ...form, goals });
      setRecords(p => [res.data.data, ...p]);
      setModal(false);
      toast.success('Evaluation submitted');
    } catch { toast.error('Failed to submit evaluation'); }
  };

  if (loading) return <LoadingSpinner text="Loading Performance Dashboard..." />;

  return (
    <PageWrapper>
      <div className="flex-1 flex flex-col gap-6 min-h-0">
        
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center shrink-0">
          <div>
            <h1 className="font-headline font-bold text-2xl text-slate-900 tracking-tight">Performance Analytics</h1>
            <p className="text-slate-500 text-sm mt-0.5">Evaluate intern progress and track continuous feedback</p>
          </div>
          <button onClick={() => setModal(true)} className="mt-3 sm:mt-0 btn-primary px-5 py-2.5 text-sm flex items-center gap-2">
            <span className="material-symbols-outlined text-base">add_chart</span> New Evaluation
          </button>
        </div>

        <div className="flex-1 flex flex-col xl:flex-row gap-6 min-h-0">
          
          {/* Main Workspace Area */}
          <div className="flex-1 flex flex-col gap-6 overflow-y-auto custom-scrollbar pr-1 min-w-0">
            
            {/* KPI Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 shrink-0">
              <div className="rounded-2xl border border-transparent p-5 shadow-sm flex flex-col justify-between theme-purple">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Cohort Average</span>
                  <span className="material-symbols-outlined text-emerald-500">trending_up</span>
                </div>
                <div className="flex items-end gap-2">
                  <span className="text-4xl font-black text-slate-900 leading-none">{stats.avgScore}</span>
                  <span className="text-sm font-bold text-slate-400 mb-1">/ 10</span>
                </div>
              </div>
              <div className="rounded-2xl border border-transparent p-5 shadow-sm theme-mint">
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-indigo-500 text-[14px]">social_leaderboard</span> Top Performers
                </h3>
                <div className="space-y-2">
                  {stats.topInterns.map((r, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-800">{r.user?.name}</span>
                      <span className="text-[10px] font-black bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded-md">{r.overallScore}</span>
                    </div>
                  ))}
                  {stats.topInterns.length === 0 && <p className="text-[10px] text-slate-400">No data</p>}
                </div>
              </div>
              <div className="rounded-2xl border border-transparent p-5 shadow-sm theme-blue">
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-rose-500 text-[14px]">priority_high</span> Needs Attention
                </h3>
                <div className="space-y-2">
                  {stats.needsAttention.map((r, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-800">{r.user?.name}</span>
                      <span className="text-[10px] font-black bg-rose-50 text-rose-600 px-1.5 py-0.5 rounded-md">{r.overallScore}</span>
                    </div>
                  ))}
                  {stats.needsAttention.length === 0 && <p className="text-[10px] text-slate-400 font-bold text-emerald-500">All interns performing well</p>}
                </div>
              </div>
            </div>

            {/* Evaluation Matrix */}
            <div className="rounded-3xl border border-transparent shadow-sm flex-1 flex flex-col min-h-0 theme-orange">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
                    <h3 className="text-[11px] font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-primary text-[16px]">assessment</span> Evaluation Matrix
                    </h3>
                </div>
                <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {records.map(r => (
                      <div key={r._id} className="bg-slate-50 rounded-2xl border border-slate-200 p-5 hover:border-primary/40 transition-colors">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <p className="font-bold text-slate-900 text-sm">{r.user?.name}</p>
                            <p className="text-[10px] font-medium text-slate-500 uppercase tracking-wider mt-0.5">{r.period} · Evaluated by {r.evaluator?.name}</p>
                          </div>
                          <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center shadow-sm">
                            <span className="text-base font-black text-primary">{r.overallScore}</span>
                          </div>
                        </div>
                        <div className="space-y-2.5">
                          {[['Technical', r.technicalScore, 'bg-blue-500'], ['Communication', r.communicationScore, 'bg-emerald-500'], ['Punctuality', r.punctualityScore, 'bg-amber-500']].map(([label, score, color]) => (
                            <div key={label}>
                                <div className="flex items-center justify-between text-[9px] font-bold uppercase tracking-wider mb-1">
                                    <span className="text-slate-500">{label}</span>
                                    <span className="text-slate-700">{score}/10</span>
                                </div>
                                <div className="w-full bg-slate-200 rounded-full h-1">
                                    <div className={`h-1 rounded-full ${color}`} style={{ width: `${score * 10}%` }} />
                                </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                    {records.length === 0 && <p className="text-slate-400 col-span-2 text-center py-12 text-sm font-medium">No evaluations recorded yet.</p>}
                  </div>
                </div>
            </div>

          </div>

          {/* Right Sidebar Area - Context Panel */}
          <div className="w-full xl:w-80 flex flex-col gap-6 shrink-0 overflow-y-auto custom-scrollbar pr-1">
            
            {/* PM Feedback Feed */}
            <div className="rounded-3xl border border-transparent shadow-sm p-5 flex-1 min-h-0 flex flex-col theme-purple">
              <h3 className="text-[10px] font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-1.5 shrink-0">
                <span className="material-symbols-outlined text-amber-500 text-[16px]">forum</span> PM Feedback Feed
              </h3>
              <div className="space-y-4 overflow-y-auto custom-scrollbar pr-1">
                {records.map((r, i) => (
                  <div key={i} className="relative pl-4 border-l-2 border-slate-100">
                    <div className="flex items-center gap-2 mb-1">
                        <div className="w-4 h-4 rounded-full bg-slate-100 flex items-center justify-center font-bold text-[8px] text-slate-500">{r.evaluator?.name?.charAt(0)}</div>
                        <span className="text-[10px] font-bold text-slate-700">{r.evaluator?.name}</span>
                        <span className="text-[9px] text-slate-400">on {r.user?.name}</span>
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed italic bg-slate-50 p-2 rounded-xl rounded-tl-none border border-slate-100">"{r.feedback}"</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Achievements & Badges */}
            <div className="bg-gradient-to-br from-indigo-600 to-primary text-white rounded-3xl p-5 shadow-sm shadow-primary/30">
              <h3 className="text-[10px] font-bold uppercase tracking-wider mb-4 flex items-center gap-1.5 text-white/90">
                <span className="material-symbols-outlined text-[16px]">military_tech</span> Recent Badges
              </h3>
              <div className="space-y-3">
                  <div className="flex items-center gap-3 bg-white/10 p-2.5 rounded-xl border border-white/10">
                      <span className="material-symbols-outlined text-amber-300 text-2xl">workspace_premium</span>
                      <div>
                          <p className="text-xs font-bold text-white">Top Coder Award</p>
                          <p className="text-[9px] text-white/70">Awarded to David Kim</p>
                      </div>
                  </div>
                  <div className="flex items-center gap-3 bg-white/10 p-2.5 rounded-xl border border-white/10">
                      <span className="material-symbols-outlined text-emerald-300 text-2xl">campaign</span>
                      <div>
                          <p className="text-xs font-bold text-white">Best Presentation</p>
                          <p className="text-[9px] text-white/70">Awarded to Jessica Wong</p>
                      </div>
                  </div>
              </div>
            </div>

          </div>

        </div>
      </div>

      <Modal isOpen={modal} onClose={() => setModal(false)} title="Log Performance Evaluation">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="text-[10px] uppercase tracking-widest font-extrabold text-slate-500 block mb-2">Intern</label>
            <select className="w-full bg-slate-50 rounded-xl px-4 py-3 text-sm outline-none border border-transparent focus:border-primary/20" value={form.user} onChange={e => setForm(p => ({ ...p, user: e.target.value }))} required>
              <option value="">Select intern...</option>
              {interns.map(i => <option key={i._id} value={i._id}>{i.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-[10px] uppercase tracking-widest font-extrabold text-slate-500 block mb-2">Evaluation Period</label>
            <input className="w-full bg-slate-50 rounded-xl px-4 py-3 text-sm outline-none border border-transparent focus:border-primary/20" value={form.period} onChange={e => setForm(p => ({ ...p, period: e.target.value }))} required />
          </div>
          
          <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 space-y-4">
            {[['technicalScore', 'Technical Proficiency'], ['communicationScore', 'Communication & Teamwork'], ['punctualityScore', 'Punctuality & Reliability']].map(([k, l]) => (
                <div key={k}>
                <div className="flex justify-between items-center mb-2">
                    <label className="text-[10px] uppercase tracking-widest font-bold text-slate-700">{l}</label>
                    <span className="text-xs font-black text-primary bg-primary/10 px-2 py-0.5 rounded-md">{form[k]}/10</span>
                </div>
                <input type="range" min={0} max={10} step={0.5} className="w-full accent-primary" value={form[k]} onChange={e => setForm(p => ({ ...p, [k]: parseFloat(e.target.value) }))} />
                </div>
            ))}
          </div>

          <div>
            <label className="text-[10px] uppercase tracking-widest font-extrabold text-slate-500 block mb-2">PM Feedback (Visible to Intern)</label>
            <textarea className="w-full bg-slate-50 rounded-xl px-4 py-3 text-sm outline-none border border-transparent focus:border-primary/20 resize-none font-medium text-slate-700" rows={3} placeholder="Provide constructive feedback..." value={form.feedback} onChange={e => setForm(p => ({ ...p, feedback: e.target.value }))} />
          </div>
          <div>
            <label className="text-[10px] uppercase tracking-widest font-extrabold text-slate-500 block mb-2">Actionable Goals (One per line)</label>
            <textarea className="w-full bg-slate-50 rounded-xl px-4 py-3 text-sm outline-none border border-transparent focus:border-primary/20 resize-none font-medium text-slate-700" rows={2} placeholder="Complete Advanced React Module&#10;Lead Daily Standup" value={form.goals} onChange={e => setForm(p => ({ ...p, goals: e.target.value }))} />
          </div>
          <div className="pt-2">
            <button type="submit" className="w-full btn-primary py-3 text-xs uppercase tracking-wider font-bold">Submit Evaluation</button>
          </div>
        </form>
      </Modal>
    </PageWrapper>
  );
}
