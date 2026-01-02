
import React, { useState, useEffect } from 'react';
import { User, UserRole } from './types';
import Login from './components/Login';
import ProfessorDashboard from './components/ProfessorDashboard';
import StudentDashboard from './components/StudentDashboard';
import { 
  LogOut, 
  Home, 
  QrCode, 
  BarChart3, 
  History, 
  Scan,
  User as UserIcon 
} from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('home');

  useEffect(() => {
    const stored = localStorage.getItem('qr_attendance_user');
    if (stored) {
      setUser(JSON.parse(stored));
    }
  }, []);

  const handleLogin = (userData: User) => {
    setUser(userData);
    localStorage.setItem('qr_attendance_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('qr_attendance_user');
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  const isProf = user.role === UserRole.PROFESSOR || user.role === UserRole.ADMIN;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#f8fafc]">
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex flex-col w-72 bg-white border-r border-slate-200 fixed h-full z-50">
        <div className="p-6 border-bottom">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white">
              <QrCode size={24} />
            </div>
            <div>
              <h2 className="font-bold text-lg text-slate-900 leading-none mb-1">QR Connect</h2>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-full">
                {user.role}
              </span>
            </div>
          </div>
        </div>

        <nav className="flex-grow py-6 px-4 space-y-1">
          <button 
            onClick={() => setActiveTab('home')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${activeTab === 'home' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            <Home size={20} /> Accueil
          </button>
          {isProf ? (
            <>
              <button 
                onClick={() => setActiveTab('qr')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${activeTab === 'qr' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-50'}`}
              >
                <QrCode size={20} /> Appel QR
              </button>
              <button 
                onClick={() => setActiveTab('reports')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${activeTab === 'reports' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-50'}`}
              >
                <BarChart3 size={20} /> Rapports
              </button>
            </>
          ) : (
            <>
              <button 
                onClick={() => setActiveTab('scan')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${activeTab === 'scan' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-50'}`}
              >
                <Scan size={20} /> Scanner
              </button>
              <button 
                onClick={() => setActiveTab('history')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${activeTab === 'history' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-50'}`}
              >
                <History size={20} /> Historique
              </button>
            </>
          )}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-red-500 hover:bg-red-50 transition-all"
          >
            <LogOut size={20} /> Déconnexion
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow lg:ml-72 pb-24 lg:pb-0 min-h-screen">
        {/* Mobile Header */}
        <header className="lg:hidden flex items-center justify-between p-4 bg-white border-b border-slate-200 sticky top-0 z-40">
          <div>
            <h1 className="font-bold text-lg text-slate-900 leading-none mb-1">Bonjour, {user.name.split(' ')[0]}</h1>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">{user.role}</p>
          </div>
          <button onClick={handleLogout} className="p-2 bg-slate-100 text-slate-600 rounded-full">
            <LogOut size={18} />
          </button>
        </header>

        <div className="max-w-7xl mx-auto p-4 lg:p-10">
          {isProf ? (
            <ProfessorDashboard user={user} activeTab={activeTab} setActiveTab={setActiveTab} />
          ) : (
            <StudentDashboard user={user} activeTab={activeTab} setActiveTab={setActiveTab} />
          )}
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 w-full bg-white border-t border-slate-200 px-6 py-3 flex justify-between items-center z-50 glass">
        <button 
          onClick={() => setActiveTab('home')}
          className={`flex flex-col items-center gap-1 ${activeTab === 'home' ? 'text-indigo-600' : 'text-slate-400'}`}
        >
          <Home size={22} />
          <span className="text-[10px] font-bold">Accueil</span>
        </button>
        
        {isProf ? (
          <>
            <button 
              onClick={() => setActiveTab('qr')}
              className={`flex flex-col items-center gap-1 ${activeTab === 'qr' ? 'text-indigo-600' : 'text-slate-400'}`}
            >
              <div className="w-14 h-14 -mt-10 bg-gradient-to-tr from-indigo-600 to-cyan-500 rounded-full flex items-center justify-center text-white shadow-lg shadow-indigo-200 border-4 border-white">
                <QrCode size={24} />
              </div>
              <span className="text-[10px] font-bold">Appel</span>
            </button>
            <button 
              onClick={() => setActiveTab('reports')}
              className={`flex flex-col items-center gap-1 ${activeTab === 'reports' ? 'text-indigo-600' : 'text-slate-400'}`}
            >
              <BarChart3 size={22} />
              <span className="text-[10px] font-bold">Stats</span>
            </button>
          </>
        ) : (
          <>
            <button 
              onClick={() => setActiveTab('scan')}
              className={`flex flex-col items-center gap-1 ${activeTab === 'scan' ? 'text-indigo-600' : 'text-slate-400'}`}
            >
              <div className="w-14 h-14 -mt-10 bg-gradient-to-tr from-indigo-600 to-cyan-500 rounded-full flex items-center justify-center text-white shadow-lg shadow-indigo-200 border-4 border-white">
                <Scan size={24} />
              </div>
              <span className="text-[10px] font-bold">Scan</span>
            </button>
            <button 
              onClick={() => setActiveTab('history')}
              className={`flex flex-col items-center gap-1 ${activeTab === 'history' ? 'text-indigo-600' : 'text-slate-400'}`}
            >
              <History size={22} />
              <span className="text-[10px] font-bold">Historique</span>
            </button>
          </>
        )}
      </nav>
    </div>
  );
};

export default App;
