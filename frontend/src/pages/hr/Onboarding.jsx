import { useState, useEffect } from 'react';
import { usersAPI, documentsAPI } from '../../api';
import PageWrapper from '../../components/PageWrapper';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import InterviewTracker from '../../components/hr/InterviewTracker';

const Field = ({ label, name, value, onChange, type = 'text', placeholder, required = false }) => (
  <div>
    <label className="text-[10px] uppercase tracking-widest font-extrabold text-slate-500 block mb-2">{label}</label>
    <input
      type={type} name={name} value={value} onChange={onChange}
      placeholder={placeholder}
      className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-slate-400 font-medium text-slate-800"
      required={required}
    />
  </div>
);

const getAvatarColor = (name) => {
  const colors = [
    'bg-blue-50 text-blue-600 border-blue-100',
    'bg-emerald-50 text-emerald-600 border-emerald-100',
    'bg-indigo-50 text-indigo-600 border-indigo-100',
    'bg-amber-50 text-amber-600 border-amber-100',
    'bg-rose-50 text-rose-600 border-rose-100',
    'bg-purple-50 text-purple-600 border-purple-100',
  ];
  const charCode = name.charCodeAt(0) || 0;
  return colors[charCode % colors.length];
};

export default function HROnboarding() {
  const [activeView, setActiveView] = useState('interviews');
  const [form, setForm] = useState({
    name: '',
    email: '',
    college: '',
    department: '',
    phone: '',
    interviewDate: '',
    interviewer: '',
    interviewRound: 'Technical',
    interviewMode: 'Online',
    interviewStatus: 'Scheduled',
    technicalScore: '',
    communicationScore: '',
    interviewFeedback: '',
  });
  const [loading, setLoading] = useState(false);
  const [recentInterns, setRecentInterns] = useState([]);
  const [pendingDocs, setPendingDocs] = useState([]);
  const [pageLoading, setPageLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      usersAPI.getAll({ role: 'intern' }),
      documentsAPI.getAll({ status: 'pending' })
    ]).then(([users, docs]) => {
      setRecentInterns(users.data.data.slice(0, 4));
      setPendingDocs(docs.data.data.slice(0, 3));
    }).finally(() => setPageLoading(false));
  }, []);

  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await usersAPI.create({ ...form, role: 'intern', password: 'Intern@123' });
      toast.success(`Intern ${form.name} onboarded!`);
      setRecentInterns(p => [res.data.data, ...p].slice(0, 4));
      setForm({
        name: '',
        email: '',
        college: '',
        department: '',
        phone: '',
        interviewDate: '',
        interviewer: '',
        interviewRound: 'Technical',
        interviewMode: 'Online',
        interviewStatus: 'Scheduled',
        technicalScore: '',
        communicationScore: '',
        interviewFeedback: '',
      });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create intern');
    } finally { setLoading(false); }
  };

  if (pageLoading) return <LoadingSpinner text="Loading Onboarding Workspace..." />;

  return (
    <PageWrapper>
      <div className="flex-1 flex flex-col gap-6 min-h-0">
        
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center shrink-0">
          <div>
            <h1 className="font-headline font-bold text-2xl text-slate-900 tracking-tight">
              {activeView === 'onboarding' ? 'Onboarding Center' : 'Interview Tracking'}
            </h1>
            <p className="text-slate-500 text-sm mt-0.5">
              {activeView === 'onboarding' ? 'Streamline intern induction and track compliance' : 'Monitor candidate progress and interview analytics'}
            </p>
          </div>
          <div className="bg-slate-100 p-1 rounded-2xl flex items-center gap-1 self-end sm:self-auto mt-4 sm:mt-0 shrink-0">
            <button 
              onClick={() => setActiveView('interviews')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeView === 'interviews' ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <span className="material-symbols-outlined text-[18px]">contact_page</span> Tracker
            </button>
            <button 
              onClick={() => setActiveView('onboarding')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeView === 'onboarding' ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <span className="material-symbols-outlined text-[18px]">person_add</span> Provision
            </button>
          </div>
        </div>

        {activeView === 'interviews' ? (
          <InterviewTracker />
        ) : (
          <div className="flex-1 flex flex-col xl:flex-row gap-6 min-h-0">
          
          {/* Main Workspace Area - Onboarding Form */}
          <div className="flex-1 overflow-y-auto custom-scrollbar pr-1">
            <div className="rounded-3xl border border-transparent shadow-sm p-8 theme-purple">
              <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">person_add</span>
                New Intern Profile
              </h2>
              
              <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Field label="Full Name" name="name" value={form.name} onChange={handleChange} placeholder="John Smith" required />
                  <Field label="Email Address" name="email" value={form.email} onChange={handleChange} type="email" placeholder="john.smith@movicloudlabs.com" required />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Field label="Department" name="department" value={form.department} onChange={handleChange} placeholder="Engineering" required />
                  <Field label="Phone Number" name="phone" value={form.phone} onChange={handleChange} placeholder="+1 234 567 8900" required />
                </div>

                <Field label="College / University" name="college" value={form.college} onChange={handleChange} placeholder="Stanford University" required />

                <div className="rounded-3xl border border-[#e6ecff] bg-gradient-to-r from-[#f8faff] to-[#fff7fb] p-5">
                  <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-[17px]">clinical_notes</span>
                    Complete Interview Details
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <Field label="Interview Date" name="interviewDate" type="date" value={form.interviewDate} onChange={handleChange} />
                    <Field label="Interviewer" name="interviewer" value={form.interviewer} onChange={handleChange} placeholder="Sarah Jenkins" />

                    <div>
                      <label className="text-[10px] uppercase tracking-widest font-extrabold text-slate-500 block mb-2">Round</label>
                      <select name="interviewRound" value={form.interviewRound} onChange={handleChange} className="w-full bg-white border border-[#e6ecff] rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all font-medium text-slate-800">
                        <option>Screening</option>
                        <option>Technical</option>
                        <option>HR</option>
                        <option>Final</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] uppercase tracking-widest font-extrabold text-slate-500 block mb-2">Mode</label>
                      <select name="interviewMode" value={form.interviewMode} onChange={handleChange} className="w-full bg-white border border-[#e6ecff] rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all font-medium text-slate-800">
                        <option>Online</option>
                        <option>In-person</option>
                        <option>Phone</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] uppercase tracking-widest font-extrabold text-slate-500 block mb-2">Status</label>
                      <select name="interviewStatus" value={form.interviewStatus} onChange={handleChange} className="w-full bg-white border border-[#e6ecff] rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all font-medium text-slate-800">
                        <option>Scheduled</option>
                        <option>Completed</option>
                        <option>Selected</option>
                        <option>Rejected</option>
                        <option>On Hold</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <Field label="Technical Score" name="technicalScore" type="number" value={form.technicalScore} onChange={handleChange} placeholder="8" />
                      <Field label="Communication" name="communicationScore" type="number" value={form.communicationScore} onChange={handleChange} placeholder="9" />
                    </div>
                  </div>

                  <div className="mt-5">
                    <label className="text-[10px] uppercase tracking-widest font-extrabold text-slate-500 block mb-2">Interview Feedback</label>
                    <textarea
                      name="interviewFeedback"
                      value={form.interviewFeedback}
                      onChange={handleChange}
                      placeholder="Capture skills, strengths, concerns, and final HR notes."
                      rows={4}
                      className="w-full bg-white border border-[#e6ecff] rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-slate-400 font-medium text-slate-800 resize-none"
                    />
                  </div>
                </div>
                
                <div className="bg-amber-50 rounded-2xl p-4 border border-amber-100 flex items-start gap-3">
                  <span className="material-symbols-outlined text-amber-500 mt-0.5">security</span>
                  <div>
                    <p className="text-xs font-bold text-amber-800 uppercase tracking-wider mb-1">Temporary Credentials</p>
                    <p className="text-[11px] text-amber-700/80 leading-relaxed font-medium">
                      Account will be provisioned with password <strong className="bg-white px-1.5 py-0.5 rounded text-amber-900">Intern@123</strong>. 
                      User must change this upon first login to access operational dashboards.
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                  <button type="button" onClick={() => setForm({
                    name: '',
                    email: '',
                    college: '',
                    department: '',
                    phone: '',
                    interviewDate: '',
                    interviewer: '',
                    interviewRound: 'Technical',
                    interviewMode: 'Online',
                    interviewStatus: 'Scheduled',
                    technicalScore: '',
                    communicationScore: '',
                    interviewFeedback: '',
                  })} className="px-6 py-2.5 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-50 transition-all uppercase tracking-wider">
                    Clear Form
                  </button>
                  <button type="submit" disabled={loading} className="btn-primary px-8 py-2.5 text-xs flex items-center justify-center gap-2 uppercase tracking-wider">
                    {loading ? <><div className="spinner" /> Provisioning...</> : 'Provision Account'}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Right Sidebar Area - Support Panel */}
          <div className="w-full xl:w-80 flex flex-col gap-6 shrink-0 overflow-y-auto custom-scrollbar pr-1">
            
            {/* Onboarding Checklist */}
            <div className="rounded-3xl border border-transparent shadow-sm p-5 theme-mint">
              <h3 className="text-[10px] font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-emerald-500 text-[16px]">checklist</span> Setup Checklist
              </h3>
              <div className="space-y-3">
                {[
                  { label: 'Create User Profile', done: true },
                  { label: 'Generate Email Address', done: true },
                  { label: 'Assign Default Projects', done: false },
                  { label: 'Send Welcome Package', done: false },
                  { label: 'Schedule Orientation', done: false },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded flex items-center justify-center border ${item.done ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-200 bg-slate-50'}`}>
                      {item.done && <span className="material-symbols-outlined text-[14px]">check</span>}
                    </div>
                    <span className={`text-[11px] font-bold ${item.done ? 'text-slate-400 line-through' : 'text-slate-700'}`}>{item.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Pending Documents */}
            <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-6">
              <div className="rounded-2xl border border-transparent p-3 mb-5 flex items-center gap-3 shadow-sm shadow-slate-200/50 theme-blue">
                <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-500 flex items-center justify-center border border-rose-100">
                  <span className="material-symbols-outlined text-[18px]">pending_actions</span>
                </div>
                <h3 className="text-[10px] font-black text-slate-800 uppercase tracking-widest">Pending Compliance</h3>
              </div>
              
              {pendingDocs.length > 0 ? (
                <div className="space-y-3">
                  {pendingDocs.map(doc => (
                    <div key={doc._id} className="group flex items-center gap-3 p-3 rounded-2xl border border-transparent hover:border-slate-100 hover:bg-slate-50 transition-all cursor-pointer">
                      <div className="w-10 h-10 rounded-xl bg-white text-rose-400 flex items-center justify-center shadow-sm border border-slate-50 group-hover:scale-110 transition-transform">
                        <span className="material-symbols-outlined text-[20px]">description</span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-bold text-slate-800 truncate">{doc.user?.name}</p>
                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tight truncate">Missing: {doc.category}</p>
                      </div>
                      <span className="material-symbols-outlined text-slate-300 group-hover:text-rose-500 transition-colors">arrow_forward</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 bg-slate-50 rounded-[1.5rem] border border-slate-100 border-dashed">
                  <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center mx-auto mb-2 shadow-sm">
                    <span className="material-symbols-outlined text-emerald-500 text-xl">verified</span>
                  </div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">All Compliant</p>
                </div>
              )}
            </div>

            {/* Recently Added Interns */}
            <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-6 flex flex-col">
              <div className="rounded-2xl border border-transparent p-3 mb-5 flex items-center gap-3 shadow-sm shadow-slate-200/50 theme-orange">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-500 flex items-center justify-center border border-indigo-100">
                  <span className="material-symbols-outlined text-[18px]">group_add</span>
                </div>
                <h3 className="text-[10px] font-black text-slate-800 uppercase tracking-widest">Recent Provisions</h3>
              </div>
              
              <div className="space-y-3 pr-1">
                {recentInterns.map(intern => (
                  <div key={intern._id} className="group flex items-center gap-3 p-3 rounded-2xl border border-transparent hover:border-slate-100 hover:bg-slate-50 transition-all cursor-pointer">
                    <div className={`w-10 h-10 rounded-xl border flex items-center justify-center font-black text-xs shadow-sm transition-transform group-hover:scale-110 ${getAvatarColor(intern.name)}`}>
                      {intern.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-slate-800 truncate">{intern.name}</p>
                      <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tight">
                        Joined {format(new Date(intern.joiningDate || new Date()), 'MMM d, yyyy')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        )}
      </div>
    </PageWrapper>
  );
}
