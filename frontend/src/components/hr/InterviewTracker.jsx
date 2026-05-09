import React, { useState } from 'react';

const MOCK_INTERVIEWS = [
  {
    id: 1,
    name: 'Eleanor Shellstrop',
    department: 'Engineering',
    role: 'Frontend Developer Intern',
    college: 'Arizona State University',
    round: 'Technical',
    status: 'In Review',
    progress: 60,
    lastUpdated: '10 mins ago',
    date: '2026-05-09 10:00 AM',
    interviewer: 'Sarah Jenkins',
    mode: 'Online (Zoom)',
    technicalScore: 85,
    communicationScore: 92,
    aptitude: 88,
    problemSolving: 80,
    confidence: 90,
    feedback: 'Strong grasp of React fundamentals. Needs some work on advanced state management but shows high potential.',
    step: 2,
    avatarColor: 'bg-emerald-50 text-emerald-600 border-emerald-200'
  },
  {
    id: 2,
    name: 'Chidi Anagonye',
    department: 'Product',
    role: 'Product Management Intern',
    college: 'Sorbonne University',
    round: 'HR',
    status: 'Scheduled',
    progress: 80,
    lastUpdated: '2 hours ago',
    date: '2026-05-10 02:00 PM',
    interviewer: 'Michael Realman',
    mode: 'In-Person',
    technicalScore: 75,
    communicationScore: 95,
    aptitude: 90,
    problemSolving: 92,
    confidence: 85,
    feedback: 'Extremely analytical and thoughtful. Sometimes overthinks simple problems but provides comprehensive solutions.',
    step: 3,
    avatarColor: 'bg-blue-50 text-blue-600 border-blue-200'
  },
  {
    id: 3,
    name: 'Tahani Al-Jamil',
    department: 'Design',
    role: 'UX/UI Design Intern',
    college: 'Oxford University',
    round: 'Final',
    status: 'Selected',
    progress: 100,
    lastUpdated: '1 day ago',
    date: '2026-05-07 11:30 AM',
    interviewer: 'Janet Universe',
    mode: 'Online (Google Meet)',
    technicalScore: 90,
    communicationScore: 98,
    aptitude: 85,
    problemSolving: 88,
    confidence: 100,
    feedback: 'Exceptional portfolio. Great eye for detail and fantastic communication skills.',
    step: 4,
    avatarColor: 'bg-purple-50 text-purple-600 border-purple-200'
  },
  {
    id: 4,
    name: 'Jason Mendoza',
    department: 'Engineering',
    role: 'QA Engineer Intern',
    college: 'Florida State University',
    round: 'Screening',
    status: 'Rejected',
    progress: 20,
    lastUpdated: '3 days ago',
    date: '2026-05-05 04:00 PM',
    interviewer: 'Sarah Jenkins',
    mode: 'Online (Zoom)',
    technicalScore: 40,
    communicationScore: 60,
    aptitude: 50,
    problemSolving: 45,
    confidence: 95,
    feedback: 'Enthusiastic but lacks basic technical fundamentals required for the role.',
    step: 0,
    avatarColor: 'bg-rose-50 text-rose-600 border-rose-200'
  },
  {
    id: 5,
    name: 'Janet',
    department: 'Data Science',
    role: 'Data Analyst Intern',
    college: 'Void University',
    round: 'Technical',
    status: 'Pending',
    progress: 40,
    lastUpdated: 'Just now',
    date: 'TBD',
    interviewer: 'Unassigned',
    mode: 'TBD',
    technicalScore: 0,
    communicationScore: 0,
    aptitude: 0,
    problemSolving: 0,
    confidence: 0,
    feedback: 'Awaiting technical assessment scheduling.',
    step: 1,
    avatarColor: 'bg-indigo-50 text-indigo-600 border-indigo-200'
  }
];

const STEPS = ['Applied', 'Shortlisted', 'Technical', 'HR', 'Selected', 'Onboarded'];

const STATUS_COLORS = {
  'Scheduled': 'bg-blue-50 text-blue-600 border-blue-200',
  'In Review': 'bg-orange-50 text-orange-600 border-orange-200',
  'Selected': 'bg-emerald-50 text-emerald-600 border-emerald-200',
  'Rejected': 'bg-rose-50 text-rose-600 border-rose-200',
  'Pending': 'bg-purple-50 text-purple-600 border-purple-200',
};

const SkillBar = ({ label, value, colorClass }) => (
  <div className="mb-3">
    <div className="flex justify-between items-end mb-1">
      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{label}</span>
      <span className="text-[10px] font-black text-slate-800">{value}%</span>
    </div>
    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
      <div className={`h-full rounded-full transition-all duration-1000 ${colorClass}`} style={{ width: `${value}%` }} />
    </div>
  </div>
);

