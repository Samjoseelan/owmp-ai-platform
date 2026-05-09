import { useEffect, useState } from 'react';
import { resourcesAPI } from '../../api';
import PageWrapper from '../../components/PageWrapper';
import LoadingSpinner from '../../components/LoadingSpinner';

const CATEGORIES = ['All', 'Video', 'Article', 'Course', 'Tool', 'Other'];
const DIFF_COLORS = {
  Beginner: 'bg-[#d7f8e6] text-[#00875f]',
  Intermediate: 'bg-[#dbeaff] text-[#134dff]',
  Advanced: 'bg-[#ffdce8] text-[#d9154f]'
};
const CAT_ICONS = { Video: 'play_circle', Article: 'article', Course: 'school', Tool: 'build', Other: 'category' };

export default function InternLearning() {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    resourcesAPI.getAll().then(r => setResources(r.data.data)).finally(() => setLoading(false));
  }, []);

  const filtered = resources.filter(r => {
    const matchCat = activeCategory === 'All' || r.category === activeCategory;
    const matchSearch = r.title.toLowerCase().includes(search.toLowerCase()) || r.description?.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <PageWrapper>
      <div className="flex-1 flex flex-col gap-5 min-h-0">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center shrink-0">
          <div>
            <h1 className="font-headline font-bold text-2xl text-[#08133c] tracking-tight">Learning Workspace</h1>
            <p className="text-[#536389] text-sm mt-0.5">Continuous learning and skill development</p>
          </div>
          <div className="flex items-center gap-3 mt-3 sm:mt-0">
            <button className="flex items-center gap-2 bg-white border border-[#e5ecff] px-4 py-2 rounded-xl text-sm font-semibold text-[#536389] hover:bg-[#f8fbff] transition-all shadow-sm">
              <span className="material-symbols-outlined text-[18px]">bookmark</span> Saved
            </button>
            <button className="flex items-center gap-2 bg-gradient-to-r from-[#6a45f2] to-[#2daee8] text-white px-4 py-2 rounded-xl text-sm font-semibold hover:scale-[1.01] transition-all shadow-[0_14px_28px_rgba(74,90,230,0.24)]">
              <span className="material-symbols-outlined text-[18px]">add</span> Request Resource
            </button>
          </div>
        </div>

        {/* Workspace Layout */}
        <div className="flex-1 flex flex-col xl:flex-row gap-5 min-h-0">
          
          {/* Main Content Area */}
          <div className="flex-1 flex flex-col min-w-0 overflow-y-auto custom-scrollbar pr-1">
            
            {/* Recommended Learning Paths (Horizontal Scroll) */}
            <div className="mb-6 shrink-0">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold text-[#08133c]">Recommended Paths</h2>
                <button className="text-xs font-bold text-[#229fdd] hover:underline">View All</button>
              </div>
              <div className="flex gap-4 overflow-x-auto custom-scrollbar pb-2">
                {/* Demo Cards for Density */}
                {[
                  { title: 'Full-Stack Mastery', progress: 45, icon: 'code', color: 'bg-[#e8f1ff] text-[#235cff] border-[#bad4ff]' },
                  { title: 'System Architecture', progress: 12, icon: 'account_tree', color: 'bg-[#efe8ff] text-[#7654f6] border-[#d8c9ff]' },
                  { title: 'UI/UX Fundamentals', progress: 80, icon: 'design_services', color: 'bg-[#fff0dc] text-[#ff8a1f] border-[#ffd59d]' }
                ].map((path, idx) => (
                  <div key={idx} className={`min-w-[240px] p-4 rounded-2xl border ${path.color} flex flex-col gap-3 shrink-0 cursor-pointer hover:shadow-sm transition-all`}>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center shadow-sm">
                        <span className="material-symbols-outlined text-[18px]">{path.icon}</span>
                      </div>
                      <span className="font-bold text-sm text-slate-900">{path.title}</span>
                    </div>
                    <div>
                      <div className="flex justify-between text-[11px] font-bold mb-1">
                        <span className="text-slate-600">Progress</span>
                        <span className="text-slate-900">{path.progress}%</span>
                      </div>
                      <div className="w-full bg-white/50 rounded-full h-1.5">
                        <div className="bg-current rounded-full h-1.5" style={{ width: `${path.progress}%` }}></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Resource Library Section */}
            <div className="flex-1 flex flex-col bg-white rounded-3xl border border-[#eef3ff] shadow-[0_18px_45px_rgba(66,82,165,0.08)] overflow-hidden flex-shrink-0 min-h-[400px]">
              <div className="p-4 border-b border-[#eef3ff] flex flex-col sm:flex-row gap-3 justify-between items-center bg-[#f8fbff]">
                <div className="flex gap-1 overflow-x-auto w-full sm:w-auto custom-scrollbar pb-1 sm:pb-0">
                  {CATEGORIES.map(c => (
                    <button key={c} onClick={() => setActiveCategory(c)}
                      className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${activeCategory === c ? 'bg-[#28a8df] text-white shadow-sm shadow-[#28a8df]/20' : 'text-[#536389] hover:bg-[#eef7ff] hover:text-[#229fdd]'}`}>
                      {c}
                    </button>
                  ))}
                </div>
                <div className="relative w-full sm:w-64 shrink-0">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#9aa6c4] text-sm">search</span>
                  <input
                    className="w-full bg-white border border-[#e5ecff] rounded-xl pl-9 pr-4 py-2 text-xs outline-none focus:border-[#9bdfff] focus:ring-2 focus:ring-[#2daee8]/10 transition-all"
                    placeholder="Search resources..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                </div>
              </div>

              <div className="p-5 flex-1 overflow-y-auto custom-scrollbar bg-[#f8fbff]/40">
                {loading ? (
                  <div className="h-full flex items-center justify-center"><LoadingSpinner size="sm" text="Loading library..." /></div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filtered.length === 0 ? (
                      <div className="col-span-full flex flex-col items-center justify-center py-12 text-center">
                        <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
                          <span className="material-symbols-outlined text-slate-300 text-3xl">library_books</span>
                        </div>
                        <p className="font-bold text-slate-800">Your Library is Empty</p>
                        <p className="text-xs text-slate-500 mt-1 max-w-xs">No resources found matching your criteria. Try adjusting filters or request new content.</p>
                        <button className="mt-4 text-xs font-bold text-primary bg-primary/10 px-4 py-2 rounded-lg hover:bg-primary/20 transition-all">
                          Browse Global Catalog
                        </button>
                      </div>
                    ) : filtered.map(r => (
                      <div key={r._id} className="bg-white rounded-2xl border border-[#eef3ff] p-4 hover:border-[#bfeeff] hover:shadow-md transition-all group flex flex-col h-full cursor-pointer">
                        <div className="flex items-start justify-between mb-3">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${r.isFeatured ? 'bg-[#fff6dc] text-[#ff9800]' : 'bg-[#f1f5fb] text-[#66809f]'} group-hover:scale-110 transition-transform`}>
                            <span className="material-symbols-outlined text-[20px]">{CAT_ICONS[r.category] || 'category'}</span>
                          </div>
                          <span className={`badge text-[10px] px-2 py-0.5 ${DIFF_COLORS[r.difficulty] || 'badge-pending'}`}>{r.difficulty}</span>
                        </div>
                        <h3 className="font-bold text-sm text-[#08133c] leading-snug mb-2 group-hover:text-[#229fdd] transition-colors line-clamp-2">{r.title}</h3>
                        <p className="text-xs text-[#536389] leading-relaxed line-clamp-3 mb-4 flex-1">{r.description}</p>
                        <div className="flex items-center justify-between pt-3 border-t border-[#eef3ff] mt-auto">
                          <span className="flex items-center gap-1 text-[11px] text-[#8a96b8] font-medium">
                            <span className="material-symbols-outlined text-[14px]">schedule</span> {r.duration || 'Flexible'}
                          </span>
                          {r.url && (
                            <a href={r.url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}
                              className="w-7 h-7 rounded-lg bg-[#f8fbff] flex items-center justify-center text-[#8a96b8] hover:bg-[#28a8df] hover:text-white transition-all">
                              <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Contextual Sidebar */}
          <div className="w-full xl:w-80 shrink-0 flex flex-col gap-5 overflow-y-auto custom-scrollbar">
            
            {/* Progress Widget */}
            <div className="bg-white rounded-3xl border border-[#eef3ff] shadow-[0_18px_45px_rgba(66,82,165,0.08)] p-5">
              <h3 className="text-xs font-bold text-[#08133c] uppercase tracking-wider mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-[#229fdd] text-[18px]">monitoring</span> Activity Goal
              </h3>
              <div className="flex items-center justify-center mb-2">
                <div className="relative w-24 h-24 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    <path className="text-[#e5ecff]" strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                    <path className="text-[#28a8df]" strokeDasharray="75, 100" strokeWidth="3" strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xl font-black text-[#08133c]">7.5</span>
                    <span className="text-[9px] font-bold text-[#8a96b8] uppercase">Hours</span>
                  </div>
                </div>
              </div>
              <p className="text-center text-xs text-[#536389] font-medium">You're on track to meet your 10h weekly learning goal.</p>
            </div>

            {/* Mentor Picks Widget */}
            <div className="bg-gradient-to-br from-[#eef1ff] to-[#f4f0ff] rounded-3xl border border-[#d8c9ff] shadow-sm p-5">
              <h3 className="text-xs font-bold text-[#08133c] uppercase tracking-wider mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-[#655cff] text-[18px]">stars</span> Mentor Picks
              </h3>
              <div className="space-y-3">
                {[
                  { title: 'Clean Code Practices', author: 'Sarah J.', type: 'Article' },
                  { title: 'React Performance', author: 'Mike T.', type: 'Video' }
                ].map((pick, i) => (
                  <div key={i} className="bg-white/85 backdrop-blur-sm p-3 rounded-xl border border-white flex gap-3 items-center cursor-pointer hover:bg-white transition-all">
                    <div className="w-8 h-8 rounded-lg bg-[#eef1ff] text-[#655cff] flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[16px]">{pick.type === 'Video' ? 'play_arrow' : 'description'}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-900 truncate">{pick.title}</p>
                      <p className="text-[10px] text-slate-500">Recommended by {pick.author}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommended Skills Widget */}
            <div className="bg-white rounded-3xl border border-[#eef3ff] shadow-[0_18px_45px_rgba(66,82,165,0.08)] p-5">
              <h3 className="text-xs font-bold text-[#08133c] uppercase tracking-wider mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-emerald-500 text-[18px]">psychology</span> Recommended Skills
              </h3>
              <div className="flex flex-wrap gap-2">
                {['React Query', 'TypeScript', 'Tailwind CSS', 'Node.js', 'Docker', 'GraphQL', 'AWS'].map((skill, i) => (
                  <span key={i} className="px-3 py-1 bg-[#f8fbff] border border-[#eef3ff] rounded-full text-[10px] font-bold text-[#536389] hover:border-[#bfeeff] hover:text-[#229fdd] transition-all cursor-pointer">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Trending Topics Widget */}
            <div className="bg-white rounded-3xl border border-[#eef3ff] shadow-[0_18px_45px_rgba(66,82,165,0.08)] p-5 flex-1 min-h-0">
              <h3 className="text-xs font-bold text-[#08133c] uppercase tracking-wider mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-amber-500 text-[18px]">trending_up</span> Trending Now
              </h3>
              <div className="space-y-4 overflow-y-auto custom-scrollbar pr-1">
                {[
                  { topic: 'AI Integration in Web Apps', views: '1.2k', trend: 'up' },
                  { topic: 'Serverless Architectures', views: '850', trend: 'up' },
                  { topic: 'Micro-frontend patterns', views: '420', trend: 'neutral' },
                  { topic: 'Modern CSS Frameworks', views: '3.1k', trend: 'up' },
                  { topic: 'Unit Testing Best Practices', views: '620', trend: 'down' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between group cursor-pointer">
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-slate-700 group-hover:text-primary transition-colors truncate">{item.topic}</p>
                      <p className="text-[9px] text-slate-400 font-medium uppercase tracking-tighter">{item.views} readers this week</p>
                    </div>
                    <span className={`material-symbols-outlined text-[16px] ${
                      item.trend === 'up' ? 'text-emerald-500' : item.trend === 'down' ? 'text-rose-500' : 'text-slate-300'
                    }`}>
                      {item.trend === 'up' ? 'trending_up' : item.trend === 'down' ? 'trending_down' : 'trending_flat'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
