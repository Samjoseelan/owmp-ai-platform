import { mockProjects } from './projects';

export const mockMilestones = [
  {
    _id: 'm1',
    title: 'Phase 1 MVP Release',
    project: mockProjects[0],
    dueDate: new Date(new Date().setDate(new Date().getDate() - 2)).toISOString(), // Overdue
    status: 'delayed',
    progress: 85,
    critical: true,
    description: 'Initial deployment to staging for UAT.'
  },
  {
    _id: 'm2',
    title: 'Security Audit Completion',
    project: mockProjects[0],
    dueDate: new Date(new Date().setDate(new Date().getDate() + 5)).toISOString(),
    status: 'pending',
    progress: 40,
    critical: true,
    description: 'Third-party penetration testing sign-off.'
  },
  {
    _id: 'm3',
    title: 'User Migration Script',
    project: mockProjects[1],
    dueDate: new Date(new Date().setDate(new Date().getDate() + 10)).toISOString(),
    status: 'pending',
    progress: 10,
    critical: false,
    description: 'Migrate legacy user data to the new schema.'
  },
  {
    _id: 'm4',
    title: 'Design System Sign-off',
    project: mockProjects[2],
    dueDate: new Date(new Date().setDate(new Date().getDate() - 5)).toISOString(),
    status: 'completed',
    progress: 100,
    critical: false,
    description: 'Finalize core components in Figma.'
  },
  {
    _id: 'm5',
    title: 'Backend API Freeze',
    project: mockProjects[1],
    dueDate: new Date().toISOString(), // Today
    status: 'pending',
    progress: 90,
    critical: true,
    description: 'Lock API contracts for mobile team consumption.'
  }
];
