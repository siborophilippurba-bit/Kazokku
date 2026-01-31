
import React, { useState, useEffect, createContext, useContext, useRef, useMemo } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, Link, useLocation, useNavigate } from 'react-router-dom';
import { User, UserRole, Notification, WorksheetStatus } from './types';
import { MOCK_USERS, MOCK_NOTIFICATIONS, MOCK_WORKSHEETS, MOCK_CONTRACTS } from './services/mockData';
import LoginView from './views/LoginView';
import Sidebar from './components/Sidebar';
import AdminDashboard from './views/AdminDashboard';
import TalentWorksheets from './views/TalentWorksheets';
import ClientApprovals from './views/ClientApprovals';
import BillingView from './views/BillingView';
import ContractsView from './views/ContractsView';
import TalentListView from './views/TalentListView';
import ClientMasterView from './views/ClientMasterView';
import { 
  Bell, 
  Check, 
  Info, 
  AlertTriangle, 
  AlertCircle, 
  X, 
  CheckCircle, 
  User as UserIcon, 
  Mail, 
  Shield, 
  Building, 
  Calendar, 
  LogOut,
  ExternalLink,
  IdCard,
  Clock,
  Briefcase,
  History,
  ArrowRight
} from 'lucide-react';

interface AuthContextType {
  user: User | null;
  login: (email: string, role: UserRole) => boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};

