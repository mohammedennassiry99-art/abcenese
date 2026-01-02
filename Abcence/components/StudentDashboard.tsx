
import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { Html5QrcodeScanner } from "html5-qrcode";
import { attendanceService } from '../services/attendanceService';
import { 
  Camera, 
  CheckCircle2, 
  History, 
  Calendar,
  AlertCircle,
  Scan,
  TrendingUp,
  MapPin,
  Clock,
  ChevronRight,
  ShieldCheck,
  XCircle
} from 'lucide-react';

interface StudentDashProps {
  user: User;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const StudentDashboard: React.FC<StudentDashProps> = ({ user, activeTab, setActiveTab }) => {
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<{ success: boolean; message: string } | null>(null);
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    setHistory([
      { course: 'Développement Web', date: 'Aujourd\'hui', time: '14:05', status: 'PRESENT' },
      { course: 'Base de données', date: 'Hier', time: '08:12', status: 'PRESENT' },
      { course: 'Marketing Digital', date: '10 Oct', time: '11:00', status: 'ABSENT' },
      { course: 'Mathématiques', date: '08 Oct', time: '09:00', status: 'PRESENT' },
    ]);
  }, []);

  useEffect(() => {
    let scanner: Html5QrcodeScanner | null = null;
    if (activeTab === 'scan') {
      scanner = new Html5QrcodeScanner(
        "qr-reader",
        { fps: 15, qrbox: { width: 250, height: 250 } },
        false
      );

      scanner.render(async (decodedText) => {
        try {
          if (navigator.vibrate) navigator.vibrate(200);
          
          // Logic for parsing our dynamic QR payload
          let data;
          try {
            data = JSON.parse(decodedText);
          } catch (e) {
            data = { courseId: 'SCAN_MANUAL' }; // Fallback for simple QR
          }

          const success = await attendanceService.markAttendance(user.id, user.name, data.courseId || 'UNKNOWN');
          
          if (success) {
            setScanResult({ success: true, message: `Présence validée pour ${data.courseId || 'le cours'}!` });
          } else {
            setScanResult({ success: false, message: "Déjà enregistré pour ce cours aujourd'hui." });
          }
          
          if (scanner) scanner.clear();
          setTimeout(() => {
            setScanResult(null);
            setActiveTab('history');
          }, 2500);
        } catch (e) {
          setScanResult({ success: false, message: "QR Code non valide ou corrompu." });
        }
      }, (error) => {
        // Silent fail for scanning frames
      });
    }

    return () => {
      if (scanner) {
        scanner.clear().catch(() => {});
      }
    };
  }, [activeTab, user.id, user.name, setActiveTab]);

  if (activeTab === 'scan') {
    return (
      <div className="max-w-md mx-auto animate-slide-up space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900">Validation de Présence</h2>
          <p className="text-slate-500 text-sm">Scannez le code dynamique de l'enseignant</p>
        </div>

        <div className="bg-slate-900 rounded-[40px] overflow-hidden shadow-2xl relative">
          <div id="qr-reader" className="w-full h-[450px]"></div>
          
          <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center">
            <div className="w-64 h-64 border-2 border-white/40 rounded-[32px] shadow-[0_0_0_9999px_rgba(0,0,0,0.5)]"></div>
          </div>
          
          <div className="absolute bottom-10 left-0 w-full text-center px-10">
            <div className="flex items-center justify-center gap-2 text-white/60 text-[10px] font-bold uppercase tracking-widest bg-black/20 backdrop-blur-md py-2 rounded-full border border-white/10">
              <ShieldCheck size={12} className="text-emerald-400" /> Token dynamique actif
            </div>
          </div>
        </div>

        {scanResult && (
          <div className={`p-6 rounded-[32px] flex items-start gap-4 animate-in zoom-in-95 ${scanResult.success ? 'bg-emerald-50 border border-emerald-100' : 'bg-red-50 border border-red-100'}`}>
            <div className={`mt-0.5 ${scanResult.success ? 'text-emerald-600' : 'text-red-600'}`}>
              {scanResult.success ? <CheckCircle2 size={24} /> : <XCircle size={24} />}
            </div>
            <div>
              <h3 className={`font-bold ${scanResult.success ? 'text-emerald-900' : 'text-red-900'}`}>
                {scanResult.success ? 'Succès !' : 'Erreur'}
              </h3>
              <p className={`text-sm ${scanResult.success ? 'text-emerald-700' : 'text-red-700'}`}>
                {scanResult.message}
              </p>
            </div>
          </div>
        )}

        <button 
          onClick={() => setActiveTab('home')}
          className="w-full py-4 text-slate-500 font-bold hover:text-slate-900 transition-colors"
        >
          Retour à l'accueil
        </button>
      </div>
    );
  }

  if (activeTab === 'history') {
    return (
      <div className="max-w-md mx-auto animate-slide-up space-y-6">
        <h2 className="text-2xl font-bold text-slate-900">Mon Historique</h2>
        
        <div className="bg-white rounded-[32px] shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Derniers 30 jours</span>
            <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">14 Sessions</span>
          </div>
          <div className="divide-y divide-slate-50">
            {history.map((h, idx) => (
              <div key={idx} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${h.status === 'PRESENT' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                    <Calendar size={18} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 leading-tight">{h.course}</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5 uppercase tracking-wider">{h.date} • {h.time}</p>
                  </div>
                </div>
                <div className={`text-[10px] font-black px-3 py-1 rounded-full ${h.status === 'PRESENT' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                  {h.status === 'PRESENT' ? 'PRÉSENT' : 'ABSENT'}
                </div>
              </div>
            ))}
          </div>
          <div className="p-4 bg-slate-50/50 text-center">
            <button className="text-xs font-bold text-indigo-600 hover:text-indigo-700">Télécharger mon rapport PDF</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto animate-slide-up space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Bonjour, {user.name.split(' ')[0]}</h2>
          <p className="text-slate-500 font-medium">Prêt pour votre cours ?</p>
        </div>
        <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
          <TrendingUp size={24} />
        </div>
      </div>

      {/* Hero Card */}
      <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-[40px] p-8 text-white shadow-2xl shadow-indigo-100 relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2 text-indigo-200">
            <Clock size={16} />
            <span className="text-xs font-bold uppercase tracking-widest">En cours</span>
          </div>
          <h3 className="text-2xl font-black mb-4 leading-tight">Développement Web</h3>
          <div className="space-y-3 mb-8">
            <div className="flex items-center gap-3 text-sm text-indigo-100">
              <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center"><MapPin size={16} /></div>
              Salle 204
            </div>
            <div className="flex items-center gap-3 text-sm text-indigo-100">
              <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center"><Clock size={16} /></div>
              14:00 - 16:00
            </div>
          </div>
          <button 
            onClick={() => setActiveTab('scan')}
            className="w-full bg-white text-indigo-600 py-4 rounded-2xl font-bold flex items-center justify-center gap-3 shadow-xl hover:scale-[1.02] active:scale-95 transition-all"
          >
            <Camera size={20} /> Valider ma présence
          </button>
        </div>
        <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-white/5 rounded-full blur-3xl"></div>
        <Scan size={120} className="absolute -top-10 -right-10 text-white/5 rotate-12" />
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm text-center">
          <div className="text-emerald-500 mb-2 flex justify-center"><CheckCircle2 size={24} /></div>
          <div className="text-3xl font-black text-slate-900">92%</div>
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Présence</div>
        </div>
        <div className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm text-center">
          <div className="text-red-500 mb-2 flex justify-center"><AlertCircle size={24} /></div>
          <div className="text-3xl font-black text-slate-900">2</div>
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Absences</div>
        </div>
      </div>

      {/* Recent History Snippet */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-2">
          <h3 className="font-bold text-slate-900">Récemment</h3>
          <button onClick={() => setActiveTab('history')} className="text-xs font-bold text-indigo-600 flex items-center gap-1">Voir tout <ChevronRight size={14} /></button>
        </div>
        <div className="bg-white rounded-[32px] border border-slate-200 divide-y divide-slate-50 overflow-hidden shadow-sm">
          {history.slice(0, 2).map((h, idx) => (
             <div key={idx} className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400"><Calendar size={18} /></div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 leading-tight">{h.course}</h4>
                    <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">{h.date}</p>
                  </div>
                </div>
                <div className={`w-2 h-2 rounded-full ${h.status === 'PRESENT' ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
             </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
