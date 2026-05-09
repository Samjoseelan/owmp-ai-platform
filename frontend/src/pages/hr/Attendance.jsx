import { useEffect, useState, useMemo } from 'react';
import { attendanceAPI, usersAPI } from '../../api';
import PageWrapper from '../../components/PageWrapper';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function HRAttendance() {
  const [records, setRecords] = useState([]);
  const [interns, setInterns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [markModal, setMarkModal] = useState(false);
  const [form, setForm] = useState({ userId: '', date: format(new Date(), 'yyyy-MM-dd'), status: 'present', checkIn: '09:00', checkOut: '18:00' });

  useEffect(() => {
    Promise.all([attendanceAPI.getAll(), usersAPI.getAll({ role: 'intern' })])
      .then(([att, usr]) => { setRecords(att.data.data); setInterns(usr.data.data); })
      .finally(() => setLoading(false));
  }, []);

  const stats = useMemo(() => {
    const today = format(new Date(), 'yyyy-MM-dd');
    const todayRecords = records.filter(r => r.date === today);
    return {
      present: todayRecords.filter(r => r.status === 'present').length,
      absent: todayRecords.filter(r => r.status === 'absent').length,
      late: todayRecords.filter(r => r.status === 'late').length,
      leave: todayRecords.filter(r => r.status === 'leave').length,
      absentUsers: todayRecords.filter(r => r.status === 'absent').map(r => r.user),
      lateUsers: todayRecords.filter(r => r.status === 'late').map(r => r.user),
    };
  }, [records]);

  const markAttendance = async (e) => {
    e.preventDefault();
    try {
      const res = await attendanceAPI.mark(form);
      setRecords(p => [res.data.data, ...p]);
      setMarkModal(false);
      toast.success('Attendance marked');
    } catch { toast.error('Failed to mark attendance'); }
  };

  const updateRecord = async (id, status) => {
    try {
      const res = await attendanceAPI.update(id, { status });
      setRecords(p => p.map(r => r._id === id ? res.data.data : r));
      toast.success(`Status updated to ${status}`);
    } catch { toast.error('Update failed'); }
  };

  if (loading) return <LoadingSpinner text="Loading Attendance Dashboard..." />;

  return (
    <PageWrapper>
      <div className="flex-1 flex flex-col gap-6 min-h-0">
        
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center shrink-0">
          <div>
            <h1 className="font-headline font-bold text-2xl text-slate-900 tracking-tight">Daily Attendance</h1>
            <p className="text-slate-500 text-sm mt-0.5">Track daily check-ins, leaves, and overall workforce availability</p>
          </div>
          <button onClick={() => setMarkModal(true)} className="mt-3 sm:mt-0 btn-primary px-5 py-2.5 text-sm flex items-center gap-2">
            <span className="material-symbols-outlined text-base">how_to_reg</span> Mark Attendance
          </button>
        </div>

        {/* Analytics Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 shrink-0">
          <div className="rounded-2xl border border-transparent p-4 shadow-sm flex items-center justify-between theme-mint">
            <div>
              <p className="text-2xl font-black text-slate-900 leading-none">{stats.present}</p>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">Present Today</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
              <span className="material-symbols-outlined">event_available</span>
            </div>
          </div>
          <div className="rounded-2xl border border-transparent p-4 shadow-sm flex items-center justify-between theme-blue">
            <div>
              <p className="text-2xl font-black text-slate-900 leading-none">{stats.absent}</p>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">Absent</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100">
              <span className="material-symbols-outlined">person_off</span>
            </div>
          </div>
          <div className="rounded-2xl border border-transparent p-4 shadow-sm flex items-center justify-between theme-orange">
            <div>
              <p className="text-2xl font-black text-slate-900 leading-none">{stats.late}</p>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">Late Check-ins</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100">
              <span className="material-symbols-outlined">schedule</span>
            </div>
          </div>
          <div className="rounded-2xl border border-transparent p-4 shadow-sm flex items-center justify-between theme-purple">
            <div>
              <p className="text-2xl font-black text-slate-900 leading-none">{stats.leave}</p>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">On Leave</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
              <span className="material-symbols-outlined">beach_access</span>
            </div>
          </div>
        </div>

        <div className="flex-1 flex flex-col xl:flex-row gap-6 min-h-0">
          
          {/* Main Table Area */}
          <div className="flex-1  rounded-3xl border border-transparent shadow-sm flex flex-col min-h-0 min-w-0 theme-mint">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
              <h3 className="text-[11px] font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <span className="material-symbols-outlined text-primary text-[16px]">list_alt</span> Attendance Logs
              </h3>
            </div>
            <div className="flex-1 overflow-auto custom-scrollbar">
              <table className="w-full text-xs whitespace-nowrap">
                <thead className="sticky top-0 bg-slate-50 shadow-sm z-10">
                  <tr className="text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    <th className="px-6 py-3">Intern</th>
                    <th className="px-6 py-3">Date</th>
                    <th className="px-6 py-3">Check In</th>
                    <th className="px-6 py-3">Check Out</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {records.map(r => (
                    <tr key={r._id} className="hover:bg-slate-50 transition-colors group">
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center font-bold text-[9px]">
                            {r.user?.name ? r.user.name.split(' ').map(n=>n[0]).join('') : '?'}
                          </div>
                          <span className="font-bold text-slate-700">{r.user?.name || 'Unknown'}</span>
                        </div>
                      </td>
                      <td className="px-6 py-3 text-slate-500 font-medium">{format(new Date(r.date), 'MMM d, yyyy')}</td>
                      <td className="px-6 py-3 text-slate-500 font-medium">{r.checkIn || '—'}</td>
                      <td className="px-6 py-3 text-slate-500 font-medium">{r.checkOut || '—'}</td>
                      <td className="px-6 py-3"><StatusBadge status={r.status} /></td>
                      <td className="px-6 py-3 text-right">
                        {r.status === 'pending' || r.status === 'leave' ? (
                          <div className="flex justify-end gap-2">
                            <button onClick={() => updateRecord(r._id, 'present')} className="text-[10px] px-2 py-1 bg-emerald-100 text-emerald-700 rounded border border-emerald-200 font-bold hover:bg-emerald-200 transition-colors">Approve</button>
                            <button onClick={() => updateRecord(r._id, 'absent')} className="text-[10px] px-2 py-1 bg-rose-100 text-rose-700 rounded border border-rose-200 font-bold hover:bg-rose-200 transition-colors">Reject</button>
                          </div>
                        ) : (
                          <span className="text-slate-300 text-[10px] uppercase font-bold tracking-wider opacity-0 group-hover:opacity-100 transition-opacity">Logged</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {records.length === 0 && <p className="text-slate-400 text-center py-12 text-sm">No attendance records found.</p>}
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="w-full xl:w-80 flex flex-col gap-6 shrink-0 overflow-y-auto custom-scrollbar pr-1">
            
            {/* Action Required / Alerts */}
            {stats.absentUsers.length > 0 && (
              <div className="bg-rose-50 rounded-3xl border border-rose-100 shadow-sm p-5 shadow-rose-100/50">
                <h3 className="text-[10px] font-bold text-rose-800 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px]">warning</span> Absent Today
                </h3>
                <div className="space-y-2">
                  {stats.absentUsers.map((u, i) => (
                    <div key={i} className="flex items-center gap-2 p-2 bg-white/60 rounded-xl border border-rose-200/50">
                      <div className="w-6 h-6 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center text-[9px] font-black">{u.name.split(' ').map(n=>n[0]).join('')}</div>
                      <span className="text-[11px] font-bold text-rose-900">{u.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Late Check-ins */}
            <div className="rounded-3xl border border-transparent shadow-sm p-5 theme-blue">
              <h3 className="text-[10px] font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-amber-500 text-[16px]">history</span> Late Check-ins
              </h3>
              {stats.lateUsers.length > 0 ? (
                <div className="space-y-3">
                  {stats.lateUsers.map((u, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-amber-400"></div>
                      <span className="text-[11px] font-bold text-slate-700">{u.name}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4 bg-slate-50 rounded-xl border border-slate-100 border-dashed">
                  <span className="material-symbols-outlined text-slate-300 text-2xl mb-1">thumb_up</span>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Everyone on time</p>
                </div>
              )}
            </div>

            {/* Upcoming Holidays */}
            <div className="rounded-3xl border border-transparent shadow-sm p-5 flex-1 min-h-0 theme-orange">
              <h3 className="text-[10px] font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-blue-500 text-[16px]">celebration</span> Upcoming Holidays
              </h3>
              <div className="space-y-3">
                {[
                  { date: 'May 25', name: 'Memorial Day' },
                  { date: 'Jul 4', name: 'Independence Day' }
                ].map((h, i) => (
                  <div key={i} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-[11px] font-bold text-slate-700">{h.name}</span>
                    <span className="text-[10px] font-medium text-slate-500">{h.date}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      </div>

      {/* Mark Attendance Modal */}
      <Modal isOpen={markModal} onClose={() => setMarkModal(false)} title="Log Attendance">
        <form onSubmit={markAttendance} className="space-y-5">
          <div>
            <label className="text-[10px] uppercase tracking-widest font-extrabold text-slate-500 block mb-2">Intern</label>
            <select className="w-full bg-slate-50 rounded-xl px-4 py-3 text-sm outline-none border border-transparent focus:border-primary/20" value={form.userId} onChange={e => setForm(p => ({ ...p, userId: e.target.value }))} required>
              <option value="">Select intern...</option>
              {interns.map(i => <option key={i._id} value={i._id}>{i.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] uppercase tracking-widest font-extrabold text-slate-500 block mb-2">Date</label>
              <input type="date" className="w-full bg-slate-50 rounded-xl px-4 py-3 text-sm outline-none border border-transparent focus:border-primary/20" value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} />
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-widest font-extrabold text-slate-500 block mb-2">Status</label>
              <select className="w-full bg-slate-50 rounded-xl px-4 py-3 text-sm outline-none border border-transparent focus:border-primary/20" value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))}>
                {['present', 'late', 'absent', 'leave', 'wfh'].map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] uppercase tracking-widest font-extrabold text-slate-500 block mb-2">Check In</label>
              <input type="time" className="w-full bg-slate-50 rounded-xl px-4 py-3 text-sm outline-none border border-transparent focus:border-primary/20" value={form.checkIn} onChange={e => setForm(p => ({ ...p, checkIn: e.target.value }))} />
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-widest font-extrabold text-slate-500 block mb-2">Check Out</label>
              <input type="time" className="w-full bg-slate-50 rounded-xl px-4 py-3 text-sm outline-none border border-transparent focus:border-primary/20" value={form.checkOut} onChange={e => setForm(p => ({ ...p, checkOut: e.target.value }))} />
            </div>
          </div>
          <div className="pt-2">
            <button type="submit" className="w-full btn-primary py-3 text-xs uppercase tracking-wider font-bold">Log Record</button>
          </div>
        </form>
      </Modal>
    </PageWrapper>
  );
}
