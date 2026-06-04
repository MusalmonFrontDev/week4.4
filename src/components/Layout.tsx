import { useState, useRef, useEffect } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/authSlice';
import type { AppDispatch, RootState } from '../store';
import { fetchUserProfile } from '../store/userSlice';
import api from '../lib/axios';

export default function Layout() {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  
  // Track read notifications
  const [readNotifIds, setReadNotifIds] = useState<Set<string>>(() => {
    try {
      const stored = localStorage.getItem('readNotifs');
      return stored ? new Set(JSON.parse(stored)) : new Set();
    } catch {
      return new Set();
    }
  });

  const dropdownRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { profile } = useSelector((state: RootState) => state.user);

  useEffect(() => {
    if (!profile) {
      dispatch(fetchUserProfile());
    }
  }, [dispatch, profile]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch notifications
  useEffect(() => {
    const fetchNotifs = async () => {
      try {
        const [pendingRes, convRes] = await Promise.allSettled([
          api.get('/Connection/pending'),
          api.get('/Conversation')
        ]);
        
        const notifs = [];
        
        if (pendingRes.status === 'fulfilled') {
          const pending = Array.isArray(pendingRes.value.data) ? pendingRes.value.data : (pendingRes.value.data?.data || []);
          pending.forEach((req: any) => {
            notifs.push({
              id: `req_${req.id || req.senderId || req.userId || 'unknown'}`,
              type: 'connection',
              text: `Запрос на подключение от ${req.senderName || req.senderId || 'пользователя'}`,
              userId: req.senderId || req.userId,
              date: req.createdAt ? new Date(req.createdAt) : new Date()
            });
          });
        }
        
        if (convRes.status === 'fulfilled') {
          const convs = Array.isArray(convRes.value.data) ? convRes.value.data : (convRes.value.data?.data || []);
          convs.forEach((conv: any) => {
            const msgObj = conv.lastMessage;
            const msgText = typeof msgObj === 'string' 
              ? msgObj 
              : msgObj?.content || msgObj?.text || conv.messages?.[0]?.content || 'Новое сообщение';
              
            // Stable unique ID for the last message
            const msgId = msgObj?.id || conv.messages?.[0]?.id || msgText.replace(/\s+/g, '').substring(0, 20);
            
            // Stable date
            const msgDateStr = msgObj?.createdAt || msgObj?.time || conv.updatedAt || conv.createdAt;
            const msgDate = msgDateStr ? new Date(msgDateStr) : new Date();
              
            notifs.push({
              id: `conv_${conv.id}_msg_${msgId}`,
              type: 'message',
              title: `${conv.title || conv.name || 'Собеседник'}`,
              text: msgText,
              conversationId: conv.id,
              userId: conv.userId || conv.otherUserId,
              date: msgDate
            });
          });
        }
        
        setNotifications(notifs.sort((a, b) => b.date.getTime() - a.date.getTime()));
      } catch (e) {
        console.error('Failed to fetch notifications', e);
      }
    };
    
    fetchNotifs();
    const interval = setInterval(fetchNotifs, 30000);
    return () => clearInterval(interval);
  }, []);

  const markAsRead = (id: string) => {
    setReadNotifIds(prev => {
      const next = new Set(prev);
      next.add(id);
      localStorage.setItem('readNotifs', JSON.stringify(Array.from(next)));
      return next;
    });
  };

  const unreadCount = notifications.filter(n => !readNotifIds.has(n.id)).length;

  const handleLogout = () => {
    setIsDropdownOpen(false);
    dispatch(logout());
    navigate('/login');
  };

  return (
    <div className="bg-background text-on-background font-body-md min-h-screen flex flex-col">
      {/* TopNavBar */}
      <header className="bg-surface sticky top-0 z-50 flex justify-between items-center w-full px-lg max-w-container-max mx-auto shadow-sm h-16">
        <div className="flex items-center gap-xl">
          <Link to="/feed" className="text-headline-md font-headline-md font-bold text-primary">AIJob</Link>
          <div className="hidden md:flex items-center bg-surface-container rounded-lg px-md py-xs gap-sm">
            <span className="material-symbols-outlined text-outline">search</span>
            <input className="bg-transparent border-none focus:ring-0 text-body-sm w-64 outline-none" placeholder="Search for jobs, companies..." type="text" />
          </div>
        </div>
        
        <nav className="hidden md:flex items-center gap-lg">
          <Link to="/feed" className="font-label-md text-label-md text-primary border-b-2 border-primary pb-1 flex flex-col items-center gap-xs">
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>home</span>
            <span>Feed</span>
          </Link>
          <Link to="/jobs" className="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors flex flex-col items-center gap-xs">
            <span className="material-symbols-outlined">work</span>
            <span>Jobs</span>
          </Link>
          <Link to="/network" className="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors flex flex-col items-center gap-xs">
            <span className="material-symbols-outlined">group</span>
            <span>Network</span>
          </Link>
          <Link to="/messages" className="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors flex flex-col items-center gap-xs">
            <span className="material-symbols-outlined">mail</span>
            <span>Messages</span>
          </Link>
        </nav>
        
        <div className="flex items-center gap-md">
          {/* Notifications Dropdown */}
          <div className="relative" ref={notifRef}>
            <button 
              className="relative text-on-surface-variant hover:text-primary transition-colors focus:outline-none flex items-center"
              onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
            >
              <span className="material-symbols-outlined">notifications</span>
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-error rounded-full animate-pulse"></span>
              )}
            </button>
            
            {isNotificationsOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-surface-container-lowest rounded-xl shadow-lg py-1 border border-outline-variant/30 animate-in fade-in slide-in-from-top-2 max-h-96 overflow-y-auto z-50">
                <div className="px-md py-sm border-b border-surface-variant flex justify-between items-center">
                  <p className="font-label-md text-label-md text-on-surface font-bold">Уведомления</p>
                  {unreadCount > 0 && (
                    <span className="text-xs text-primary font-bold">{unreadCount} новых</span>
                  )}
                </div>
                {notifications.length === 0 ? (
                  <div className="px-md py-4 text-center text-body-sm text-on-surface-variant">
                    Нет новых уведомлений
                  </div>
                ) : (
                  notifications.map(notif => {
                    const isRead = readNotifIds.has(notif.id);
                    // Skip read notifications or just show them faded, let's remove read ones to match "исчезла"
                    if (isRead) return null;
                    
                    return (
                      <div 
                        key={notif.id}
                        onClick={() => {
                          markAsRead(notif.id);
                          setIsNotificationsOpen(false);
                          if (notif.type === 'message') {
                             if (notif.conversationId) {
                               navigate(`/messages?conversationId=${notif.conversationId}`);
                             } else {
                               navigate(`/messages?userId=${notif.userId}`);
                             }
                          } else {
                             navigate(`/network`);
                          }
                        }}
                        className="px-md py-sm hover:bg-surface-container-low transition-colors cursor-pointer border-b border-surface-variant/50 flex flex-col gap-1 group bg-primary/5"
                      >
                        {notif.title && <p className="font-label-sm text-label-sm font-bold text-on-surface">{notif.title}</p>}
                        <p className="font-body-sm text-body-sm text-on-surface group-hover:text-primary line-clamp-2">{notif.text}</p>
                        <span className="text-xs text-on-surface-variant">{notif.date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
          
          {/* Avatar Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button 
              className="flex items-center focus:outline-none"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            >
              <img 
                alt="User Profile" 
                className="w-8 h-8 rounded-full object-cover border border-outline-variant hover:border-primary transition-colors" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuCVSgLreOYQGsojaowInuX4U02Fnd4jf7BfQXrFe-qiqbmP49ucp-vZbyWSwYFfxa_9aBAnTUtuTr19weNdcdOlqcl8rJD5_9fl-L6Dpv7fkgl_VS2mN8z_9oNmuy19jri7VP0egnpmDPdhqOZHOB_HKtGNBBNTbViqWD9jmMFReyGskGzRdxvokYh3D8FxJEBg7gXdOTwDBpdg2pD9xadk1iC7D9GwexOisTfqq5uJgLFxGbSN2NF6bCpkb0cUEn94p6rwH63zd9Je" 
              />
            </button>
            
            {/* Dropdown Menu */}
            {isDropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-surface-container-lowest rounded-xl shadow-lg py-1 border border-outline-variant/30 animate-in fade-in slide-in-from-top-2">
                <div className="px-md py-sm border-b border-surface-variant">
                  <p className="font-label-md text-label-md text-on-surface font-bold truncate">
                    {profile?.fullName || 'Anonymous User'}
                  </p>
                  <p className="text-body-sm text-on-surface-variant truncate">
                    {profile?.email || 'No email available'}
                  </p>
                </div>
                <Link 
                  to="/profile"
                  className="w-full text-left px-md py-sm hover:bg-surface-container-low transition-colors font-body-sm text-body-sm text-on-surface flex items-center gap-sm"
                  onClick={() => setIsDropdownOpen(false)}
                >
                  <span className="material-symbols-outlined text-lg">person</span> Profile
                </Link>
                <Link 
                  to="/settings"
                  className="w-full text-left px-md py-sm hover:bg-surface-container-low transition-colors font-body-sm text-body-sm text-on-surface flex items-center gap-sm"
                  onClick={() => setIsDropdownOpen(false)}
                >
                  <span className="material-symbols-outlined text-lg">settings</span> Settings
                </Link>
                <div className="border-t border-surface-variant my-1"></div>
                <button 
                  onClick={handleLogout}
                  className="w-full text-left px-md py-sm hover:bg-error-container transition-colors font-body-sm text-body-sm text-error flex items-center gap-sm"
                >
                  <span className="material-symbols-outlined text-lg">logout</span> Log out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-grow">
        <Outlet />
      </div>
    </div>
  );
}
