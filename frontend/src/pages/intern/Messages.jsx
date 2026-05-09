import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { messagesAPI, usersAPI } from '../../api';
import { useAuth } from '../../contexts/AuthContext';
import PageWrapper from '../../components/PageWrapper';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function InternMessages() {
  const { user } = useAuth();
  const { userId } = useParams();
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [content, setContent] = useState('');
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);
  const pollingRef = useRef(null);

  const scrollToBottom = (behavior = 'smooth') => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadContacts = async (query = '') => {
    try {
      setLoadingUsers(true);
      // Fetch all users to allow collaborating with any teammate or mentor
      const res = await usersAPI.getAll({ search: query });
      const contactList = (res.data?.data || []).filter(u => u._id !== user?._id);
      setUsers(contactList);

      // Handle auto-selection from URL parameter
      if (userId && !selectedUser) {
        const targetUser = contactList.find(u => u._id === userId);
        if (targetUser) {
          setSelectedUser(targetUser);
        }
      }
    } catch (err) {
      toast.error('Failed to load contacts');
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadContacts(searchQuery);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Also handle userId change if the user is already on the page
  useEffect(() => {
    if (userId && users.length > 0) {
      const targetUser = users.find(u => u._id === userId);
      if (targetUser) setSelectedUser(targetUser);
    }
  }, [userId, users]);

  const fetchMessages = async (silent = false) => {
    if (!selectedUser) return;
    if (!silent) setLoadingMessages(true);
    
    try {
      const res = await messagesAPI.getAll(selectedUser._id);
      const msgs = res.data?.data || [];
      
      setMessages(prev => {
        if (JSON.stringify(prev) !== JSON.stringify(msgs)) return msgs;
        return prev;
      });

      msgs.forEach(msg => {
        const receiverId = msg.receiver?._id || msg.receiver;
        if (!msg.read && receiverId?.toString() === user?._id?.toString()) {
          messagesAPI.markRead(msg._id).catch(() => {});
        }
      });
    } catch (err) {
      if (!silent) toast.error('Failed to load messages');
    } finally {
      if (!silent) setLoadingMessages(false);
    }
  };

  useEffect(() => {
    if (!selectedUser) {
      setMessages([]);
      return;
    }

    setLoadingMessages(true);
    fetchMessages(false);

    pollingRef.current = setInterval(() => {
      fetchMessages(true);
    }, 4000);

    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, [selectedUser?._id]);

  const sendMessage = async () => {
    if (!content.trim() || !selectedUser || sending) return;
    
    const messageContent = content.trim();
    setContent('');
    
    const tempId = `temp-${Date.now()}`;
    const tempMsg = {
      _id: tempId,
      sender: { _id: user._id, name: user.name, avatar: user.avatar },
      receiver: selectedUser._id,
      content: messageContent,
      createdAt: new Date().toISOString(),
      sending: true
    };
    
    setMessages(prev => [...prev, tempMsg]);
    
    try {
      const res = await messagesAPI.send({ receiver: selectedUser._id, content: messageContent });
      setMessages(prev => prev.map(m => m._id === tempId ? res.data.data : m));
    } catch (err) {
      toast.error('Failed to send message');
      setMessages(prev => prev.filter(m => m._id !== tempId));
      setContent(messageContent);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <PageWrapper>
      <div className="flex-1 flex flex-col gap-5 min-h-0">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center shrink-0">
          <div>
            <h1 className="font-headline font-bold text-2xl text-[#08133c] tracking-tight">Collaboration Hub</h1>
            <p className="text-[#536389] text-sm mt-0.5">Real-time messaging, files, and updates</p>
          </div>
          <div className="flex items-center gap-3 mt-3 sm:mt-0">
            <button className="flex items-center gap-2 bg-gradient-to-r from-[#6a45f2] to-[#2daee8] text-white px-4 py-2 rounded-xl text-sm font-semibold hover:scale-[1.01] transition-all shadow-[0_14px_28px_rgba(74,90,230,0.24)]">
              <span className="material-symbols-outlined text-[18px]">add_comment</span> New Chat
            </button>
          </div>
        </div>

        {/* 3-Pane Workspace Layout */}
        <div className="flex-1 flex gap-5 min-h-0">
          
          {/* Left Pane: Contacts & Activity */}
          <div className="w-80 flex flex-col bg-white rounded-3xl border border-[#eef3ff] shadow-[0_18px_45px_rgba(66,82,165,0.08)] overflow-hidden shrink-0">
            {/* Active Users Horizontal Scroll */}
            <div className="p-4 border-b border-[#eef3ff] shrink-0">
              <h3 className="text-[10px] font-bold text-[#9aa6c4] uppercase tracking-wider mb-3">Online Now</h3>
              <div className="flex gap-3 overflow-x-auto custom-scrollbar pb-1">
                {users.slice(0, 5).map(u => (
                  <div key={u._id} onClick={() => setSelectedUser(u)} className="relative cursor-pointer hover:scale-110 transition-transform shrink-0" title={u.name}>
                    <div className="w-10 h-10 rounded-full bg-[#eef9ff] flex items-center justify-center font-bold text-[#229fdd] border-2 border-white shadow-sm overflow-hidden">
                      {u.avatar ? <img src={u.avatar} alt={u.name} className="w-full h-full object-cover" /> : u.name[0]}
                    </div>
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"></div>
                  </div>
                ))}
              </div>
            </div>

            {/* Search */}
            <div className="p-3 border-b border-[#eef3ff] shrink-0 bg-[#f8fbff]">
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#9aa6c4] text-sm">search</span>
                <input 
                  type="text" 
                  placeholder="Search messages or people..." 
                  className="w-full pl-9 pr-4 py-2 bg-white border border-[#e5ecff] rounded-xl text-xs focus:border-[#9bdfff] focus:ring-2 focus:ring-[#2daee8]/10 transition-all outline-none"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            {/* Contact List */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-2 bg-[#f8fbff]/60">
              <h3 className="text-[10px] font-bold text-[#9aa6c4] uppercase tracking-wider mb-2 px-2 pt-2">Direct Messages</h3>
              {loadingUsers && users.length === 0 ? (
                <div className="py-10 text-center"><LoadingSpinner size="sm" /></div>
              ) : users.length === 0 ? (
                <div className="py-10 text-center px-4">
                  <p className="text-xs text-slate-400 font-medium">No contacts found</p>
                </div>
              ) : (
                users.map(u => (
                  <button
                    key={u._id}
                    onClick={() => setSelectedUser(u)}
                    className={`w-full flex items-center gap-3 p-2.5 rounded-2xl transition-all duration-200 group mb-1 ${
                      selectedUser?._id === u._id 
                        ? 'bg-white shadow-sm border border-[#bfeeff]' 
                        : 'hover:bg-white hover:shadow-sm border border-transparent'
                    }`}
                  >
                    <div className="relative shrink-0">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#f1f5fb] to-[#e7edf7] flex items-center justify-center text-[#6b78a8] font-bold text-sm overflow-hidden">
                        {u.avatar ? <img src={u.avatar} alt={u.name} className="w-full h-full object-cover" /> : u.name[0]}
                      </div>
                    </div>
                    <div className="flex-1 text-left min-w-0">
                      <div className="flex justify-between items-center mb-0.5">
                        <p className={`font-bold text-[13px] truncate ${selectedUser?._id === u._id ? 'text-[#229fdd]' : 'text-[#08133c]'}`}>
                          {u.name}
                        </p>
                      </div>
                      <p className="text-[11px] text-[#8a96b8] font-medium truncate uppercase tracking-tight">{u.role} • {u.department || 'Team'}</p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Middle Pane: Chat Area */}
          <div className="flex-1 flex flex-col bg-white rounded-3xl border border-[#eef3ff] shadow-[0_18px_45px_rgba(66,82,165,0.08)] overflow-hidden relative min-w-0">
            {selectedUser ? (
              <>
                {/* Chat Header */}
                <div className="px-5 py-3.5 border-b border-[#eef3ff] flex items-center justify-between bg-white z-10 shrink-0">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#eef9ff] flex items-center justify-center text-[#229fdd] font-bold text-sm overflow-hidden">
                      {selectedUser.avatar ? <img src={selectedUser.avatar} alt="" className="w-full h-full object-cover" /> : selectedUser.name[0]}
                    </div>
                    <div>
                      <p className="font-bold text-sm text-slate-900 leading-tight">{selectedUser.name}</p>
                      <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-wider flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Online
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    {/* Call/Video buttons removed per request */}
                  </div>
                </div>

                {/* Messages Panel */}
                <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#f8fbff]/60 custom-scrollbar">
                  {loadingMessages && messages.length === 0 ? (
                    <div className="h-full flex items-center justify-center">
                      <LoadingSpinner size="sm" text="Syncing..." />
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center px-10">
                      <div className="w-12 h-12 bg-white rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center mb-3">
                        <span className="material-symbols-outlined text-slate-300 text-2xl">waving_hand</span>
                      </div>
                      <h3 className="text-sm font-bold text-slate-800">Say Hello</h3>
                      <p className="text-xs text-slate-400 mt-1 max-w-[200px]">Start the conversation with {selectedUser.name}.</p>
                    </div>
                  ) : (
                    <>
                      {messages.map((msg, idx) => {
                        const senderId = msg.sender?._id || msg.sender;
                        const isMe = senderId?.toString() === user?._id?.toString();
                        const nextMsg = messages[idx + 1];
                        const nextIsMe = (nextMsg?.sender?._id || nextMsg?.sender)?.toString() === user?._id?.toString();
                        const isLastInGroup = !nextMsg || nextIsMe !== isMe;

                        return (
                          <div key={msg._id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
                            <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} max-w-[80%]`}>
                              <div className={`px-4 py-2.5 rounded-2xl text-[13px] leading-relaxed shadow-sm transition-all ${
                                isMe 
                                  ? `bg-gradient-to-r from-[#6a45f2] to-[#2daee8] text-white ${isLastInGroup ? 'rounded-br-sm' : ''}` 
                                  : `bg-white text-slate-700 border border-slate-100 ${isLastInGroup ? 'rounded-bl-sm' : ''}`
                              } ${msg.sending ? 'opacity-70 italic' : ''}`}>
                                <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                              </div>
                              <div className={`flex items-center gap-1 mt-1 px-1 ${isMe ? 'flex-row-reverse' : ''}`}>
                                <span className="text-[9px] text-slate-400 font-medium">
                                  {msg.createdAt ? format(new Date(msg.createdAt), 'HH:mm') : '--:--'}
                                </span>
                                {isMe && !msg.sending && (
                                  <span className={`material-symbols-outlined text-[12px] ${msg.read ? 'text-blue-500 font-bold' : 'text-slate-300'}`}>
                                    {msg.read ? 'done_all' : 'check'}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                      <div ref={messagesEndRef} className="h-2" />
                    </>
                  )}
                </div>

                {/* Input Area */}
                <div className="p-3 bg-white border-t border-[#eef3ff] shrink-0">
                  <div className="flex items-end gap-2 bg-[#f8fbff] rounded-2xl p-1.5 focus-within:bg-white focus-within:ring-2 focus-within:ring-[#2daee8]/10 focus-within:shadow-sm transition-all border border-transparent focus-within:border-[#9bdfff]">
                    <button className="w-8 h-8 flex items-center justify-center text-[#8a96b8] hover:text-[#229fdd] transition-colors shrink-0">
                      <span className="material-symbols-outlined text-[20px]">attach_file</span>
                    </button>
                    <textarea 
                      rows={1}
                      placeholder="Reply..."
                      className="flex-1 bg-transparent border-none outline-none py-1.5 px-2 text-[13px] resize-none custom-scrollbar min-h-[32px] max-h-[100px]"
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      onKeyDown={handleKeyDown}
                    />
                    <button 
                      onClick={sendMessage}
                      disabled={!content.trim() || sending}
                      className="w-8 h-8 rounded-xl bg-gradient-to-r from-[#6a45f2] to-[#2daee8] text-white flex items-center justify-center hover:scale-105 active:scale-95 disabled:opacity-50 disabled:scale-100 transition-all shrink-0"
                    >
                      <span className="material-symbols-outlined text-[16px]">send</span>
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-12 bg-slate-50/10">
                <div className="w-16 h-16 bg-white rounded-3xl shadow-sm border border-slate-100 flex items-center justify-center mb-5">
                  <span className="material-symbols-outlined text-slate-300 text-3xl">mark_chat_unread</span>
                </div>
                <h2 className="text-base font-bold text-slate-800">No Chat Selected</h2>
                <p className="text-xs text-slate-400 max-w-[220px] mt-2">
                  Choose a colleague from the directory to view history and collaborate.
                </p>
              </div>
            )}
          </div>

          {/* Right Contextual Sidebar */}
          <div className="w-72 flex flex-col gap-5 overflow-y-auto custom-scrollbar shrink-0">
            {/* Pinned Messages */}
            <div className="bg-white rounded-3xl border border-[#eef3ff] shadow-[0_18px_45px_rgba(66,82,165,0.08)] p-4">
              <h3 className="text-[10px] font-bold text-[#08133c] uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-amber-500 text-[14px]">push_pin</span> Pinned
              </h3>
              {selectedUser ? (
                <div className="space-y-2">
                  <div className="p-3 bg-[#fff6dc] rounded-xl border border-[#ffd59d]/60">
                    <p className="text-[11px] text-[#42527d] font-medium leading-snug">"Project deadline moved to Friday. Make sure to update your tasks."</p>
                    <p className="text-[9px] text-[#8a96b8] mt-2">Yesterday, 14:30</p>
                  </div>
                </div>
              ) : (
                <p className="text-[11px] text-slate-400 text-center py-4">Select a chat to see pinned items.</p>
              )}
            </div>

            {/* Shared Files */}
            <div className="bg-white rounded-3xl border border-[#eef3ff] shadow-[0_18px_45px_rgba(66,82,165,0.08)] p-4 flex-1">
              <h3 className="text-[10px] font-bold text-[#08133c] uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[#229fdd] text-[14px]">folder</span> Shared Files
              </h3>
              {selectedUser ? (
                <div className="space-y-3">
                  {[
                    { name: 'Onboarding_Doc.pdf', size: '2.4 MB', icon: 'picture_as_pdf' },
                    { name: 'Architecture_V2.png', size: '1.1 MB', icon: 'image' },
                  ].map((file, i) => (
                    <div key={i} className="flex items-center gap-3 p-2 hover:bg-[#f8fbff] rounded-xl transition-colors cursor-pointer group">
                      <div className="w-8 h-8 rounded-lg bg-[#f1f5fb] flex items-center justify-center text-[#6b78a8] group-hover:bg-white group-hover:shadow-sm">
                        <span className="material-symbols-outlined text-[16px]">{file.icon}</span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold text-[#08133c] truncate">{file.name}</p>
                        <p className="text-[9px] text-[#8a96b8]">{file.size}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-32 text-center">
                  <span className="material-symbols-outlined text-slate-200 text-2xl mb-2">cloud_off</span>
                  <p className="text-[11px] text-slate-400">No files shared yet.</p>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </PageWrapper>
  );
}
