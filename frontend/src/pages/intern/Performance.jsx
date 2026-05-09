import { useEffect, useState } from 'react';
import { performanceAPI } from '../../api';
import PageWrapper from '../../components/PageWrapper';
import LoadingSpinner from '../../components/LoadingSpinner';
import { format } from 'date-fns';

export default function InternPerformance() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [goals, setGoals] = useState([]);

  useEffect(() => {
    performanceAPI.getAll().then(r => {
      const data = r.data.data;
      setRecords(data);
      if (data.length > 0 && data[0].goals) {
        setGoals(data[0].goals);
      } else {
        setGoals([
          { title: 'Lead a technical presentation', status: 'pending' },
          { title: 'Improve documentation habits', status: 'pending' }
        ]);
      }
    }).finally(() => setLoading(false));
  }, []);

  const [isAddingGoal, setIsAddingGoal] = useState(false);
  const [newGoalTitle, setNewGoalTitle] = useState('');

  const toggleGoal = (index) => {
    const newGoals = [...goals];
    newGoals[index].status = newGoals[index].status === 'completed' ? 'pending' : 'completed';
    setGoals(newGoals);
  };

  const submitGoal = (e) => {
    e?.preventDefault();
    if (newGoalTitle.trim()) {
      setGoals(prev => [...prev, { title: newGoalTitle.trim(), status: 'pending' }]);
      setNewGoalTitle('');
      setIsAddingGoal(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  const latest = records[0] || {
    overallScore: 8.5,
    technicalScore: 8,
    communicationScore: 9,
    punctualityScore: 9,
    period: 'Q3 2026',
    evaluatedBy: { name: 'Sarah Jenkins' },
    feedback: 'Great progress on the backend APIs. Need to focus slightly more on writing test cases.',
  };

  const ScoreBarCompact = ({ label, score, color = 'bg-primary' }) => (
    <div className="flex items-center gap-3">
      <div className="w-24 shrink-0 text-[11px] font-bold text-slate-600 truncate">{label}</div>
      <div className="flex-1 bg-slate-100 rounded-full h-1.5 overflow-hidden flex">
        <div className={`${color} h-full transition-all duration-500`} style={{ width: `${(score || 0) * 10}%` }} />
      </div>
      <div className="w-8 text-right text-[11px] font-bold text-slate-900">{score || 0}</div>
    </div>
  );

  return (
    <PageWrapper>
      <div className="flex-1 flex flex-col gap-5 min-h-0">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center shrink-0">
          <div>
            <h1 className="font-headline font-bold text-2xl text-[#08133c] tracking-tight">Performance Hub</h1>
            <p className="text-[#536389] text-sm mt-0.5">Analytics, feedback, and career growth</p>
          </div>
          <div className="flex items-center gap-3 mt-3 sm:mt-0">
            <button 
              onClick={() => window.alert('Exporting performance report...')}
              className="flex items-center gap-2 bg-white border border-[#e5ecff] px-4 py-2 rounded-xl text-sm font-semibold text-[#536389] hover:bg-[#f8fbff] transition-all shadow-sm"
            >
              <span className="material-symbols-outlined text-[18px]">download</span> Export Report
            </button>
            <button 
              onClick={() => window.alert('Your review request has been sent to your PM.')}
              className="flex items-center gap-2 bg-gradient-to-r from-[#6a45f2] to-[#2daee8] text-white px-4 py-2 rounded-xl text-sm font-semibold hover:scale-[1.01] transition-all shadow-[0_14px_28px_rgba(74,90,230,0.24)]"
            >
              <span className="material-symbols-outlined text-[18px]">add_circle</span> Request Review
            </button>
          </div>
        </div>

        {/* Dense KPI Row */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 shrink-0">
          <div className="bg-gradient-to-br from-[#6f48f6] to-[#28a8f4] rounded-2xl p-4 text-white shadow-sm flex flex-col justify-between relative overflow-hidden">
            <div className="relative z-10 flex justify-between items-start mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-200">Overall Score</span>
              <span className="material-symbols-outlined text-white/50 text-[18px]">trending_up</span>
            </div>
            <div className="relative z-10 flex items-end gap-2">
              <span className="text-4xl font-black leading-none">{latest.overallScore}</span>
              <span className="text-[10px] text-blue-200 pb-1">/ 10</span>
            </div>
            <div className="absolute -bottom-4 -right-4 text-[100px] text-white/10 material-symbols-outlined font-black">star</div>
          </div>

          <div className="bg-white rounded-2xl border border-[#eef3ff] shadow-sm p-4 flex flex-col justify-between">
            <div className="flex justify-between items-start mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Attendance</span>
              <span className="material-symbols-outlined text-emerald-500 text-[18px]">how_to_reg</span>
            </div>
            <div className="flex items-end gap-2">
              <span className="text-3xl font-black text-slate-900 leading-none">96</span>
              <span className="text-[10px] text-slate-400 pb-1">%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1 mt-3">
              <div className="bg-emerald-500 h-1 rounded-full w-[96%]"></div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#eef3ff] shadow-sm p-4 flex flex-col justify-between">
            <div className="flex justify-between items-start mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Tasks Completed</span>
              <span className="material-symbols-outlined text-indigo-500 text-[18px]">task_alt</span>
            </div>
            <div className="flex items-end gap-2">
              <span className="text-3xl font-black text-slate-900 leading-none">42</span>
              <span className="text-[10px] text-slate-400 pb-1">this month</span>
            </div>
            <div className="flex gap-1 mt-3">
              {[1, 1, 1, 1, 1, 1, 1, 1, 0, 0].map((v, i) => (
                <div key={i} className={`flex-1 h-1 rounded-full ${v ? 'bg-indigo-500' : 'bg-slate-100'}`}></div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#eef3ff] shadow-sm p-4 flex flex-col justify-between">
            <div className="flex justify-between items-start mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Code Commits</span>
              <span className="material-symbols-outlined text-pink-500 text-[18px]">code</span>
            </div>
            <div className="flex items-end gap-2">
              <span className="text-3xl font-black text-slate-900 leading-none">128</span>
              <span className="text-[10px] text-slate-400 pb-1">total</span>
            </div>
            <p className="text-[10px] font-bold text-emerald-500 mt-2 flex items-center gap-1">
              <span className="material-symbols-outlined text-[12px]">arrow_upward</span> 12% vs last week
            </p>
          </div>
        </div>

        {/* Main Workspace Layout */}
        <div className="flex-1 flex flex-col xl:flex-row gap-5 min-h-0">
          
          {/* Main Content Area */}
          <div className="flex-1 flex flex-col gap-5 overflow-y-auto custom-scrollbar pr-1 min-w-0">
            
            <div className="flex flex-col lg:flex-row gap-5 shrink-0">
              {/* Score Breakdown Widget */}
              <div className="flex-1 bg-white rounded-3xl border border-[#eef3ff] shadow-[0_18px_45px_rgba(66,82,165,0.08)] p-5 flex flex-col">
                <h3 className="text-[11px] font-bold text-[#08133c] uppercase tracking-wider mb-4 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-blue-500 text-[16px]">bar_chart</span> Score Breakdown
                </h3>
                <div className="flex-1 flex flex-col justify-center gap-4">
                  <ScoreBarCompact label="Technical Skills" score={latest.technicalScore || latest.metrics?.technical / 10} color="bg-blue-500" />
                  <ScoreBarCompact label="Communication" score={latest.communicationScore || latest.metrics?.communication / 10} color="bg-indigo-500" />
                  <ScoreBarCompact label="Punctuality" score={latest.punctualityScore || latest.metrics?.punctuality / 10} color="bg-emerald-500" />
                  <ScoreBarCompact label="Problem Solving" score={8.5} color="bg-purple-500" />
                  <ScoreBarCompact label="Teamwork" score={9.5} color="bg-pink-500" />
                </div>
              </div>

              {/* Feedback Widget */}
              <div className="flex-1 bg-white rounded-3xl border border-[#eef3ff] shadow-[0_18px_45px_rgba(66,82,165,0.08)] p-5 flex flex-col">
                <h3 className="text-[11px] font-bold text-[#08133c] uppercase tracking-wider mb-4 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-amber-500 text-[16px]">reviews</span> Recent Feedback
                </h3>
                <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-3">
                  <div className="bg-amber-50/50 rounded-2xl p-3 border border-amber-100/50">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-5 h-5 bg-amber-200 text-amber-700 rounded-md flex items-center justify-center font-bold text-[10px]">
                        {(latest.evaluatedBy?.name || latest.pm || 'S')[0]}
                      </div>
                      <span className="text-[11px] font-bold text-slate-800">{latest.evaluatedBy?.name || latest.pm || 'Evaluator'}</span>
                      <span className="text-[9px] text-slate-400 ml-auto">
                        {latest.createdAt ? format(new Date(latest.createdAt), 'MMM d') : 'Recent'}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-slate-700 leading-relaxed">{latest.feedback || 'No feedback provided yet.'}</p>
                  </div>
                  <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-5 h-5 bg-slate-200 text-slate-700 rounded-md flex items-center justify-center font-bold text-[10px]">H</div>
                      <span className="text-[11px] font-bold text-slate-800">HR Department</span>
                      <span className="text-[9px] text-slate-400 ml-auto">1 week ago</span>
                    </div>
                    <p className="text-[11.5px] text-slate-700 leading-relaxed">Excellent communication during the sprint review. Keep it up!</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Weekly Summaries Feed */}
            <div className="bg-white rounded-3xl border border-[#eef3ff] shadow-[0_18px_45px_rgba(66,82,165,0.08)] p-5 flex-1 flex flex-col min-h-[250px]">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-[11px] font-bold text-[#08133c] uppercase tracking-wider flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-teal-500 text-[16px]">view_timeline</span> Weekly Summaries
                </h3>
                <button className="text-[10px] font-bold text-[#229fdd] hover:underline">View History</button>
              </div>
              <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-4">
                {[
                  { week: 'Week 12', desc: 'Completed backend integration for payments module. Resolved 5 critical bugs.', metric: '100% Tasks' },
                  { week: 'Week 11', desc: 'Started working on the user profile redesign. Good collaboration with UI team.', metric: '85% Tasks' },
                  { week: 'Week 10', desc: 'Sprint planning and initial setup for the new microservice architecture.', metric: '90% Tasks' }
                ].map((w, i) => (
                  <div key={i} className="flex gap-4 group">
                    <div className="flex flex-col items-center">
                      <div className="w-2 h-2 rounded-full bg-slate-200 group-hover:bg-teal-500 transition-colors mt-1.5"></div>
                      <div className="w-px h-full bg-slate-100 my-1"></div>
                    </div>
                    <div className="pb-3 flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-slate-900">{w.week}</span>
                        <span className="text-[10px] font-bold text-teal-600 bg-teal-50 px-2 py-0.5 rounded-md">{w.metric}</span>
                      </div>
                      <p className="text-[12px] text-slate-500 leading-snug">{w.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Right Contextual Sidebar */}
          <div className="w-full xl:w-72 shrink-0 flex flex-col gap-5 overflow-y-auto custom-scrollbar">
            
            {/* Achievements Widget */}
            <div className="bg-white rounded-3xl border border-[#eef3ff] shadow-[0_18px_45px_rgba(66,82,165,0.08)] p-5">
              <h3 className="text-[10px] font-bold text-[#08133c] uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-yellow-500 text-[16px]">workspace_premium</span> Achievements
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col items-center text-center p-3 bg-yellow-50/50 border border-yellow-100/50 rounded-2xl cursor-pointer hover:bg-yellow-50 transition-colors">
                  <div className="w-10 h-10 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center mb-2">
                    <span className="material-symbols-outlined text-[20px]">bolt</span>
                  </div>
                  <span className="text-[10px] font-bold text-slate-800 leading-tight">Fastest Coder</span>
                </div>
                <div className="flex flex-col items-center text-center p-3 bg-emerald-50/50 border border-emerald-100/50 rounded-2xl cursor-pointer hover:bg-emerald-50 transition-colors">
                  <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-2">
                    <span className="material-symbols-outlined text-[20px]">verified</span>
                  </div>
                  <span className="text-[10px] font-bold text-slate-800 leading-tight">Perfect Quality</span>
                </div>
                <div className="flex flex-col items-center text-center p-3 bg-slate-50 border border-slate-100 rounded-2xl opacity-50 grayscale">
                  <div className="w-10 h-10 bg-slate-200 text-slate-500 rounded-full flex items-center justify-center mb-2">
                    <span className="material-symbols-outlined text-[20px]">lock</span>
                  </div>
                  <span className="text-[10px] font-bold text-slate-800 leading-tight">Sprint Master</span>
                </div>
              </div>
            </div>

            {/* My Goals Widget */}
            <div className="bg-white rounded-3xl border border-[#eef3ff] shadow-[0_18px_45px_rgba(66,82,165,0.08)] p-5 flex-1">
              <h3 className="text-[10px] font-bold text-[#08133c] uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[#655cff] text-[16px]">flag</span> Active Goals
              </h3>
              <div className="space-y-2.5">
                {goals.map((goal, i) => (
                  <div 
                    key={i} 
                    onClick={() => toggleGoal(i)}
                    className="flex items-start gap-2.5 p-2.5 rounded-xl border border-[#e5ecff] hover:border-[#bfeeff] transition-colors cursor-pointer group"
                  >
                    <div className={`w-5 h-5 rounded flex shrink-0 items-center justify-center mt-0.5 ${goal.status === 'completed' ? 'bg-[#e2f8ee] text-[#16b87e]' : 'bg-[#f0f5ff] text-[#9aa6c4] group-hover:bg-[#eefaff]'}`}>
                      <span className="material-symbols-outlined text-[14px]">{goal.status === 'completed' ? 'check' : ''}</span>
                    </div>
                    <p className={`text-[11.5px] font-medium leading-tight ${goal.status === 'completed' ? 'line-through text-[#9aa6c4]' : 'text-[#08133c]'}`}>{goal.title}</p>
                  </div>
                ))}

                {isAddingGoal ? (
                  <form onSubmit={submitGoal} className="mt-2 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="flex items-center gap-2 p-2 rounded-xl border-2 border-[#9bdfff] bg-white ring-4 ring-[#2daee8]/10">
                      <input
                        autoFocus
                        type="text"
                        placeholder="What's your goal?"
                        value={newGoalTitle}
                        onChange={(e) => setNewGoalTitle(e.target.value)}
                        onBlur={() => !newGoalTitle && setIsAddingGoal(false)}
                        className="flex-1 bg-transparent border-none outline-none text-[11.5px] font-medium text-slate-700 placeholder:text-slate-300"
                      />
                      <button type="submit" className="w-6 h-6 bg-[#28a8df] text-white rounded-lg flex items-center justify-center hover:bg-[#229fdd] transition-colors">
                        <span className="material-symbols-outlined text-[14px]">check</span>
                      </button>
                    </div>
                  </form>
                ) : (
                  <button 
                    onClick={() => setIsAddingGoal(true)}
                    className="w-full mt-2 py-2 border border-dashed border-[#dce7ff] rounded-xl text-[10px] font-bold text-[#8a96b8] hover:text-[#229fdd] hover:border-[#bfeeff] transition-all flex items-center justify-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[14px]">add</span> Add Goal
                  </button>
                )}
              </div>
            </div>

          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
