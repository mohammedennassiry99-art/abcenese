
import React from 'react';
import { User, UserRole } from '../types';
import { GraduationCap, BookOpen, ShieldCheck, QrCode, ArrowRight } from 'lucide-react';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const demoUsers: User[] = [
    { id: 'PROF001', name: 'Dr. Sarah Wilson', email: 'sarah.w@univ.edu', role: UserRole.PROFESSOR },
    { id: 'STU101', name: 'Alex Johnson', email: 'alex.j@student.edu', role: UserRole.STUDENT, group: 'Group A' },
    { id: 'STU102', name: 'Bob Smith', email: 'bob.s@student.edu', role: UserRole.STUDENT, group: 'Group B' },
  ];

  return (
    <div className="min-h-screen bg-mesh flex flex-col items-center justify-center p-6">
      <div className="max-w-sm w-full animate-slide-up">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-3xl text-indigo-600 mb-6 shadow-2xl shadow-indigo-900/40">
            <QrCode size={40} />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">QR Connect</h1>
          <p className="text-indigo-200/80">Gestion Intelligente des Absences</p>
        </div>

        <div className="bg-white rounded-[32px] shadow-2xl p-8 border border-white/10">
          <h2 className="text-lg font-bold text-slate-900 mb-6">Connexion Rapide</h2>
          
          <div className="space-y-3">
            {demoUsers.map((u) => (
              <button
                key={u.id}
                onClick={() => onLogin(u)}
                className="w-full flex items-center justify-between p-4 rounded-2xl border border-slate-100 hover:border-indigo-500 hover:bg-indigo-50 transition-all group text-left"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${u.role === UserRole.PROFESSOR ? 'bg-orange-50 text-orange-600' : 'bg-blue-50 text-blue-600'}`}>
                    {u.role === UserRole.PROFESSOR ? <GraduationCap size={22} /> : <BookOpen size={22} />}
                  </div>
                  <div>
                    <div className="font-bold text-slate-900 leading-none mb-1 group-hover:text-indigo-700">{u.name}</div>
                    <div className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">{u.role}</div>
                  </div>
                </div>
                <ArrowRight size={18} className="text-slate-300 group-hover:text-indigo-500 group-hover:translate-x-1 transition-all" />
              </button>
            ))}
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100">
             <div className="flex items-center gap-2 text-slate-400 text-xs justify-center font-medium">
               <ShieldCheck size={14} /> Sécurisé par Token Dynamique
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
