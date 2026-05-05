import { motion } from 'framer-motion';

/**
 * AdminLayout
 * Standardized workspace layout for Admin pages.
 * 
 * @param {ReactNode} main - The primary content of the page
 * @param {ReactNode} sidebar - The right-side context/insights panel
 * @param {string} title - Page title
 * @param {string} subtitle - Page subtitle
 * @param {ReactNode} actions - Header action buttons
 */
export default function AdminLayout({ main, sidebar, title, subtitle, actions }) {
  return (
    <div className="flex flex-col gap-6 h-full min-h-0 overflow-hidden">
      {/* Dense Header Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center shrink-0">
        <div>
          <h1 className="font-headline font-bold text-2xl text-bright-sky-900 tracking-tight">{title}</h1>
          {subtitle && <p className="text-bright-sky-700 text-sm mt-0.5">{subtitle}</p>}
        </div>
        {actions && (
          <div className="flex items-center gap-3 mt-3 sm:mt-0">
            {actions}
          </div>
        )}
      </div>

      {/* Workspace Architecture */}
      <div className="flex-1 flex flex-col xl:flex-row gap-6 min-h-0">
        {/* Main Workspace Area */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex-1 flex flex-col gap-6 overflow-y-auto custom-scrollbar pr-1 min-w-0"
        >
          {main}
        </motion.div>

        {/* Right Sidebar / Context Panel */}
        {sidebar && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="w-full xl:w-80 flex flex-col gap-6 shrink-0 overflow-y-auto custom-scrollbar pr-1"
          >
            {sidebar}
          </motion.div>
        )}
      </div>
    </div>
  );
}
