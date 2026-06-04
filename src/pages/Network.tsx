import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import api from '../lib/axios';

// === ТИПИЗАЦИЯ ДАННЫХ (ИНТЕРФЕЙСЫ) ===
interface Suggestion {
  id: string;
  name: string;
  role: string;
  company: string;
  avatarUrl: string;
}

const initialSuggestions: Suggestion[] = [
  {
    id: '1',
    name: 'Джеймс Хольт',
    role: 'Director',
    company: 'Meta',
    avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAmKlGHoKcExPYMVp2HhZLsX0GVVdhpwFcAjnU_IpuXEnHB8q0vav5a16OVlzv3OBvu7yVaYaLAn1oM92DECvJsLEPWauhWw9ZeoPrX6e8lNulrzgk5m4rBena_INvgPLZfeRGTFd1sgYTXDyIdb619BKPz_4tbiRW-JeXmSwXWNJNTL1PabH8m4KVPiuoDS7B1iaoJMYdgg5ilfdoZKr86I-UcI-md1MZlC1J9y-5hjJL8-zA1JqxSigvQAPeddFbtLtc_lkmEkxrq',
  },
  {
    id: '2',
    name: 'Линда Эйвери',
    role: 'VP Growth',
    company: 'Stripe',
    avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXu8u0QldZ-GhFzMbdllCJUJehWsmg129TwUynI2ykY_jr_HFzGdJ3MSqXF0oDSkXA53NRUPV_yjwxC7Yx9x7QZkxlZ5oLuEjk04fmnr3vCEnyfn1IVpQYkrZqdhOiDT8VkyM4SHCZILp9lBIjeCGQrLqoQP-O8vx9jf6TOIPzSchXnAs0JINTuHTE7fTCmutNOz-7lvfS0BEOHJHGiEZ5KUSJVuqQ_7ppesv_1SnQSz2h0smvYrUid7mR0c8kFmDsTtNcsOLBKc-DX9',
  },
  {
    id: '3',
    name: 'Пол Тан',
    role: 'Investor',
    company: 'Sequoia',
    avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD9feIYInq2cEzHmFr3TqMTTTrpM_oXz1loqTXRNY_ix2E_O4mVpzhMpS5dQ_xX3JvAfF4q2POSztDwYXDiy0O0zKQoCgJpfbBZGQf67oz-_cYaW1gKtdDSDkpCKUico2fP25q5INDiqqSncXMK6t29UvePByJX49B1CTqgsAZ4jnwPedCey2ZP7ZoiGLAsAfp8axqUza9NVtryUbnXdLF6ihc22-DpV0n1RKfcYZhq_wUG37iZgz8C8NOW5ryGYXzAfZGnlXwIJSYq',
  },
];

const SIDEBAR_NAV = [
  { id: 'all_specs', icon: 'group', text: 'Все специалисты' },
  { id: 'network', icon: 'person_add', text: 'Моя сеть' },
  { id: 'saved', icon: 'bookmark', text: 'Сохраненные профили' },
  { id: 'requests', icon: 'mail', text: 'Входящие запросы' },
  { id: 'analytics', icon: 'analytics', text: 'Аналитика рынка' },
];

const getAvatarUrl = (url: string | undefined | null) => {
  if (!url) return 'https://via.placeholder.com/150';
  if (url.startsWith('http')) return url;
  return `https://backendaijob-1.onrender.com/api/Upload/photo/${url}`;
};


