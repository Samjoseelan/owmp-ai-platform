export const mockSystemAlerts = [
  { id: 1, type: 'critical', message: 'Failed login attempts (x12) from IP 192.168.1.45', time: '10 mins ago' },
  { id: 2, type: 'warning', message: 'Overdue payments (5) require approval in Finance', time: '2 hours ago' },
  { id: 3, type: 'info', message: 'System backup completed successfully', time: '04:00 AM' },
  { id: 4, type: 'warning', message: 'Low disk space on API cluster node-02', time: 'Yesterday' }
];

export const mockSystemActivity = [
  { id: 1, user: 'Admin_Root', action: 'Modified Project #882', time: '12:42 PM', category: 'Project' },
  { id: 2, user: 'HR_Lead', action: 'Onboarded 4 Interns', time: '11:15 AM', category: 'User' },
  { id: 3, user: 'PMO_Lead', action: 'Authorized Stipend Cycle', time: '09:00 AM', category: 'Finance' },
  { id: 4, user: 'System', action: 'Security patch applied v1.4.2', time: '02:00 AM', category: 'Security' },
  { id: 5, user: 'Auth_Svc', action: 'Detected 2 Failed Logins', time: 'Yesterday', category: 'Security' }
];

export const mockSystemHealth = [
  { label: 'API Cluster', status: 'Optimal', value: '99.9% Uptime', color: 'emerald' },
  { label: 'Database', status: 'Healthy', value: '45ms Latency', color: 'blue' },
  { label: 'Object Store', status: 'Stable', value: '1.2TB Usage', color: 'indigo' },
  { label: 'Auth Gateway', status: 'Active', value: '12ms Response', color: 'emerald' }
];

export const mockRevenueStats = {
  totalPaid: 450000,
  pending: 125000,
  overdue: 15000,
  growth: '+12.5%'
};
