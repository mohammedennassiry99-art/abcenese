
import React, { useState, useEffect } from 'react';
import { User, Course, Room, AttendanceRecord } from '../types';
import { QRCodeSVG } from 'qrcode.react';
import { attendanceService } from '../services/attendanceService';
import { 
  Play, 
  Square, 
  FileDown, 
  Users, 
  MapPin, 
  Clock, 
  RefreshCw,
  TrendingUp,
  BrainCircuit,
  Settings,
  ShieldCheck,
  ChevronRight,
  // Fix: Added missing QrCode import
  QrCode
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

const courses: Course[] = [
  { id: 'CS101', name: 'Développement Web' },
  { id: 'MA202', name: 'Calcul Avancé' },
  { id: 'PH303', name: 'Physique Quantique' },
];

const rooms: Room[] = [
  { id: 'R101', name: 'Salle 204' },
  { id: 'R205', name: 'Amphi B' },
];

interface ProfDashProps {
  user: User;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const ProfessorDashboard: React.FC<ProfDashProps> = ({ user, activeTab, setActiveTab }) => {
  const [selectedCourse, setSelectedCourse] = useState(courses[0].id);
  const [selectedRoom, setSelectedRoom] = useState(rooms[0].id);
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [qrToken, setQrToken] = useState('');
  const [timeLeft, setTimeLeft] = useState(15);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    let interval: any;
    if (isSessionActive) {
      const updateToken = () => {
        const payload = {
          professorId: user.id,
          roomId: selectedRoom,
          courseId: selectedCourse,
          timestamp: Date.now(),
          token: Math.random().toString(36).substring(7)
        };
        setQrToken(JSON.stringify(payload));
        setTimeLeft(15);
      };

      updateToken();
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            updateToken();
            return 15;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isSessionActive, selectedCourse, selectedRoom, user.id]);

  useEffect(() => {
    const sync = setInterval(() => {
      setRecords(attendanceService.getRecords(selectedCourse));
    }, 2000);
    return () => clearInterval(sync);
  }, [selectedCourse]);

  // Fix: Added missing handleExport function
  const handleExport = () => {
    attendanceService.exportCSV(records);
  };

  const generateAIInsight = async () => {
    setIsAnalyzing(true);
    setAiInsight(null);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Analyze attendance: ${JSON.stringify(records)}. Provide a 2-sentence professional summary in French.`;
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });
      setAiInsight(response.text || "Insight indisponible.");
    } catch (error) {
      setAiInsight("Erreur d'analyse AI.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (activeTab === 'reports') {
    return (
      <div className="animate-slide-up space-y-6">
        <h2 className="text-2xl font-bold text-slate-900">Rapports d'Absence</h2>
        <div className="bg-white rounded-[32px] p-6 shadow-sm border border-slate-200">
           <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
             {courses.map(c => (
               <button 
                 key={c.id}
                 onClick={() => setSelectedCourse(c.id)}
                 className={`px-6 py-2 rounded-full font-bold whitespace-nowrap transition-all ${selectedCourse === c.id ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
               >
                 {c.name}
               </button>
             ))}
           </div>

           <div className="overflow-x-auto">
             <table className="w-full text-left">
               <thead>
                 <tr className="text-[10px] uppercase font-bold tracking-widest text-slate-400 border-b border-slate-100">
                   <th className="pb-4">Étudiant</th>
                   <th className="pb-4">Date & Heure</th>
                   <th className="pb-4">Status</th>
                   <th className="pb-4 text-right">Actions</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-slate-50">
                 {records.length === 0 ? (
                   <tr><td colSpan={4} className="py-20 text-center text-slate-400 font-medium">Aucun enregistrement trouvé</td></tr>
                 ) : (
                   records.map(r => (
                     <tr key={r.id} className="group">
                       <td className="py-4">
                         <div className="flex items-center gap-3">
                           <div className="w-9 h-9 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center font-bold text-xs uppercase">
                             {r.studentName.charAt(0)}
                           </div>
                           <span className="font-bold text-slate-900">{r.studentName}</span>
                         </div>
                       </td>
                       <td className="py-4 text-sm text-slate-500">{new Date(r.timestamp).toLocaleString()}</td>
                       <td className="py-4">
                         <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-bold uppercase tracking-wider">Présent</span>
                       </td>
                       <td className="py-4 text-right">
                         <button className="p-2 text-slate-400 hover:text-indigo-600 transition-colors"><ChevronRight size={18} /></button>
                       </td>
                     </tr>
                   ))
                 )}
               </tbody>
             </table>
           </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'qr') {
    return (
      <div className="animate-slide-up space-y-6">
        <div className="flex items-center justify-between">
           <h2 className="text-2xl font-bold text-slate-900">Appel par QR Code</h2>
           <button onClick={() => setIsSessionActive(!isSessionActive)} className={`px-6 py-3 rounded-2xl font-bold flex items-center gap-2 transition-all ${isSessionActive ? 'bg-red-50 text-red-600' : 'bg-indigo-600 text-white shadow-lg shadow-indigo-200'}`}>
             {isSessionActive ? <><Square size={18} /> Arrêter</> : <><Play size={18} /> Lancer</>}
           </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 bg-white rounded-[32px] p-6 shadow-sm border border-slate-200 space-y-6">
            <h3 className="font-bold text-slate-900 flex items-center gap-2"><Settings size={18} className="text-indigo-600" /> Configuration</h3>
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Matière</label>
                <select value={selectedCourse} onChange={(e) => setSelectedCourse(e.target.value)} disabled={isSessionActive} className="w-full bg-slate-50 border-0 rounded-2xl p-4 font-bold text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500/20">
                  {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Salle / Lieu</label>
                <select value={selectedRoom} onChange={(e) => setSelectedRoom(e.target.value)} disabled={isSessionActive} className="w-full bg-slate-50 border-0 rounded-2xl p-4 font-bold text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500/20">
                  {rooms.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 flex flex-col">
            <div className={`flex-grow bg-white rounded-[32px] p-8 shadow-sm border border-slate-200 flex flex-col items-center justify-center min-h-[450px] relative overflow-hidden`}>
              {!isSessionActive ? (
                <div className="text-center space-y-4 opacity-40">
                  <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto"><QrCode size={40} /></div>
                  <p className="font-bold text-slate-900">Configurez et lancez la séance</p>
                </div>
              ) : (
                <div className="text-center w-full max-w-sm animate-slide-up">
                  <div className="inline-block p-4 bg-white rounded-[40px] shadow-2xl shadow-indigo-100 border border-slate-100 mb-8">
                    <QRCodeSVG value={qrToken} size={280} level="H" />
                    <div className="absolute top-8 right-8 w-12 h-12 bg-indigo-600 rounded-full flex items-center justify-center text-white border-4 border-white shadow-lg">
                      <RefreshCw size={22} className="animate-spin" style={{ animationDuration: '4s' }} />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-2xl font-black text-indigo-600 tracking-tight">Scannez Maintenant</h3>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 transition-all duration-1000" style={{ width: `${(timeLeft/15)*100}%` }}></div>
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-slate-400">
                      <span className="flex items-center gap-1 text-emerald-600"><ShieldCheck size={12} /> Sécurisé</span>
                      <span>Renouvellement dans {timeLeft}s</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Home View
  return (
    <div className="animate-slide-up space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 leading-none mb-2">Tableau de bord</h2>
          <p className="text-slate-500 font-medium">Bienvenue, {user.name}</p>
        </div>
        <button onClick={handleExport} className="flex items-center gap-2 bg-white px-5 py-3 rounded-2xl border border-slate-200 font-bold text-slate-600 hover:bg-slate-50 transition-all">
          <FileDown size={18} /> Exporter Stats
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center"><Users size={24} /></div>
            <span className="px-2 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-xs font-bold">+12%</span>
          </div>
          <div className="text-4xl font-black text-slate-900 mb-1">85%</div>
          <div className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Taux de Présence Moyen</div>
        </div>
        <div className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center"><Clock size={24} /></div>
          </div>
          <div className="text-4xl font-black text-slate-900 mb-1">3</div>
          <div className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Cours Aujourd'hui</div>
        </div>
        <div className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center"><TrendingUp size={24} className="rotate-180" /></div>
          </div>
          <div className="text-4xl font-black text-slate-900 mb-1">5</div>
          <div className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Absences Justifiées</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <div className="bg-white rounded-[32px] overflow-hidden border border-slate-200 shadow-sm">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
               <h3 className="font-bold text-slate-900">Cours en cours</h3>
               <span className="px-3 py-1 bg-emerald-500 text-white rounded-full text-[10px] font-bold animate-pulse">LIVE</span>
            </div>
            <div className="p-10 text-center space-y-6">
              <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-[32px] flex items-center justify-center mx-auto shadow-inner">
                <BrainCircuit size={40} />
              </div>
              <div>
                <h4 className="text-2xl font-black text-slate-900 tracking-tight">Développement Web - Grp A</h4>
                <p className="text-slate-500 font-medium">Salle 204 • 14:00 - 16:00</p>
              </div>
              <button onClick={() => setActiveTab('qr')} className="bg-indigo-600 text-white px-8 py-4 rounded-2xl font-bold shadow-xl shadow-indigo-100 hover:scale-[1.02] active:scale-95 transition-all">
                Lancer l'Appel QR
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
           <div className="bg-gradient-to-br from-indigo-700 to-indigo-900 rounded-[32px] p-8 text-white h-full flex flex-col shadow-xl shadow-indigo-200">
             <div className="flex items-center justify-between mb-8">
               <div className="flex items-center gap-3">
                 <BrainCircuit size={24} className="text-indigo-300" />
                 <h3 className="font-bold text-lg">IA Analytics</h3>
               </div>
               <button 
                 onClick={generateAIInsight}
                 disabled={isAnalyzing}
                 className="p-2 bg-white/10 rounded-xl hover:bg-white/20 transition-all"
               >
                 <RefreshCw size={20} className={isAnalyzing ? 'animate-spin' : ''} />
               </button>
             </div>
             
             <div className="flex-grow flex items-center justify-center text-center">
               {isAnalyzing ? (
                 <div className="space-y-4">
                   <div className="flex gap-1 justify-center">
                     <div className="w-2 h-2 bg-white rounded-full animate-bounce"></div>
                     <div className="w-2 h-2 bg-white rounded-full animate-bounce delay-75"></div>
                     <div className="w-2 h-2 bg-white rounded-full animate-bounce delay-150"></div>
                   </div>
                   <p className="text-sm font-bold text-indigo-200 uppercase tracking-widest">Analyse en cours...</p>
                 </div>
               ) : aiInsight ? (
                 <p className="text-lg font-medium italic text-indigo-50 leading-relaxed">"{aiInsight}"</p>
               ) : (
                 <p className="text-indigo-300 font-medium">Cliquez sur rafraîchir pour obtenir une analyse intelligente de vos présences.</p>
               )}
             </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default ProfessorDashboard;