// Utility for tenure calculation
const calculateTenure = (joinDateStr?: string) => {
  if (!joinDateStr) return 'N/A';
  const joinDate = new Date(joinDateStr);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - joinDate.getTime());
  const diffYears = diffTime / (1000 * 60 * 60 * 24 * 365.25);
  return diffYears.toFixed(1);
};

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>(MOCK_NOTIFICATIONS);
  const notificationRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Calculate stats for the profile modal
  const userStats = useMemo(() => {
    if (!user) return null;
    
    if (user.role === UserRole.TALENT) {
      const sheets = MOCK_WORKSHEETS.filter(w => w.talentId === user.id && w.date.startsWith('2024-05'));
      const totalHours = sheets.reduce((sum, s) => sum + s.hours, 0);
      const approvedCount = sheets.filter(s => s.status === WorksheetStatus.APPROVED).length;
      return { label1: 'Hours (May)', val1: totalHours, label2: 'Approved Logs', val2: approvedCount };
    }
    
    if (user.role === UserRole.CLIENT) {
      const pending = MOCK_WORKSHEETS.filter(w => w.status === WorksheetStatus.PENDING).length;
      const activeContracts = MOCK_CONTRACTS.filter(c => c.clientName === user.company && c.status === 'ACTIVE').length;
      return { label1: 'Pending Reviews', val1: pending, label2: 'Active Placements', val2: activeContracts };
    }
    
    // ADMIN
    const pendingApprovals = MOCK_WORKSHEETS.filter(w => w.status === WorksheetStatus.PENDING).length;
    const activeContracts = MOCK_CONTRACTS.filter(c => c.status === 'ACTIVE').length;
    return { label1: 'Pending Tasks', val1: pendingApprovals, label2: 'Total Contracts', val2: activeContracts };
  }, [user]);

  if (!user) return <Navigate to="/login" />;

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const handleMarkAllRead = () => {
    setNotifications(notifications.map(n => ({ ...n, isRead: true })));
  };

  const handleNotificationClick = (n: Notification) => {
    setNotifications(notifications.map(notif => notif.id === n.id ? { ...notif, isRead: true } : notif));
    if (n.link) {
      navigate(n.link);
      setShowNotifications(false);
    }
  };

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'SUCCESS': return <CheckCircle size={16} className="text-green-500" />;
      case 'WARNING': return <AlertTriangle size={16} className="text-amber-500" />;
      case 'ERROR': return <AlertCircle size={16} className="text-red-500" />;
      default: return <Info size={16} className="text-blue-500" />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar isOpen={isSidebarOpen} toggle={() => setSidebarOpen(!isSidebarOpen)} />
      
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 flex-shrink-0 z-10 relative">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold text-slate-800 lg:hidden">KAZOKKU</h1>
            <span className="text-slate-500 font-medium hidden md:block">
              {user.role === UserRole.ADMIN ? 'Internal Admin' : user.role === UserRole.CLIENT ? user.company : 'Talent Portal'}
            </span>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Notification Bell */}
            <div className="relative" ref={notificationRef}>
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className={`p-2 rounded-full relative transition-all ${showNotifications ? 'bg-slate-100 text-blue-600' : 'text-slate-500 hover:bg-slate-100'}`} 
                title="View Notifications"
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-500 text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Dropdown */}
              {showNotifications && (
                <div className="absolute right-0 mt-3 w-80 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden z-[60] animate-in fade-in zoom-in-95 duration-200 origin-top-right">
                  <div className="p-4 bg-slate-50 border-b flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-800">Notifications</h3>
                    <button 
                      onClick={handleMarkAllRead}
                      className="text-[10px] font-black uppercase text-blue-600 hover:underline tracking-widest"
                    >
                      Mark all as read
                    </button>
                  </div>
                  
                  <div className="max-h-[400px] overflow-y-auto">
                    {notifications.length > 0 ? (
                      notifications.map(n => (
                        <div 
                          key={n.id} 
                          className={`p-4 border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors flex gap-3 relative cursor-pointer ${!n.isRead ? 'bg-blue-50/30' : ''}`}
                          onClick={() => handleNotificationClick(n)}
                        >
                          <div className={`mt-0.5 w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${
                            n.type === 'SUCCESS' ? 'bg-green-100' :
                            n.type === 'WARNING' ? 'bg-amber-100' :
                            n.type === 'ERROR' ? 'bg-red-100' : 'bg-blue-100'
                          }`}>
                            {getNotificationIcon(n.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start mb-0.5">
                              <p className={`text-xs font-bold truncate ${n.isRead ? 'text-slate-600' : 'text-slate-800'}`}>{n.title}</p>
                              {!n.isRead && <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0"></span>}
                            </div>
                            <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed mb-1">{n.description}</p>
                            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">
                              {new Date(n.timestamp).toLocaleDateString()} at {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-10 text-center text-slate-400">
                        <Bell size={32} className="mx-auto mb-2 opacity-20" />
                        <p className="text-xs italic">No notifications yet.</p>
                      </div>
                    )}
                  </div>
                  
                  <button className="w-full py-3 bg-slate-50 text-[10px] font-black uppercase text-slate-400 hover:text-slate-600 tracking-widest transition-colors border-t">
                    View All Activity
                  </button>
                </div>
              )}
            </div>

            <div 
              className="flex items-center gap-3 border-l pl-4 ml-2 cursor-pointer hover:bg-slate-50 px-2 py-1 rounded-xl transition-all group"
              onClick={() => setShowProfile(true)}
            >
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold text-slate-700 group-hover:text-blue-600 transition-colors">{user.name}</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{user.role}</p>
              </div>
              <div className="relative">
                <img src={user.avatar} alt="Avatar" className="w-9 h-9 rounded-full object-cover border border-slate-200 group-hover:border-blue-300 transition-all shadow-sm" />
                <div className="absolute -bottom-0.5 -right-0.5 bg-green-500 w-2.5 h-2.5 rounded-full border-2 border-white"></div>
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          {children}
        </main>
      </div>

      {/* User Profile Detail Modal */}
      {showProfile && (
        <div 
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
          onClick={() => setShowProfile(false)}
        >
          <div 
            className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
            onClick={e => e.stopPropagation()}
          >
            {/* Profile Header */}
            <div className="relative h-32 bg-gradient-to-br from-blue-600 to-indigo-700">
               <button 
                 onClick={() => setShowProfile(false)}
                 className="absolute top-6 right-6 p-2 bg-black/10 hover:bg-black/20 text-white rounded-full transition-all"
               >
                 <X size={20} />
               </button>
            </div>

            <div className="px-8 pb-10">
              <div className="relative -mt-16 mb-6 flex justify-center">
                <div className="relative">
                  <img 
                    src={user.avatar} 
                    className="w-32 h-32 rounded-[2rem] border-4 border-white shadow-xl object-cover" 
                    alt={user.name} 
                  />
                  <div className="absolute bottom-2 right-2 p-2 bg-green-500 text-white rounded-xl shadow-lg border-4 border-white">
                    <CheckCircle size={16} />
                  </div>
                </div>
              </div>

              <div className="text-center mb-8">
                <h3 className="text-2xl font-black text-slate-800 tracking-tight mb-1">{user.name}</h3>
                <div className="flex items-center justify-center gap-2">
                   <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-100">
                     {user.role} Member
                   </span>
                   <span className="text-slate-300 font-bold">•</span>
                   <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">ID: {user.id}</span>
                </div>
              </div>

              {/* Live Statistics Section */}
              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="bg-slate-50 p-5 rounded-[1.5rem] border border-slate-100 flex flex-col items-center text-center">
                  <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest mb-1">{userStats?.label1}</p>
                  <p className="text-xl font-black text-slate-800">{userStats?.val1}</p>
                </div>
                <div className="bg-slate-50 p-5 rounded-[1.5rem] border border-slate-100 flex flex-col items-center text-center">
                  <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest mb-1">{userStats?.label2}</p>
                  <p className="text-xl font-black text-slate-800">{userStats?.val2}</p>
                </div>
              </div>

              <div className="space-y-1 bg-slate-50/50 p-6 rounded-[2rem] border border-slate-100">
                <div className="py-3 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 shadow-sm">
                    <Mail size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest mb-0.5">Email Contact</p>
                    <p className="text-sm font-bold text-slate-700 truncate">{user.email}</p>
                  </div>
                </div>

                <div className="py-3 flex items-center gap-4 border-t border-slate-100/50">
                  <div className="w-10 h-10 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 shadow-sm">
                    <Building size={18} />
                  </div>
                  <div>
                    <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest mb-0.5">Organization</p>
                    <p className="text-sm font-bold text-slate-700">{user.company || 'KAZOKKU INTERNAL'}</p>
                  </div>
                </div>

                {user.joinDate && (
                  <div className="py-3 flex items-center gap-4 border-t border-slate-100/50">
                    <div className="w-10 h-10 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 shadow-sm">
                      <Calendar size={18} />
                    </div>
                    <div>
                      <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest mb-0.5">Member Since</p>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold text-slate-700">{user.joinDate}</p>
                        <span className="px-1.5 py-0.5 bg-indigo-50 text-indigo-600 rounded text-[9px] font-black uppercase tracking-tighter">
                          {calculateTenure(user.joinDate)}y Tenure
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Quick Actions */}
              <div className="mt-8 pt-6 border-t border-slate-100 grid grid-cols-2 gap-4">
                <button 
                  onClick={() => { setShowProfile(false); navigate('/contracts'); }}
                  className="p-4 bg-white border border-slate-200 rounded-[1.25rem] hover:border-blue-300 hover:bg-blue-50 transition-all group text-left"
                >
                  <Briefcase size={18} className="text-slate-300 group-hover:text-blue-500 mb-2" />
                  <p className="text-xs font-black text-slate-700 uppercase tracking-tight">View Agreements</p>
                </button>
                <button 
                  className="p-4 bg-white border border-slate-200 rounded-[1.25rem] hover:border-indigo-300 hover:bg-indigo-50 transition-all group text-left"
                >
                  <Shield size={18} className="text-slate-300 group-hover:text-indigo-500 mb-2" />
                  <p className="text-xs font-black text-slate-700 uppercase tracking-tight">Access Control</p>
                </button>
              </div>

              <div className="mt-10 grid grid-cols-2 gap-4">
                <button 
                  onClick={() => setShowProfile(false)}
                  className="w-full py-4 px-6 bg-slate-900 text-white font-bold rounded-2xl shadow-xl shadow-slate-200 hover:bg-slate-800 transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                  <X size={18} /> Close
                </button>
                <button 
                  onClick={() => {
                    setShowProfile(false);
                    logout();
                  }}
                  className="w-full py-4 px-6 bg-red-50 text-red-600 font-bold rounded-2xl hover:bg-red-100 transition-all flex items-center justify-center gap-2 active:scale-95"
                >
                  <LogOut size={18} /> Sign Out
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);

  const login = (email: string, role: UserRole): boolean => {
    const foundUser = MOCK_USERS.find(u => u.email.toLowerCase() === email.toLowerCase() && u.role === role);
    if (foundUser) {
      setUser(foundUser);
      return true;
    }
    return false;
  };

  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      <Router>
        <Routes>
          <Route path="/login" element={user ? <Navigate to="/" /> : <LoginView />} />
          <Route path="/" element={
            <Layout>
              {user?.role === UserRole.ADMIN && <AdminDashboard />}
              {user?.role === UserRole.TALENT && <TalentWorksheets />}
              {user?.role === UserRole.CLIENT && <ClientApprovals />}
            </Layout>
          } />
          <Route path="/clients" element={<Layout><ClientMasterView /></Layout>} />
          <Route path="/billing" element={<Layout><BillingView /></Layout>} />
          <Route path="/contracts" element={<Layout><ContractsView /></Layout>} />
          <Route path="/talents" element={<Layout><TalentListView /></Layout>} />
        </Routes>
      </Router>
    </AuthContext.Provider>
  );
};

export default App;
