import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { announcementsAPI } from '../api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function Header({ sidebarCollapsed }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [announcements, setAnnouncements] = useState([]);
  const [readIds, setReadIds] = useState(() => {
    try { return JSON.parse(localStorage.getItem('owms_read_notifs') || '[]'); } catch { return []; }
  });
  const popupRef = useRef();
  const notifRef = useRef();

  const initials = user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'U';
  const unreadCount = announcements.filter(a => !readIds.includes(a._id)).length;

  // Fetch announcements on mount and every 60s
  useEffect(() => {
    const fetchAnnouncements = () => {
      announcementsAPI.getAll()
        .then(r => setAnnouncements(r.data?.data || []))
        .catch(() => {});
    };
    fetchAnnouncements();
    const interval = setInterval(fetchAnnouncements, 60000);
    return () => clearInterval(interval);
  }, []);

  // Persist read state
  useEffect(() => {
    localStorage.setItem('owms_read_notifs', JSON.stringify(readIds));
  }, [readIds]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (popupRef.current && !popupRef.current.contains(e.target)) setProfileOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    };
    window.addEventListener('mousedown', handleClick);
    return () => window.removeEventListener('mousedown', handleClick);
  }, []);

  const handleLogout = () => {
    logout();
    toast.success('Signed out successfully');
    navigate('/login');
  };

  const markAllRead = () => {
    setReadIds(announcements.map(a => a._id));
  };

  const handleNotifToggle = (e) => {
    e.stopPropagation();
    setNotifOpen(p => !p);
    setProfileOpen(false);
  };

  const handleProfileToggle = (e) => {
    e.stopPropagation();
    setProfileOpen(p => !p);
    setNotifOpen(false);
  };

  return (
    <header className={`fixed top-5 right-6 z-40 flex items-center pointer-events-none transition-all duration-300`}>
      {/* Floating Controls Group - Right Side */}
      <div className="flex items-center gap-3 pointer-events-auto">
        {/* Search */}
        <div className="relative group">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none z-10">
            <span className="material-symbols-outlined text-slate-500 group-focus-within:text-primary transition-colors text-[20px] font-light">search</span>
          </div>
          <input 
            type="text" 
            placeholder="Search dashboard..."
            className="bg-white/80 backdrop-blur-xl border border-[#dfe7ff] rounded-2xl pl-11 pr-5 py-3 text-[13px] font-bold text-[#22376e] placeholder:text-[#8492bd] w-[220px] focus:w-[280px] focus:outline-none focus:ring-4 focus:ring-[#6a55f6]/10 focus:border-[#8068ff]/50 transition-all shadow-[0_10px_28px_rgba(58,75,150,0.10)]"
          />
        </div>

        {/* Notifications bell */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={handleNotifToggle}
            className="relative w-11 h-11 bg-white shadow-[0_10px_28px_rgba(58,75,150,0.10)] border border-[#dfe7ff] flex items-center justify-center rounded-full text-[#22376e] hover:text-[#3158d8] hover:border-[#8068ff]/40 transition-all group"
            title="Notifications"
          >
            <span className="material-symbols-outlined text-[20px] group-hover:scale-110 transition-transform">notifications</span>
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white" />
            )}
          </button>

          {/* Notifications dropdown */}
          {notifOpen && (
            <div className="absolute right-0 top-12 w-80 bg-white rounded-3xl shadow-2xl shadow-slate-200/60 border border-slate-100 z-50 overflow-hidden transform opacity-100 scale-100 transition-all origin-top-right">
              <div className="flex items-center justify-between px-6 py-5 border-b border-slate-50 bg-white">
                <p className="font-bold text-sm text-slate-900 flex items-center gap-2">
                  Notifications
                  {unreadCount > 0 && (
                    <span className="bg-primary/10 text-primary text-[10px] font-black px-2 py-0.5 rounded-full">{unreadCount}</span>
                  )}
                </p>
                {unreadCount > 0 && (
                  <button onClick={markAllRead} className="text-[11px] font-bold text-primary hover:text-primary/80 transition-colors">
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                {announcements.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center px-4">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                      <span className="material-symbols-outlined text-slate-300 text-3xl">notifications_off</span>
                    </div>
                    <p className="text-sm font-semibold text-slate-900">No notifications</p>
                    <p className="text-[12px] text-slate-500 mt-1">We'll let you know when something comes up.</p>
                  </div>
                ) : (
                  announcements.slice(0, 10).map(ann => {
                    const isUnread = !readIds.includes(ann._id);
                    return (
                      <button
                        key={ann._id}
                        className={`w-full text-left px-6 py-5 hover:bg-slate-50 transition-all border-b border-slate-50 last:border-0 ${isUnread ? 'bg-indigo-50/30 relative' : ''}`}
                        onClick={() => setReadIds(prev => prev.includes(ann._id) ? prev : [...prev, ann._id])}
                      >
                        {isUnread && <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-primary rounded-r-full" />}
                        <div className="flex items-start gap-4">
                          <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${isUnread ? 'bg-primary/10 text-primary' : 'bg-slate-100 text-slate-700'}`}>
                            <span className="material-symbols-outlined text-base">campaign</span>
                          </div>
                          <div className="flex-1">
                            <p className={`text-[13px] ${isUnread ? 'font-bold text-slate-900' : 'font-semibold text-slate-800'} line-clamp-1`}>{ann.title}</p>
                            <p className="text-[12px] text-slate-600 mt-1.5 line-clamp-2 leading-relaxed">{ann.content}</p>
                            <div className="flex items-center justify-between mt-3">
                              <p className="text-[11px] text-slate-400 font-medium flex items-center gap-1.5">
                                <span className="material-symbols-outlined text-[12px]">schedule</span>
                                {format(new Date(ann.createdAt), 'MMM d, h:mm a')}
                              </p>
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="relative" ref={popupRef}>
          <button
            className="flex items-center gap-2 bg-white shadow-[0_10px_28px_rgba(58,75,150,0.10)] border border-[#dfe7ff] p-1 rounded-2xl hover:border-[#8068ff]/40 transition-all group"
            onClick={handleProfileToggle}
          >
            <div className="w-8 h-8 rounded-xl bg-[#e9efff] flex items-center justify-center text-[#3158d8] font-black border border-white shadow-sm text-[10px] overflow-hidden transition-transform group-hover:scale-105">
              {user?.profileImage || user?.avatar ? (
                <img src={user.profileImage || user.avatar} alt="" className="w-full h-full object-cover" />
              ) : (
                initials
              )}
            </div>
            <span className="material-symbols-outlined text-slate-400 text-lg mr-1 group-hover:text-slate-600 transition-colors">expand_more</span>
          </button>

          {/* Profile popup */}
          {profileOpen && (
            <div className="absolute right-0 top-14 w-60 bg-white rounded-3xl shadow-xl border border-slate-100 z-50 overflow-hidden py-2 animate-in fade-in zoom-in-95 duration-200 origin-top-right">
              <div className="flex items-center gap-4 px-5 py-4 mb-1 border-b border-slate-50">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-black text-lg overflow-hidden border-2 border-white shadow-sm">
                  {user?.profileImage || user?.avatar ? (
                    <img src={user.profileImage || user.avatar} alt="" className="w-full h-full object-cover" />
                  ) : (
                    initials
                  )}
                </div>
                <div className="flex-1 overflow-hidden">
                  <p className="font-bold text-slate-900 text-sm truncate">{user?.name}</p>
                  <p className="text-[10px] font-black text-primary/60 uppercase tracking-widest">{user?.role}</p>
                </div>
              </div>
              
              <div className="px-2 space-y-1">
                <button
                  onClick={() => { navigate('/profile'); setProfileOpen(false); }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-left text-slate-800 hover:bg-slate-50 rounded-2xl text-[13px] font-bold transition-all"
                >
                  <span className="material-symbols-outlined text-[20px] text-slate-500">person</span>
                  My Profile
                </button>

                <div className="h-px bg-slate-100 mx-2 my-1" />

                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-left text-slate-600 hover:bg-slate-50 rounded-2xl text-[13px] font-bold transition-all"
                >
                  <span className="material-symbols-outlined text-[20px] text-slate-400">logout</span>
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
