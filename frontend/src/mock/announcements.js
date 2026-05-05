export const mockAnnouncements = [
  { 
    _id: 'an1', title: 'System Maintenance this Weekend', 
    content: 'Please ensure all your work is pushed to remote repositories by Friday 6 PM. The main deployment servers will be undergoing scheduled maintenance and will be unavailable for 4 hours.', 
    targetRoles: ['intern', 'hr', 'pmo', 'admin'], sentBy: { _id: 'u4', name: 'Admin User' }, 
    createdAt: '2026-05-01T08:00:00Z', pinned: true, views: 45, clicks: 12, status: 'sent'
  },
  { 
    _id: 'an2', title: 'Welcome New Interns! 🎉', 
    content: 'Please join us in welcoming Jessica, Alex, David, and Emily to the team! They will be joining the Design, Marketing, Engineering, and Data Science departments respectively.', 
    targetRoles: ['intern', 'hr', 'pmo', 'admin'], sentBy: { _id: 'u2', name: 'Sarah Jenkins' }, 
    createdAt: '2026-04-10T09:30:00Z', pinned: false, views: 60, clicks: 5, status: 'sent'
  },
  { 
    _id: 'an3', title: 'Q1 Performance Reviews', 
    content: 'All PMs, please ensure that you submit the Q1 performance evaluations for your assigned interns by the end of this week. Interns, please review your goals.', 
    targetRoles: ['intern', 'hr', 'pmo'], sentBy: { _id: 'u2', name: 'Sarah Jenkins' }, 
    createdAt: '2026-04-12T14:00:00Z', pinned: true, views: 30, clicks: 20, status: 'sent'
  },
  { 
    _id: 'an4', title: 'Townhall Meeting Scheduled', 
    content: 'Monthly townhall meeting is scheduled for next Wednesday. We will be discussing the new Cloud Infrastructure Migration project roadmap.', 
    targetRoles: ['intern', 'hr', 'pmo', 'admin'], sentBy: { _id: 'u4', name: 'Admin User' }, 
    createdAt: '2026-05-05T10:00:00Z', pinned: false, views: 0, clicks: 0, status: 'scheduled'
  }
];
