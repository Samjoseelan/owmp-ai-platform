export const mockPerformance = [
  { 
    _id: 'pe1', user: { _id: 'u1', name: 'John Doe' }, evaluator: { _id: 'u3', name: 'Michael Chen' }, 
    period: 'Q1 2026', overallScore: 8.5, technicalScore: 9, communicationScore: 8, punctualityScore: 8.5, 
    feedback: 'John has shown excellent progress on the Cloud Migration project. His technical skills are strong, though communication can improve.', 
    goals: [{ title: 'Lead a technical presentation', status: 'pending' }, { title: 'Improve documentation habits', status: 'in_progress' }],
    date: '2026-04-15'
  },
  { 
    _id: 'pe2', user: { _id: 'u5', name: 'Jessica Wong' }, evaluator: { _id: 'u3', name: 'Michael Chen' }, 
    period: 'Q1 2026', overallScore: 9.2, technicalScore: 9, communicationScore: 9.5, punctualityScore: 9, 
    feedback: 'Jessica has a great eye for design and collaborates well with developers. Fantastic addition to the Mobile App team.', 
    goals: [{ title: 'Create a comprehensive design system', status: 'in_progress' }],
    date: '2026-04-16'
  },
  { 
    _id: 'pe3', user: { _id: 'u6', name: 'Alex Rivera' }, evaluator: { _id: 'u2', name: 'Sarah Jenkins' }, 
    period: 'Q1 2026', overallScore: 7.8, technicalScore: 7.5, communicationScore: 8.5, punctualityScore: 7.5, 
    feedback: 'Alex is enthusiastic but needs to focus more on completing assigned tasks on time. Market research was good but delayed.', 
    goals: [{ title: 'Complete all weekly tasks on time', status: 'pending' }],
    date: '2026-04-18'
  },
  { 
    _id: 'pe4', user: { _id: 'u7', name: 'David Kim' }, evaluator: { _id: 'u3', name: 'Michael Chen' }, 
    period: 'Q1 2026', overallScore: 8.8, technicalScore: 9.5, communicationScore: 8, punctualityScore: 9, 
    feedback: 'David is a very strong coder and handles complex tasks well. Very reliable team member.', 
    goals: [{ title: 'Mentor a new intern', status: 'pending' }],
    date: '2026-04-20'
  }
];
