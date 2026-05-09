import { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const NAV_CONFIG = {
  intern: [
    { to: '/intern/dashboard', icon: 'dashboard', label: 'Dashboard' },
    { to: '/intern/projects', icon: 'account_tree', label: 'Projects' },
    { to: '/intern/status', icon: 'update', label: 'Status Updates' },
    { to: '/intern/learning', icon: 'school', label: 'Learning Resources' },
    { to: '/intern/messages', icon: 'forum', label: 'Messages' },
    { to: '/intern/performance', icon: 'grade', label: 'Performance' },
    { to: '/intern/payments', icon: 'payments', label: 'Payments' },
    { to: '/intern/documents', icon: 'folder_open', label: 'Documents' },
  ],
  hr: [
    { to: '/hr/dashboard', icon: 'dashboard', label: 'Dashboard' },
    { to: '/hr/onboarding', icon: 'person_add', label: 'Onboarding' },
    { to: '/hr/attendance', icon: 'event_available', label: 'Attendance' },
    { to: '/hr/documents', icon: 'folder_open', label: 'Documents' },
    { to: '/hr/performance', icon: 'grade', label: 'Performance' },
    { to: '/hr/communication', icon: 'campaign', label: 'Announcements' },
  ],
  pmo: [
    { to: '/pmo/dashboard', icon: 'dashboard', label: 'Dashboard' },
    { to: '/pmo/projects', icon: 'work', label: 'Projects' },
    { to: '/pmo/tasks', icon: 'task_alt', label: 'Task Assignment' },
    { to: '/pmo/monitoring', icon: 'monitoring', label: 'Monitoring' },
    { to: '/pmo/timeline', icon: 'timeline', label: 'Timeline' },
    { to: '/pmo/approvals', icon: 'approval', label: 'Approvals' },
  ],
  admin: [
    { to: '/admin/dashboard', icon: 'dashboard', label: 'Dashboard' },
    { to: '/admin/users', icon: 'manage_accounts', label: 'User Management' },
    { to: '/admin/reports', icon: 'analytics', label: 'Reports' },
    { to: '/admin/payments', icon: 'payments', label: 'Payments' },
    { to: '/admin/config', icon: 'settings', label: 'System Config' },
  ],
};

export default function Sidebar({ collapsed, setCollapsed }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const role = user?.role?.toLowerCase?.() || "";
  const links = NAV_CONFIG[role] || [];
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleToggle = () => setMobileOpen(prev => !prev);
    window.addEventListener('toggle-mobile-sidebar', handleToggle);
    return () => window.removeEventListener('toggle-mobile-sidebar', handleToggle);
  }, []);

  const handleLogout = () => {
    logout();
    toast.success('Signed out successfully');
    navigate('/login');
  };

  const SidebarContent = ({ isMobile = false }) => (
    <>
      {/* Logo */}
      <div className={`px-6 pt-8 pb-7 flex items-center gap-3 border-b border-white/10 transition-all ${collapsed && !isMobile ? 'justify-center' : 'flex-col text-center justify-center'}`}>
        <div className={`rounded-full overflow-hidden transition-all ${collapsed && !isMobile ? 'w-16 h-16' : 'w-40 h-40'}`}>
          <img
            src="/assets/logo_white_transparent.png"
            alt="Movi Cloud Labs"
            className="h-full w-full object-contain"
          />
        </div>
        {(!collapsed || isMobile) && <span className="font-headline font-black text-xl text-white tracking-tight whitespace-nowrap">Movi Cloud Labs</span>}
      </div>

      {!isMobile && (
        <button 
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-4 top-10 w-8 h-8 bg-white border border-white/70 rounded-full flex items-center justify-center text-[#5b54b8] hover:text-[#4338ca] shadow-[0_8px_24px_rgba(27,20,100,0.22)] z-50 transition-colors"
        >
          <span className="material-symbols-outlined text-[15px]">{collapsed ? 'chevron_right' : 'chevron_left'}</span>
        </button>
      )}

      {/* Nav links */}
      <nav className={`flex-1 ${collapsed && !isMobile ? 'px-2' : 'px-4'} py-5 space-y-2 overflow-y-auto custom-scrollbar`}>
        {links.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            title={collapsed && !isMobile ? label : ''}
            onClick={() => isMobile && setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-sm transition-all duration-200 ${
                isActive
                  ? 'bg-white text-[#4f46b4] shadow-[0_14px_28px_rgba(33,24,105,0.18)]'
                  : 'text-[#e7e4ff] hover:bg-white/10 hover:text-white'
              } ${collapsed && !isMobile ? 'justify-center px-0' : ''}`
            }
          >
            <span className="material-symbols-outlined text-xl flex-shrink-0">{icon}</span>
            {(!collapsed || isMobile) && <span className="font-semibold text-sm whitespace-nowrap">{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Bottom */}
      <div className={`px-4 py-4 border-t border-white/10 ${collapsed && !isMobile ? 'px-2' : ''}`}>
        <button
          onClick={handleLogout}
          title={collapsed && !isMobile ? "Sign Out" : ""}
          className={`flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-sm w-full text-white hover:bg-white/10 ${collapsed && !isMobile ? 'justify-center px-0' : ''}`}
        >
          <span className="material-symbols-outlined text-xl flex-shrink-0">logout</span>
          {(!collapsed || isMobile) && <span className="font-bold text-sm whitespace-nowrap">Sign Out</span>}
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 bg-gradient-to-r from-[#6a45f2] to-[#2daee8] border-r border-[#6c64c8] shadow-[18px_0_45px_rgba(37,31,120,0.18)] transition-all duration-300 flex flex-col ${collapsed ? 'w-20' : 'w-72'} hidden lg:flex`}>
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div className="fixed inset-0 bg-bright-sky-900/40 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setMobileOpen(false)} />
          <aside className="fixed inset-y-0 left-0 w-72 bg-gradient-to-r from-[#6a45f2] to-[#2daee8] flex flex-col animate-in slide-in-from-left duration-300 shadow-2xl">
            <SidebarContent isMobile />
          </aside>
        </div>
      )}
    </>
  );
}