export default function InterviewTracker() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedId, setSelectedId] = useState(MOCK_INTERVIEWS[0].id);

  const filtered = MOCK_INTERVIEWS.filter(item => {
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase()) || item.role.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'All' || item.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const selected = MOCK_INTERVIEWS.find(i => i.id === selectedId);

  return (
    <div className="flex-1 flex flex-col xl:flex-row gap-6 min-h-0 animate-in fade-in duration-500">
      
      {/* LEFT PANEL - INTERVIEW LIST */}
      <div className="w-full xl:w-96 flex flex-col gap-4 shrink-0">
        
        {/* Filters */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-4 flex flex-col gap-3 shrink-0">
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[18px]">search</span>
            <input 
              type="text" 
              placeholder="Search candidates..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border-none rounded-2xl text-xs font-medium focus:ring-2 focus:ring-primary/20 outline-none"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto custom-scrollbar pb-1">
            {['All', 'Scheduled', 'In Review', 'Selected', 'Pending'].map(s => (
              <button 
                key={s} 
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider whitespace-nowrap transition-all border ${
                  statusFilter === s ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto custom-scrollbar pr-1 flex flex-col gap-3 min-h-0">
          {filtered.map(item => (
            <div 
              key={item.id} 
              onClick={() => setSelectedId(item.id)}
              className={`p-4 rounded-3xl border transition-all cursor-pointer group ${
                selectedId === item.id 
                  ? 'bg-white border-primary/30 shadow-md shadow-primary/5' 
                  : 'bg-white border-slate-100 shadow-sm hover:border-slate-300'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black text-sm border ${item.avatarColor}`}>
                  {item.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start mb-0.5">
                    <h3 className="text-sm font-bold text-slate-800 truncate">{item.name}</h3>
                    <span className="text-[9px] text-slate-400 font-medium whitespace-nowrap">{item.lastUpdated}</span>
                  </div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest truncate">{item.department}</p>
                </div>
              </div>
              
              <div className="mt-4 flex items-center justify-between">
                <div className={`px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider border ${STATUS_COLORS[item.status]}`}>
                  {item.status}
                </div>
                <div className="text-[10px] font-bold text-slate-400">
                  Round: <span className="text-slate-700">{item.round}</span>
                </div>
              </div>
              
              <div className="mt-3 w-full h-1 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-primary rounded-full" style={{ width: `${item.progress}%` }} />
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="text-center py-10 text-slate-400 text-sm font-medium">
              No candidates found
            </div>
          )}
        </div>
      </div>

      {/* RIGHT PANEL - DASHBOARD */}
      {selected ? (
        <div className="flex-1 overflow-y-auto custom-scrollbar pr-1 flex flex-col gap-6 min-h-0">
          
          {/* Stepper */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-5 shrink-0 overflow-x-auto custom-scrollbar">
            <div className="flex items-center min-w-max">
              {STEPS.map((step, idx) => (
                <div key={step} className="flex items-center">
                  <div className={`flex items-center justify-center h-8 px-4 rounded-xl text-[10px] font-bold uppercase tracking-widest border transition-all ${
                    idx <= selected.step ? 'bg-primary/10 text-primary border-primary/20' : 'bg-slate-50 text-slate-400 border-slate-100'
                  }`}>
                    {step}
                  </div>
                  {idx < STEPS.length - 1 && (
                    <div className={`w-8 h-px mx-2 ${idx < selected.step ? 'bg-primary/30' : 'bg-slate-100'}`} />
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 shrink-0">
            {/* Candidate Header & Actions */}
            <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 shadow-sm p-6 flex flex-col sm:flex-row gap-6 items-start sm:items-center justify-between theme-blue">
              <div className="flex items-center gap-4">
                <div className={`w-16 h-16 rounded-[1.25rem] flex items-center justify-center font-black text-2xl border-2 shadow-sm ${selected.avatarColor}`}>
                  {selected.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <h2 className="text-xl font-headline font-bold text-slate-900">{selected.name}</h2>
                  <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">{selected.role}</p>
                  <div className="flex items-center gap-2 mt-2 text-[10px] font-bold text-slate-400">
                    <span className="material-symbols-outlined text-[14px]">school</span> {selected.college}
                  </div>
                </div>
              </div>
              <div className="flex flex-col sm:items-end gap-2 w-full sm:w-auto">
                <div className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border ${STATUS_COLORS[selected.status]}`}>
                  {selected.status}
                </div>
                <div className="flex gap-2 mt-2">
                  <button className="w-8 h-8 rounded-xl bg-slate-50 text-slate-600 border border-slate-200 flex items-center justify-center hover:bg-slate-100 transition-colors shadow-sm" title="Send Mail">
                    <span className="material-symbols-outlined text-[16px]">mail</span>
                  </button>
                  <button className="w-8 h-8 rounded-xl bg-slate-50 text-slate-600 border border-slate-200 flex items-center justify-center hover:bg-slate-100 transition-colors shadow-sm" title="Schedule">
                    <span className="material-symbols-outlined text-[16px]">calendar_month</span>
                  </button>
                  <button className="px-4 h-8 rounded-xl bg-primary text-white text-[10px] font-bold uppercase tracking-widest hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20">
                    Advance
                  </button>
                </div>
              </div>
            </div>

            {/* Overall Score */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 flex flex-col justify-center items-center relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-bl-[100px] pointer-events-none" />
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Overall Fit</h3>
              <div className="text-4xl font-black text-slate-800 tracking-tighter">
                {selected.technicalScore ? ((selected.technicalScore + selected.communicationScore + selected.problemSolving) / 3).toFixed(0) : 0}<span className="text-lg text-slate-300">/100</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 shrink-0">
            {/* Left Col: Analytics & Docs */}
            <div className="xl:col-span-1 flex flex-col gap-6">
              
              {/* Analytics */}
              <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 theme-purple">
                <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-widest mb-5 flex items-center gap-2">
                  <span className="material-symbols-outlined text-purple-500 text-[18px]">donut_small</span>
                  Performance
                </h3>
                <SkillBar label="Technical" value={selected.technicalScore} colorClass="bg-blue-500" />
                <SkillBar label="Communication" value={selected.communicationScore} colorClass="bg-emerald-500" />
                <SkillBar label="Problem Solving" value={selected.problemSolving} colorClass="bg-amber-500" />
                <SkillBar label="Aptitude" value={selected.aptitude} colorClass="bg-indigo-500" />
              </div>

              {/* Documents */}
              <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 theme-orange">
                <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <span className="material-symbols-outlined text-orange-500 text-[18px]">folder_zip</span>
                  Attachments
                </h3>
                <div className="flex flex-wrap gap-2">
                  <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-[10px] font-bold text-slate-600 cursor-pointer hover:bg-slate-100 transition-colors">
                    <span className="material-symbols-outlined text-[14px]">picture_as_pdf</span> Resume.pdf
                  </div>
                  <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-[10px] font-bold text-slate-600 cursor-pointer hover:bg-slate-100 transition-colors">
                    <span className="material-symbols-outlined text-[14px]">link</span> Portfolio
                  </div>
                  <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-[10px] font-bold text-slate-600 cursor-pointer hover:bg-slate-100 transition-colors">
                    <span className="material-symbols-outlined text-[14px]">edit_document</span> Int_Notes.docx
                  </div>
                </div>
              </div>

            </div>

            {/* Right Col: Timeline & Activity */}
            <div className="xl:col-span-2 flex flex-col gap-6">
              
              {/* Interview Timeline Card */}
              <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 theme-mint">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                    <span className="material-symbols-outlined text-emerald-500 text-[18px]">forum</span>
                    Interview Summary
                  </h3>
                  <button className="text-[10px] font-bold text-primary hover:underline uppercase tracking-widest">
                    Upload Feedback
                  </button>
                </div>

                <div className="bg-slate-50/50 rounded-2xl border border-slate-100 p-5">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">{selected.round} Round</h4>
                      <div className="flex items-center gap-3 mt-1 text-[10px] font-bold text-slate-500">
                        <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[14px]">event</span> {selected.date}</span>
                        <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[14px]">person</span> {selected.interviewer}</span>
                        <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[14px]">videocam</span> {selected.mode}</span>
                      </div>
                    </div>
                    <div className={`px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider border ${STATUS_COLORS[selected.status]}`}>
                      {selected.status}
                    </div>
                  </div>
                  
                  <div className="bg-white rounded-xl border border-slate-200 p-4 relative overflow-hidden">
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary/20" />
                    <p className="text-xs text-slate-600 leading-relaxed font-medium">
                      "{selected.feedback}"
                    </p>
                  </div>
                </div>
              </div>

              {/* Activity Log */}
              <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 flex-1 min-h-0 overflow-y-auto custom-scrollbar">
                <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-widest mb-5 flex items-center gap-2">
                  <span className="material-symbols-outlined text-blue-500 text-[18px]">history</span>
                  Activity Log
                </h3>
                <div className="space-y-4">
                  {[
                    { title: 'Moved to Technical Round', time: selected.lastUpdated, icon: 'arrow_forward', color: 'text-blue-500 bg-blue-50 border-blue-100' },
                    { title: 'Resume Screened', time: '1 day ago', icon: 'fact_check', color: 'text-emerald-500 bg-emerald-50 border-emerald-100' },
                    { title: 'Application Received', time: '3 days ago', icon: 'mail', color: 'text-slate-500 bg-slate-50 border-slate-200' },
                  ].map((log, i) => (
                    <div key={i} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center border ${log.color}`}>
                          <span className="material-symbols-outlined text-[14px]">{log.icon}</span>
                        </div>
                        {i < 2 && <div className="w-px h-full bg-slate-100 my-1" />}
                      </div>
                      <div className="pt-1.5 pb-4">
                        <p className="text-xs font-bold text-slate-800">{log.title}</p>
                        <p className="text-[10px] font-medium text-slate-400 mt-0.5">{log.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center bg-slate-50/50 rounded-3xl border border-slate-100 border-dashed">
          <div className="text-center">
            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm border border-slate-100 text-slate-300">
              <span className="material-symbols-outlined text-3xl">person_search</span>
            </div>
            <h3 className="text-sm font-bold text-slate-800">No Candidate Selected</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">Select a candidate from the list to view their interview timeline and analytics.</p>
          </div>
        </div>
      )}

    </div>
  );
}
