export const mockMessages = [
  { _id: 'msg1', sender: { name: 'Sarah Jenkins', role: 'Project Manager' }, content: 'Hi! Just reviewed your latest PR for the OAuth flow. Looks solid, just a few nitpicks on the error handling.', createdAt: '2026-05-02T09:15:00Z', read: true },
  { _id: 'msg2', sender: { name: 'Michael Chen', role: 'Technical Lead' }, content: 'Can we sync at 2 PM today regarding the database migration strategy?', createdAt: '2026-05-02T10:30:00Z', read: false },
  { _id: 'msg3', sender: { name: 'HR Dept', role: 'Admin' }, content: 'Your stipend for April has been processed and should reflect in your account within 24 hours.', createdAt: '2026-05-01T16:00:00Z', read: true },
  { _id: 'msg4', sender: { name: 'Sarah Jenkins', role: 'Project Manager' }, content: 'Shared a file: Project_Timeline_V2.pdf', createdAt: '2026-04-30T11:20:00Z', read: true, attachment: { name: 'Project_Timeline_V2.pdf', type: 'pdf' } },
];

export const getMockMessagesForUser = (userId, myId) => {
    if (!userId || userId === 'all') return mockMessages;
    
    // Create deterministic but varied conversations based on the user ID string
    const seed = userId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const convType = seed % 5;
    
    const now = new Date();
    const minAgos = (mins) => new Date(now.getTime() - mins * 60000).toISOString();

    const generateMsg = (id, isMe, text, minsAgo) => ({
        _id: `m_${userId}_${id}`,
        sender: isMe ? { _id: myId } : { _id: userId },
        content: text,
        createdAt: minAgos(minsAgo),
        read: true
    });

    switch (convType) {
        case 0: return [
            generateMsg(1, false, "Hey, are we still on for the 3 PM meeting?", 120),
            generateMsg(2, true, "Yes, I'll send you the zoom link shortly.", 115)
        ];
        case 1: return [
            generateMsg(1, false, "Could you take a look at the new design drafts?", 240),
            generateMsg(2, true, "They look great! Let's proceed with Option B.", 60),
            generateMsg(3, false, "Perfect, I'll update the Jira ticket.", 5)
        ];
        case 2: return [
            generateMsg(1, false, "The deployment failed in staging. Can you check?", 1440),
            generateMsg(2, true, "Looking into it now. Give me 10 minutes.", 1435),
            generateMsg(3, true, "Fixed! It was a missing environment variable.", 1400),
            generateMsg(4, false, "Awesome, thanks for the quick fix!", 1395)
        ];
        case 3: return [
            generateMsg(1, true, "I've uploaded the Q2 performance report.", 2880),
            generateMsg(2, false, "Received. I'll review it by EOD.", 2800)
        ];
        case 4: default: return [
            generateMsg(1, false, "Welcome to the team! Let me know if you need any help setting up.", 4320)
        ];
    }
};
