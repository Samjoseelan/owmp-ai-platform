import { useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import { motion } from 'framer-motion';

export default function PageWrapper({ children }) {
  const [collapsed, setCollapsed] = useState(() => {
    try { return localStorage.getItem('owms_sidebar_collapsed') === 'true'; } catch { return false; }
  });

  const handleSetCollapsed = (val) => {
    setCollapsed(val);
    try { localStorage.setItem('owms_sidebar_collapsed', String(val)); } catch {}
  };

  return (
    <div className="bg-[#eef4ff] text-[#08133c] min-h-screen font-body flex flex-col">
      <Sidebar collapsed={collapsed} setCollapsed={handleSetCollapsed} />
      <Header sidebarCollapsed={collapsed} />
      <main className={`${collapsed ? 'lg:pl-20' : 'lg:pl-72'} pt-16 h-screen overflow-hidden transition-all duration-300 flex flex-col`}>
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="flex-1 flex flex-col p-4 lg:p-6 min-h-0 overflow-hidden bg-[radial-gradient(circle_at_top_left,#f8fbff_0,#eef4ff_36%,#edf2ff_100%)]"
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