export default function NetworkPortal() {
  const navigate = useNavigate();
  const { profile } = useSelector((state: RootState) => state.user);
  const myId = profile?.id;

  // === СОСТОЯНИЯ (STATES) ===
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Храним сырые данные
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [myConnections, setMyConnections] = useState<any[]>([]);
  const [pendingRequests, setPendingRequests] = useState<any[]>([]);
  const [sentRequests, setSentRequests] = useState<Set<string>>(new Set());
  
  const [followingIds, setFollowingIds] = useState<Set<string>>(new Set());
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>('all_specs');

  // === ЗАГРУЗКА ДАННЫХ ===
  const fetchNetworkData = async () => {
    setIsLoading(true);
    try {
      const [usersRes, myRes, pendingRes] = await Promise.allSettled([
        api.get('/User/directory?search='),
        api.get('/Connection/my'),
        api.get('/Connection/pending')
      ]);
      
      if (usersRes.status === 'fulfilled') {
        const users = Array.isArray(usersRes.value.data) ? usersRes.value.data : (usersRes.value.data?.data || []);
        setAllUsers(users);
      }
      
      if (myRes.status === 'fulfilled') {
        const my = Array.isArray(myRes.value.data) ? myRes.value.data : (myRes.value.data?.data || []);
        setMyConnections(my);
      }
      
      if (pendingRes.status === 'fulfilled') {
        const pending = Array.isArray(pendingRes.value.data) ? pendingRes.value.data : (pendingRes.value.data?.data || []);
        setPendingRequests(pending);
      }
    } catch (err) {
      console.error("Failed to load network data", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNetworkData();
  }, []);

  // === ОБРАБОТЧИКИ ХЕНДЛЕРЫ ===
  const handleFollowToggle = (id: string): void => {
    setFollowingIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSendRequest = async (userId: string | number) => {
    try {
      await api.post(`/Connection/send/${userId}`);
      setSentRequests(prev => new Set(prev).add(String(userId)));
    } catch (err) {
      console.error('Failed to send connection request', err);
      // Fallback update UI
      setSentRequests(prev => new Set(prev).add(String(userId)));
    }
  };

  const handleAcceptRequest = async (connectionId: string | number, userId: string | number) => {
    // Оптимистичное обновление UI
    setPendingRequests(prev => prev.filter(req => req.id !== connectionId));
    setMyConnections(prev => [...prev, { id: connectionId, senderId: userId, receiverId: 'me' }]);
    
    try {
      await api.put(`/Connection/${connectionId}/respond`, {});
      fetchNetworkData(); // Refresh to sync exactly with backend
    } catch (err) {
      console.error('Failed to accept request', err);
      alert('Ошибка при принятии заявки. Возможно, она уже принята или удалена.');
      fetchNetworkData(); // Revert on error
    }
  };

  const handleDeleteConnection = async (connectionId: string | number, userId: string | number) => {
    if (!confirm('Вы уверены?')) return;
    
    // Оптимистичное обновление UI
    setMyConnections(prev => prev.filter(c => c.id !== connectionId));
    setPendingRequests(prev => prev.filter(req => req.id !== connectionId));
    
    try {
      await api.delete(`/Connection/${connectionId}`);
      fetchNetworkData(); // Refresh lists
    } catch (err) {
      console.error('Failed to delete connection', err);
      alert('Ошибка при удалении');
      fetchNetworkData(); // Revert on error
    }
  };

  const handleMessageClick = (userId: string | number) => {
    // Navigate to messages page and pass userId via query params
    navigate(`/messages?userId=${userId}`);
  };

  const handleSaveToggle = (id: string | number) => {
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(String(id))) next.delete(String(id));
      else next.add(String(id));
      return next;
    });
  };

  // Фильтрация и сортировка профилей
  const displayProfiles = useMemo(() => {
    let result: any[] = [];

    const formatUser = (u: any, connId?: number, status?: string) => ({
      id: u.id,
      connectionId: connId,
      status: status,
      fullName: u.fullName || u.userName || `User ${u.id}`,
      role: u.role || 'Специалист',
      avatarUrl: getAvatarUrl(u.avatarUrl || u.avatar),
      company: u.company || '',
      email: u.email,
      mutualConnections: Math.floor(Math.random() * 20) + 1,
    });

    if (activeTab === 'network') {
      result = myConnections.map(c => {
        const sender = String(c.senderId);
        const receiver = String(c.receiverId);
        const otherUserId = sender === String(myId) ? receiver : sender;
        
        const u = allUsers.find(user => String(user.id) === String(otherUserId)) 
               || { id: otherUserId, fullName: c.senderName || c.receiverName || 'Специалист' };
        
        return formatUser(u, c.id, 'connected');
      });
    } else if (activeTab === 'requests') {
      result = pendingRequests.map(c => {
        const u = allUsers.find(user => user.id === c.senderId) || { id: c.senderId, fullName: c.senderName || 'Sender' };
        return formatUser(u, c.id, 'pending');
      });
    } else {
      // all_specs or saved or analytics
      result = allUsers.map(u => formatUser(u));
      
      if (activeTab === 'saved') {
        result = result.filter(p => savedIds.has(String(p.id)));
      }
    }

    // Фильтрация по поиску
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      result = result.filter((profile) => {
        const name = String(profile.fullName).toLowerCase();
        const role = String(profile.role).toLowerCase();
        const company = String(profile.company).toLowerCase();
        return name.includes(query) || role.includes(query) || company.includes(query);
      });
    }

    // Сортировка для аналитики
    if (activeTab === 'analytics') {
      result = [...result].sort((a, b) => (b.mutualConnections || 0) - (a.mutualConnections || 0));
    }

    return result;
  }, [allUsers, myConnections, pendingRequests, activeTab, savedIds, searchQuery]);

  const getConnectionStatus = (userId: string | number) => {
    const uid = String(userId);
    if (myConnections.some(c => String(c.senderId) === uid || String(c.receiverId) === uid || String(c.otherUserId) === uid)) return 'connected';
    if (pendingRequests.some(c => String(c.senderId) === uid)) return 'pending_received';
    if (sentRequests.has(uid)) return 'pending_sent';
    return 'none';
  };

  return (
    <div className="min-h-screen bg-[#f9f9ff] text-[#111c2d] font-sans antialiased selection:bg-[#004e99]/20">
      {/* Стили для кастомных эффектов */}
      <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />

      {/* ОСНОВНОЙ КОНТЕНТ (MAIN CONTAINER) */}
      <main className="max-w-[1280px] mx-auto flex flex-col lg:flex-row gap-6 px-6 py-6 pb-24 md:pb-6">
        
        {/* ЛЕВАЯ КОЛОНКА: МЕНЮ (ASIDE) */}
        <aside className="w-64 hidden lg:flex flex-col gap-2 p-4 sticky top-22 h-fit bg-[#f0f3ff] rounded-xl border border-[#e7eeff]">
          <div className="flex items-center gap-3 px-2 py-2">
            <div className="w-10 h-10 rounded-lg bg-[#0a66c2] flex items-center justify-center text-white overflow-hidden shadow-sm">
              <img 
                alt="Логотип организации" 
                className="w-full h-full object-cover" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuCdK9imKxVmf2vpORLNwRP4uPM8vfEHRJRnCnHRYHEcSHbHK4R5usDUMzsygvav_Dw59h-Spl4PeigIS40jvyOsqSm42Ggv9U_L91F8yOkYOIXSzDAf_K9Siv9a5YVnMS6pShm82F4b2x99HXufuc48igvV67X42TVSIKFUI99fLUq516OIRJ0VeSz9F8JPof6CUt5kJ-zUtIzdFatIfTC9MYVHPnTYxluOnXVM44C8N3LK4dRIXOLSm-5jkE1ySMvuxzl_rO7ozFXK" 
              />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#004e99]">Портал рекрутера</h3>
              <p className="text-xs text-[#414752]">Корпоративный тариф</p>
            </div>
          </div>

          <nav className="flex flex-col gap-1 mt-4">
            {SIDEBAR_NAV.map((navItem) => (
              <button
                key={navItem.id}
                onClick={() => setActiveTab(navItem.id)}
                className={`flex items-center justify-between p-3 rounded-lg text-sm font-semibold transition-all active:scale-[0.98] duration-100 ${
                  activeTab === navItem.id 
                    ? 'bg-[#0a66c2] text-white shadow-sm' 
                    : 'text-[#414752] hover:bg-[#d8e3fb] hover:text-[#004e99]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-lg">{navItem.icon}</span>
                  <span>{navItem.text}</span>
                </div>
                {navItem.id === 'requests' && pendingRequests.length > 0 && (
                  <span className="bg-error text-white text-[10px] px-2 py-0.5 rounded-full">{pendingRequests.length}</span>
                )}
              </button>
            ))}
          </nav>

          <button className="mt-4 mx-1 py-2.5 bg-[#004e99] text-white rounded-lg font-bold text-sm hover:bg-[#00468a] transition-all shadow-sm active:scale-[0.97]">
            Разместить вакансию
          </button>

          <div className="mt-8 pt-4 border-t border-[#c1c6d4] flex flex-col gap-1">
            <button className="flex items-center gap-3 p-2.5 text-[#414752] hover:bg-[#d8e3fb] transition-all rounded-lg text-xs font-medium w-full">
              <span className="material-symbols-outlined text-base">help</span>
              <span>Справочный центр</span>
            </button>
            <button className="flex items-center gap-3 p-2.5 text-[#414752] hover:bg-[#d8e3fb] transition-all rounded-lg text-xs font-medium w-full">
              <span className="material-symbols-outlined text-base">shield</span>
              <span>Конфиденциальность</span>
            </button>
          </div>
        </aside>

        {/* ЦЕНТРАЛЬНАЯ КОЛОНКА: СЕТКА И ПОИСК (MAIN CONTENT) */}
        <section className="flex-1 min-w-0 flex flex-col gap-6">
          
          {/* СТРОКА ПОИСКА */}
          <div className="bg-white p-4 rounded-xl shadow-sm border border-[#e7eeff]">
            <div className="relative">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[#727783]">
                search
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#f0f3ff] border border-[#c1c6d4] rounded-lg pl-12 pr-4 py-3 text-sm focus:border-[#004e99] focus:ring-2 focus:ring-[#004e99]/20 transition-all outline-none text-[#111c2d]"
                placeholder="Поиск по имени, должности или компании"
              />
            </div>
          </div>

          {/* СЕТКА СПЕЦИАЛИСТОВ */}
          {isLoading ? (
            <div className="bg-white p-12 rounded-xl text-center border border-[#e7eeff] shadow-sm">
              <div className="animate-spin rounded-full h-10 w-10 border-4 border-[#004e99] border-t-transparent mx-auto"></div>
              <p className="text-[#414752] font-medium mt-4">Загрузка специалистов...</p>
            </div>
          ) : displayProfiles.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {displayProfiles.map((profile) => {
                const status = profile.status || getConnectionStatus(profile.id);
                
                return (
                  <div
                    key={profile.id}
                    className={`bg-white p-6 rounded-xl shadow-sm border transition-all duration-300 hover:shadow-md relative flex flex-col items-center text-center group border-[#e7eeff] hover:border-[#c1c6d4]`}
                  >
                    {/* Кнопка "Сохранить" в правом верхнем углу */}
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleSaveToggle(profile.id); }}
                      className={`absolute top-4 right-4 p-1.5 rounded-full transition-all ${
                        savedIds.has(String(profile.id)) 
                          ? 'bg-[#f0f3ff] text-[#004e99]' 
                          : 'text-[#c1c6d4] hover:bg-[#f0f3ff] hover:text-[#004e99]'
                      }`}
                      title={savedIds.has(String(profile.id)) ? 'Удалить из сохраненных' : 'Сохранить профиль'}
                    >
                      <span 
                        className={`material-symbols-outlined text-xl ${savedIds.has(String(profile.id)) ? 'font-fill' : ''}`}
                        style={savedIds.has(String(profile.id)) ? { fontVariationSettings: '"FILL" 1' } : {}}
                      >
                        bookmark
                      </span>
                    </button>

                    <div className="w-24 h-24 rounded-full border-4 border-white shadow-md overflow-hidden mb-4 group-hover:scale-105 transition-transform duration-300 bg-gray-100">
                      <img alt={profile.fullName} className="w-full h-full object-cover" src={profile.avatarUrl} />
                    </div>

                    <h4 className="font-bold text-lg text-[#111c2d]">{profile.fullName}</h4>
                    <p className="text-sm text-[#414752] mt-0.5 max-w-full truncate px-4">{profile.role}</p>
                    {profile.company && <p className="text-xs font-bold text-[#004e99] mt-1 truncate max-w-full">{profile.company}</p>}

                    <div className="flex items-center gap-1.5 text-xs text-[#727783] mt-4 mb-6 bg-[#f0f3ff] px-3 py-1 rounded-full">
                      <span className="material-symbols-outlined text-sm">group</span>
                      <span>{profile.mutualConnections} общих контактов</span>
                    </div>

                    <div className="flex gap-2 w-full mt-auto">
                      {status === 'pending' || status === 'pending_received' ? (
                        <>
                          <button 
                            onClick={() => handleAcceptRequest(profile.connectionId, profile.id)}
                            className="flex-1 py-2 bg-[#004e99] text-white rounded-lg text-xs font-bold hover:bg-[#00468a] transition-all shadow-sm flex items-center justify-center gap-1"
                          >
                            <span className="material-symbols-outlined text-sm">check</span>
                            Принять
                          </button>
                          <button 
                            onClick={() => handleDeleteConnection(profile.connectionId, profile.id)}
                            className="flex-1 py-2 border border-error text-error rounded-lg text-xs font-bold hover:bg-error/5 transition-all flex items-center justify-center gap-1"
                          >
                            <span className="material-symbols-outlined text-sm">close</span>
                            Отклонить
                          </button>
                        </>
                      ) : status === 'connected' ? (
                        <>
                          <button 
                            onClick={() => handleMessageClick(profile.id)}
                            className="flex-1 py-2 bg-[#004e99] text-white rounded-lg text-xs font-bold hover:bg-[#00468a] transition-all shadow-sm flex items-center justify-center gap-1"
                          >
                            <span className="material-symbols-outlined text-sm">send</span>
                            Написать
                          </button>
                          <button 
                            onClick={() => handleDeleteConnection(profile.connectionId, profile.id)}
                            className="py-2 px-3 border border-[#c1c6d4] text-[#727783] hover:text-error hover:border-error hover:bg-error/5 rounded-lg transition-all flex items-center justify-center"
                            title="Удалить из контактов"
                          >
                            <span className="material-symbols-outlined text-sm">person_remove</span>
                          </button>
                        </>
                      ) : status === 'pending_sent' ? (
                        <button disabled className="flex-1 py-2 border border-[#c1c6d4] bg-[#f0f3ff] text-[#727783] rounded-lg text-xs font-bold cursor-not-allowed">
                          Запрос отправлен
                        </button>
                      ) : (
                        <button 
                          onClick={() => handleSendRequest(profile.id)}
                          className="flex-1 py-2 border border-[#004e99] text-[#004e99] hover:bg-[#004e99]/5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1"
                        >
                          <span className="material-symbols-outlined text-sm">person_add</span>
                          Связаться
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white p-12 rounded-xl text-center border border-[#e7eeff] shadow-sm">
              <span className="material-symbols-outlined text-4xl text-[#727783] mb-2">search_off</span>
              <p className="text-[#414752] font-medium">Ничего не найдено по вашему запросу</p>
            </div>
          )}
        </section>

        {/* ПРАВАЯ КОЛОНКА: БАР СТАТИСТИКИ (ASIDE) */}
        <aside className="w-full lg:w-80 flex flex-col gap-6">
          
          {/* КАРТОЧКА СТАТИСТИКИ */}
          <div className="bg-white p-5 rounded-xl shadow-sm border border-[#e7eeff]">
            <h3 className="font-bold text-base text-[#111c2d] mb-4">Статистика сети</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-[#f0f3ff] rounded-lg text-center border border-[#e7eeff]">
                <p className="text-xl font-bold text-[#004e99]">{allUsers.length > 0 ? allUsers.length : '1 284'}</p>
                <p className="text-xs text-[#414752] font-medium mt-0.5">Контактов</p>
              </div>
              <div className="p-3 bg-[#f0f3ff] rounded-lg text-center border border-[#e7eeff]">
                <p className="text-xl font-bold text-[#712ae2]">243</p>
                <p className="text-xs text-[#414752] font-medium mt-0.5">Просмотра</p>
              </div>
            </div>
            <button className="w-full mt-4 py-2 text-[#004e99] font-bold text-xs hover:underline transition-all">
              Посмотреть подробную аналитику
            </button>
          </div>

          {/* КАРТОЧКА РЕКОМЕНДАЦИЙ */}
          <div className="bg-white p-5 rounded-xl shadow-sm border border-[#e7eeff]">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-base text-[#111c2d]">Рекомендации</h3>
              <button className="text-[#004e99] font-bold text-xs hover:underline">Все</button>
            </div>
            
            <div className="flex flex-col gap-4">
              {initialSuggestions.map((suggestion) => {
                const isFollowing = followingIds.has(suggestion.id);
                return (
                  <div key={suggestion.id} className="flex items-center justify-between gap-2 group">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-full overflow-hidden border border-[#c1c6d4] flex-shrink-0">
                        <img alt={suggestion.name} className="w-full h-full object-cover" src={getAvatarUrl(suggestion.avatarUrl)} />
                      </div>
                      <div className="min-w-0">
                        <h5 className="font-bold text-sm text-[#111c2d] truncate">{suggestion.name}</h5>
                        <p className="text-xs text-[#414752] truncate">
                          {suggestion.role} <span className="text-[#727783]">@</span> {suggestion.company}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleFollowToggle(suggestion.id)}
                      className={`px-4 py-1.5 border text-xs font-bold rounded-full transition-all active:scale-95 flex-shrink-0 ${
                        isFollowing
                          ? 'bg-[#f0f3ff] text-[#414752] border-[#c1c6d4]'
                          : 'border-[#004e99] text-[#004e99] hover:bg-[#004e99]/5'
                      }`}
                    >
                      {isFollowing ? 'Читаю' : 'Читать'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ПРОМО / ПРЕМЬЮМ БЛОК */}
          <div className="bg-gradient-to-br from-[#0a66c2] to-[#004e99] p-6 rounded-xl text-white relative overflow-hidden group shadow-md">
            <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
            <h4 className="font-bold text-lg mb-2 relative z-10">Премиум-аналитика</h4>
            <p className="text-xs mb-5 relative z-10 text-white/90 leading-relaxed">
              Получите оптимизацию профиля на базе ИИ и смотрите, кто посещает вашу страницу в реальном времени.
            </p>
            <button className="w-full py-2.5 bg-white text-[#004e99] rounded-lg font-bold text-sm hover:bg-white/95 transition-all relative z-10 shadow-sm active:scale-[0.98]">
              Обновиться сейчас
            </button>
          </div>
        </aside>
      </main>
    </div>
  );
}