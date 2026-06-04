import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../lib/axios';

const getAvatarUrl = (url: string | undefined | null) => {
  if (!url) return 'https://via.placeholder.com/150';
  if (url.startsWith('http')) return url;
  return `https://backendaijob-1.onrender.com/api/Upload/photo/${url}`;
};

export default function MessengerPlatform() {
  // --- СОСТОЯНИЯ (STATES) ---
  const [contacts, setContacts] = useState<any[]>([]);
  const [activeContactId, setActiveContactId] = useState<number | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('All'); // 'All' | 'Unread' | 'Archived'
  const [inputMessage, setInputMessage] = useState('');
  const [showAiSummary, setShowAiSummary] = useState(true);
  const [myUserId, setMyUserId] = useState<string | null>(null);

  const [searchParams, setSearchParams] = useSearchParams();

  // Рефы для прокрутки и управления высотой textarea
  const chatEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Получаем userId из токена для определения своих сообщений
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const uid = payload.id || payload.sub || payload.nameid || payload["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"];
        if (uid) setMyUserId(String(uid));
      } catch (e) {
        console.error("Token decode error", e);
      }
    }
  }, []);

  const fetchConversations = async () => {
    try {
      const [convRes, usersRes] = await Promise.allSettled([
        api.get('/Conversation'),
        api.get('/User/directory?search=')
      ]);

      let convs: any[] = [];
      if (convRes.status === 'fulfilled') {
         convs = Array.isArray(convRes.value.data) ? convRes.value.data : (convRes.value.data?.data || []);
      }

      let users: any[] = [];
      if (usersRes.status === 'fulfilled') {
         users = Array.isArray(usersRes.value.data) ? usersRes.value.data : (usersRes.value.data?.data || []);
      }

      const existingConvNames = new Set(convs.map(c => (c.name || c.title || '').toLowerCase().trim()));
      
      const userContacts = users
        .filter(u => {
          const name = (u.fullName || u.userName || `User ${u.id}`).toLowerCase().trim();
          return name && !existingConvNames.has(name);
        })
        .map(u => ({
          ...u,
          id: `user_${u.id}`,
          userId: u.id,
          name: u.fullName || u.userName || `User ${u.id}`,
          avatar: getAvatarUrl(u.avatarUrl || u.avatar),
          title: u.fullName || u.userName || `User ${u.id}`,
          imageUrl: getAvatarUrl(u.avatarUrl || u.avatar),
          isUserOnly: true,
          unread: false,
          archived: false,
          lastMessage: 'Начать чат'
        }));

      setContacts([...convs, ...userContacts]);
      
      if (convs.length > 0 && !activeContactId) {
        setActiveContactId(convs[0].id);
      }
    } catch (err) {
      console.error('Failed to fetch conversations', err);
    }
  };

  // Загрузка бесед
  useEffect(() => {
    fetchConversations();
  }, []); // Run once on mount

  // Автоматическое начало диалога, если передан userId или conversationId в URL (например, со страницы Network)
  useEffect(() => {
    const targetUserId = searchParams.get('userId');
    const targetConvId = searchParams.get('conversationId') || searchParams.get('id');
    
    if (targetConvId) {
      setActiveContactId(Number(targetConvId));
      setSearchParams(new URLSearchParams());
    } else if (targetUserId) {
      handleStartChat(targetUserId);
      setSearchParams(new URLSearchParams()); // Очищаем параметр после старта
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);


  useEffect(() => {
    if (!activeContactId) return;
    const fetchMessages = async () => {
      try {
        const res = await api.get(`/Message/by-conversation/${activeContactId}`);
        const data = Array.isArray(res.data) ? res.data : (res.data?.data || []);
        setMessages(data);
      } catch (err) {
        console.error('Failed to fetch messages', err);
      }
    };
    fetchMessages();
  }, [activeContactId]);

  const activeContact = useMemo(() => {
    return contacts.find(c => c.id === activeContactId) || null;
  }, [contacts, activeContactId]);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Логика автоматического изменения высоты текстового поля ввода
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [inputMessage]);

  // --- ФИЛЬТРАЦИЯ КОНТАКТОВ ---
  const filteredContacts = useMemo(() => {
    return contacts.filter(contact => {
      if (!contact) return false;
      // Если это просто пользователь, показываем его во всех вкладках, чтобы выполнить требование
      if (contact.isUserOnly) {
        if (searchQuery.trim() !== '') {
          const query = searchQuery.toLowerCase();
          const name = String(contact.name || contact.title || '');
          return name.toLowerCase().includes(query);
        }
        return true;
      }

      if (activeTab === 'Unread' && !contact.unread) return false;
      if (activeTab === 'Archived' && !contact.archived) return false;
      if (activeTab === 'All' && contact.archived) return false;

      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        const name = String(contact.name || contact.title || '');
        return name.toLowerCase().includes(query);
      }
      return true;
    });
  }, [contacts, activeTab, searchQuery]);

  // --- ОБРАБОТЧИКИ СОБЫТИЙ (HANDLERS) ---
  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputMessage;
    if (!text.trim() || !activeContactId) return;

    try {
      const res = await api.post('/Message', {
        conversationId: activeContactId,
        content: text.trim()
      });
      
      const newMsg = res.data?.data || res.data;
      if (newMsg) {
        setMessages(prev => [...prev, newMsg]);
      }
      if (!textToSend) setInputMessage('');
    } catch (err) {
      console.error('Failed to send message on backend', err);
      alert('Ошибка при отправке сообщения на сервер.');
    }
  };

  const handleDeleteMessage = async (msgId: number | string) => {
    try {
      await api.delete(`/Message/${msgId}`);
      setMessages(prev => prev.filter(m => m.id !== msgId));
    } catch (err) {
      console.error('Failed to delete message', err);
    }
  };

  const handleAiDraft = () => {
    if (activeContact) {
      const name = activeContact.name || activeContact.title || 'there';
      setInputMessage(`Hi ${name.split(' ')[0]}, that works for me! Looking forward to exploring the technical roadmap this Thursday.`);
    }
  };

  // --- CHAT LOGIC ---
  const handleStartChat = async (userId: string | number) => {
    if (!userId) return;
    try {
      // Отправляем более чистый payload
      const res = await api.post('/Conversation', {
        otherUserId: Number(userId)
      });
      
      await fetchConversations(); // Обновляем список слева
      
      const newConvId = res.data?.data?.id || res.data?.id;
      if (newConvId) {
        setActiveContactId(newConvId);
      }
    } catch (err: any) {
      console.error('Failed to create conversation on backend', err);
      
      // Сначала пытаемся получить ID из ответа с ошибкой
      let existingConvId = err.response?.data?.id || err.response?.data?.data?.id || err.response?.data?.conversationId;
      
      // Если ID нет в ошибке, ищем диалог среди всех загруженных
      if (!existingConvId) {
        try {
          const convRes = await api.get('/Conversation');
          const convs = Array.isArray(convRes.data) ? convRes.data : (convRes.data?.data || []);
          
          const existingConv = convs.find((c: any) => 
            String(c.userId) === String(userId) || 
            String(c.participantId) === String(userId) || 
            String(c.receiverId) === String(userId) ||
            String(c.otherUserId) === String(userId) ||
            (c.participants && c.participants.some((p: any) => String(p.id || p.userId) === String(userId))) ||
            (c.users && c.users.some((u: any) => String(u.id || u.userId) === String(userId)))
          );
          if (existingConv) {
            existingConvId = existingConv.id;
          }
        } catch (searchErr) {
          console.error('Failed to search existing conversations', searchErr);
        }
      }

      if (existingConvId) {
        setActiveContactId(existingConvId);
      } else {
        alert('Ошибка сервера: не удалось создать диалог.');
      }
    }
  };

  return (
    <div className="bg-[#f9f9ff] text-[#111c2d] font-sans h-screen flex flex-col overflow-hidden relative">
      <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
      
      <style dangerouslySetInnerHTML={{__html: `
        .chat-scrollbar::-webkit-scrollbar { width: 6px; }
        .chat-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .chat-scrollbar::-webkit-scrollbar-thumb { background: #d1d5db; border-radius: 10px; }
        .ai-shimmer {
          background: linear-gradient(90deg, #7c3aed, #8a4cfc, #7c3aed);
          background-size: 200% auto;
          animation: shimmer 3s linear infinite;
        }
        @keyframes shimmer { to { background-position: 200% center; } }
      `}} />


      <main className="flex-grow flex overflow-hidden w-full max-w-[1280px] mx-auto relative z-0">
        
        {/* Left Column: Conversation History */}
        <aside className="w-80 md:w-96 border-r border-[#c1c6d4] bg-white flex flex-col shrink-0">
          <div className="p-4 space-y-4">
            <div className="flex gap-2 items-center">
              <div className="relative flex-grow">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#727783] text-lg">search</span>
                <input 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#f0f3ff] border border-[#c1c6d4] rounded-lg pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-[#004e99] focus:outline-none" 
                  placeholder="Search messages" 
                  type="text"
                />
              </div>
            </div>
            
            <div className="flex border-b border-[#c1c6d4]">
              {['All', 'Unread', 'Archived'].map((tab) => (
                <button 
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 text-sm font-semibold transition-colors ${
                    activeTab === tab ? 'text-[#004e99] border-b-2 border-[#004e99]' : 'text-[#414752] hover:text-[#004e99]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
          
          <div className="flex-grow overflow-y-auto chat-scrollbar">
            {filteredContacts.length === 0 ? (
              <p className="text-center text-sm text-[#727783] mt-8">No conversations found</p>
            ) : (
              filteredContacts.map((contact) => {
                const isActive = contact.id === activeContactId;
                const contactName = contact.name || contact.title || 'Unknown Contact';
                const avatar = getAvatarUrl(contact.avatar || contact.imageUrl);
                
                return (
                  <div 
                    key={contact.id}
                    onClick={() => {
                      if (contact.isUserOnly) {
                        handleStartChat(contact.userId);
                      } else {
                        setActiveContactId(contact.id);
                        setShowAiSummary(true);
                        if (contact.unread) {
                          setContacts(prev => prev.map(c => c.id === contact.id ? { ...c, unread: false } : c));
                        }
                      }
                    }}
                    className={`p-4 cursor-pointer transition-colors border-b border-gray-100 flex gap-3 relative ${
                      isActive ? 'bg-[#e7eeff] border-l-4 border-[#004e99]' : 'hover:bg-[#f0f3ff]'
                    }`}
                  >
                    <div className="relative shrink-0">
                      <img alt={contactName} className="w-12 h-12 rounded-full object-cover" src={avatar} />
                      {contact.status === 'Online' && (
                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-[#005b3d] border-2 border-white rounded-full"></span>
                      )}
                    </div>
                    <div className="flex-grow min-w-0">
                      <div className="flex justify-between items-baseline mb-1">
                        <h3 className="text-sm font-semibold text-[#111c2d] truncate">{contactName}</h3>
                        <span className="text-xs text-[#727783] shrink-0"></span>
                      </div>
                      <p className={`text-sm truncate ${contact.unread ? 'text-black font-semibold' : 'text-[#414752]'}`}>
                        {contact.lastMessage || 'Conversation'}
                      </p>
                    </div>
                    {contact.unread && (
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 w-2.5 h-2.5 bg-[#004e99] rounded-full"></span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </aside>

        {/* Middle Column: Active Chat */}
        <section className="flex-grow flex flex-col bg-white min-w-0">
          {activeContact ? (
            <>
              <header className="p-4 border-b border-[#c1c6d4] flex justify-between items-center shadow-sm z-10 shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative shrink-0">
                    <img alt={activeContact.name || activeContact.title} className="w-10 h-10 rounded-full object-cover" src={getAvatarUrl(activeContact.avatar || activeContact.imageUrl)} />
                    {activeContact.status === 'Online' && (
                      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-[#005b3d] border-2 border-white rounded-full"></span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-base font-bold text-[#111c2d] truncate">{activeContact.name || activeContact.title || 'Chat'}</h2>
                    <p className="text-xs text-[#414752] truncate">{activeContact.role || 'Member'} • {activeContact.status || 'Active'}</p>
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button 
                    onClick={() => setShowAiSummary(prev => !prev)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#712ae2] text-[#712ae2] font-semibold text-xs hover:bg-[#712ae2]/5 transition-colors"
                  >
                    <span className="material-symbols-outlined text-base">psychology</span>
                    AI Summary
                  </button>
                  <button className="material-symbols-outlined text-[#414752] p-2 hover:bg-gray-100 rounded-full text-xl">more_vert</button>
                </div>
              </header>

              {showAiSummary && activeContact.aiSummary && (
                <div className="mx-4 mt-4 p-4 bg-[#8a4cfc]/10 border border-[#8a4cfc]/20 rounded-xl flex gap-3 items-start shrink-0 animate-fadeIn">
                  <span className="material-symbols-outlined text-[#712ae2] mt-0.5 font-fill">auto_awesome</span>
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-[#712ae2]">AI Conversation Insights</p>
                    <p className="text-sm text-[#414752] leading-relaxed">{activeContact.aiSummary}</p>
                  </div>
                  <button onClick={() => setShowAiSummary(false)} className="material-symbols-outlined text-[#727783] ml-auto text-lg hover:text-black">close</button>
                </div>
              )}

              <div className="flex-grow overflow-y-auto p-6 space-y-4 chat-scrollbar bg-[#f9f9ff]/50">
                <div className="flex justify-center">
                  <span className="px-3 py-1 bg-[#e7eeff] rounded-full text-xs font-medium text-[#727783]">Chat History</span>
                </div>

                {messages.map((msg) => {
                  const msgSenderId = String(msg.senderId || msg.userId || msg.sender);
                  const isMe = msg.sender === 'me' || msgSenderId === myUserId || (myUserId && msgSenderId === myUserId);
                  const textContent = msg.text || msg.content || '';
                  const timeString = msg.time || (msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '');

                  return (
                    <div key={msg.id} className={`flex gap-3 max-w-[80%] ${isMe ? 'ml-auto flex-row-reverse group' : ''}`}>
                      {!isMe && (
                        <img alt={activeContact?.name || 'User'} className="w-8 h-8 rounded-full mt-1 shrink-0 object-cover" src={getAvatarUrl(activeContact?.avatar || activeContact?.imageUrl)} />
                      )}
                      <div className={`space-y-1 ${isMe ? 'text-right flex items-center gap-2' : ''}`}>
                        {isMe && (
                          <button 
                            onClick={() => handleDeleteMessage(msg.id)}
                            className="opacity-0 group-hover:opacity-100 material-symbols-outlined text-red-500 hover:bg-red-50 p-1 rounded-full text-sm transition-opacity shrink-0"
                            title="Delete message"
                          >
                            delete
                          </button>
                        )}
                        <div>
                          <div className={`p-3 rounded-2xl shadow-sm border ${
                            isMe 
                              ? 'bg-[#004e99] text-white border-transparent rounded-tr-none' 
                              : 'bg-white text-[#111c2d] border-[#c1c6d4] rounded-tl-none'
                          }`}>
                            <p className="text-sm leading-relaxed whitespace-pre-line">{textContent}</p>
                          </div>
                          <span className="text-[11px] text-[#727783] block px-1 mt-1">{timeString}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={chatEndRef} />
              </div>

              <footer className="p-4 border-t border-[#c1c6d4] bg-white shrink-0">
                <div className="flex items-center gap-2 mb-3 overflow-x-auto py-1 chat-scrollbar">
                  <button 
                    onClick={handleAiDraft}
                    className="ai-shimmer text-white px-3 py-1.5 rounded-full flex items-center gap-1.5 font-bold text-xs shadow-md transition-transform active:scale-95 whitespace-nowrap shrink-0"
                  >
                    <span className="material-symbols-outlined text-base font-fill">auto_fix_high</span>
                    Draft with AI
                  </button>
                  <div className="flex gap-1.5">
                    <button 
                      onClick={() => handleSendMessage("Confirm for Thursday at 2 PM PST.")}
                      className="whitespace-nowrap px-3 py-1 bg-[#f0f3ff] border border-[#c1c6d4] rounded-full text-xs text-[#414752] hover:bg-[#d8e3fb] transition-colors"
                    >
                      Confirm for Thursday
                    </button>
                    <button 
                      onClick={() => handleSendMessage("Could you please share more details about the technical roadmap?")}
                      className="whitespace-nowrap px-3 py-1 bg-[#f0f3ff] border border-[#c1c6d4] rounded-full text-xs text-[#414752] hover:bg-[#d8e3fb] transition-colors"
                    >
                      Ask for more details
                    </button>
                  </div>
                </div>

                <div className="flex gap-3 items-end bg-[#f0f3ff] rounded-2xl p-2 border border-[#c1c6d4]">
                  <button className="material-symbols-outlined text-[#727783] p-2 hover:text-[#004e99] rounded-full hover:bg-gray-200">add_circle</button>
                  <textarea 
                    ref={textareaRef}
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    className="flex-grow bg-transparent border-none focus:ring-0 text-sm py-2 resize-none max-h-32 outline-none" 
                    placeholder="Write a message..." 
                    rows={1}
                  />
                  <button 
                    onClick={() => handleSendMessage()}
                    className="bg-[#004e99] text-white p-2 rounded-xl flex items-center justify-center transition-transform active:scale-95 hover:bg-[#0a66c2]"
                  >
                    <span className="material-symbols-outlined text-xl">send</span>
                  </button>
                </div>
              </footer>
            </>
          ) : (
            <div className="flex-grow flex items-center justify-center bg-[#f9f9ff]">
               <p className="text-[#727783]">Выберите диалог из списка, чтобы начать общение</p>
            </div>
          )}
        </section>

        {/* Right Column: Contact Details & Context */}
        {activeContact && (
          <aside className="hidden xl:flex w-80 border-l border-[#c1c6d4] bg-white flex-col overflow-y-auto chat-scrollbar shrink-0">
            <div className="p-6 space-y-6">
              <div className="text-center space-y-3">
                <img alt={activeContact.name || activeContact.title} className="w-24 h-24 rounded-full mx-auto border-4 border-[#d8e3fb] object-cover" src={getAvatarUrl(activeContact.avatar || activeContact.imageUrl)} />
                <div>
                  <h3 className="text-lg font-bold text-[#111c2d]">{activeContact.name || activeContact.title || 'Chat'}</h3>
                  <p className="text-xs text-[#414752] px-2">{activeContact.role || 'Member'}</p>
                </div>
                <button className="w-full py-2 border border-[#004e99] text-[#004e99] font-semibold text-sm rounded-lg hover:bg-[#004e99]/5 transition-colors">
                  View Profile
                </button>
              </div>

              {activeContact.about && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-[#727783] uppercase tracking-wider">About</h4>
                  <p className="text-sm text-[#414752] leading-relaxed">{activeContact.about}</p>
                </div>
              )}

              <div className="space-y-3">
                <h4 className="text-xs font-bold text-[#727783] uppercase tracking-wider">Shared Connections</h4>
                <div className="flex -space-x-3 overflow-hidden">
                  <img alt="Connection 1" className="w-8 h-8 rounded-full border-2 border-white object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCaqGSL7bpZEoKQneqhO6B5elNFJPLeqO5Nb7ZVcfHu2KHRC2qAq8Ru8uaFtyDRLt1uXyGUfLyFyBlSQ2_WKI_A3b__O5-OUt4dG3Q6Bt1kzRn2Rqpqz1t11Nkduon7RlXNC_MRz69hHiC8511ueIBePOYggHLacsrrtEMb6jq2cPgvTpPu2QPeaqGGQ9vvJ2Q1jOS5UX44tgssRBnvB3-UF003HnjBZzPPVy76M1xy8uoTY1aoyjuPF-66i4t2OXPgBGg6sKnljUOk" />
                  <img alt="Connection 2" className="w-8 h-8 rounded-full border-2 border-white object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBABCf4cf6RjtevfFinVCp6W6IBmLk3n116MqBWLkr0PUGXZXNB5vqGBuKVPNIQuEs9wNZV3jtvvdICwge5MtW2LH_I7sxxH0xOOtgjjggVH2LjenHxIXgT1kA6M1i-FiP_jcf0lABV0WV7R8uJh8SKWnMUdMDxzA73mGwpVOwPRLwoyc2RV9ZgiO2xp7VYMDPffwNblnLI7eGJVieGNzzTpI58rIT7ztaGwlHmWT8zcRJQ8-GvGLWGYXkwDEcgpm_V09qAYIXncTF6" />
                  <img alt="Connection 3" className="w-8 h-8 rounded-full border-2 border-white object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBeCcXu-9Rs1VmVK3vabVuhZh6oLYqeLfzIfbAsEdzssclqtuNJ2LH923VhkQXt8S0qAz3dT5KqCB3ZQwTM7sDrn3nkHAeotPeXCG9VYczkH_WOibwEs9i9OpUiaXKi5KMG3nH8HV3FM_vjDeixtRBCV1Z8BaedRwuuVW6ou42pVFtGqnDGI-jb55fuTpAAKMUwCD2HcHV3G15nc26irkFs44Qo4IJrxCfEifDEXn7zCxWYToHMZ27ML7abg1Xb1fQq9X6lXKFNxXxb" />
                  <div className="w-8 h-8 rounded-full bg-[#e7eeff] border-2 border-white flex items-center justify-center text-[10px] font-bold text-[#414752]">+12</div>
                </div>
                <p className="text-xs text-[#414752]">You and {activeContact.name?.split(' ')[0] || 'them'} both know Michael Scott and 14 others.</p>
              </div>

              {activeContact.relevantJobs && activeContact.relevantJobs.length > 0 && (
                <div className="space-y-3 pt-4 border-t border-gray-100">
                  <div className="flex justify-between items-center">
                    <h4 className="text-xs font-bold text-[#727783] uppercase tracking-wider">Relevant Jobs</h4>
                    <span className="text-[10px] bg-[#007650]/10 text-[#005b3d] px-2 py-0.5 rounded font-bold">AI MATCH</span>
                  </div>
                  <div className="space-y-2">
                    {activeContact.relevantJobs.map((job: any, idx: number) => (
                      <div key={idx} className="group cursor-pointer hover:bg-[#f0f3ff] p-3 rounded-xl border border-transparent hover:border-[#c1c6d4] transition-all">
                        <h5 className="text-sm font-semibold text-[#111c2d] group-hover:text-[#004e99] transition-colors line-clamp-1">{job.title}</h5>
                        <p className="text-xs text-[#414752]">{job.location}</p>
                        <div className="mt-2 flex items-center gap-1">
                          <span className={`text-xs font-medium ${job.type === 'stars' ? 'text-[#005b3d]' : 'text-[#712ae2]'}`}>{job.match}% Match</span>
                          <span className={`material-symbols-outlined text-[14px] ${job.type === 'stars' ? 'text-[#005b3d]' : 'text-[#712ae2]'} font-fill`}>{job.type}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </aside>
        )}
      </main>
    </div>
  );
}