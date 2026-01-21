
import React, { useState, useRef, useEffect } from 'react';
import { AnalysisMethod } from './types';
import { getStructuredAnalysis } from './services/geminiService';
import { 
  Leaf, 
  Camera, 
  MessageSquare, 
  Search, 
  Sprout,
  Loader2,
  CheckCircle2,
  UserCheck,
  Zap,
  ChevronRight,
  ShieldCheck,
  Mountain,
  Heart,
  MessageCircle,
  ClipboardCheck,
  ArrowRightCircle
} from 'lucide-react';

export default function App() {
  const [method, setMethod] = useState<AnalysisMethod>(AnalysisMethod.IMAGE);
  const [description, setDescription] = useState('');
  
  const [soilType, setSoilType] = useState('');
  const [soilDrainage, setSoilDrainage] = useState('');
  const [soilGoal, setSoilGoal] = useState('');
  const [soilPh, setSoilPh] = useState('');
  const [soilTemp, setSoilTemp] = useState('');

  const [expertQuery, setExpertQuery] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState('');
  const [results, setResults] = useState<{
    plantHealth: string;
    quickSolutions: string;
    healthRating?: string;
    soilAnalysis?: string;
    expertConsultation?: string;
    actionSteps?: string[];
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const loadingIntervalRef = useRef<number | null>(null);

  const compressImage = (base64Str: string): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = base64Str;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_DIM = 720; // Slightly smaller for even faster loads
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_DIM) {
            height *= MAX_DIM / width;
            width = MAX_DIM;
          }
        } else {
          if (height > MAX_DIM) {
            width *= MAX_DIM / height;
            height = MAX_DIM;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.6)); // Lower quality for speed
      };
    });
  };

  const startLoadingStages = (stages: string[]) => {
    let current = 0;
    setLoadingStage(stages[current]);
    loadingIntervalRef.current = window.setInterval(() => {
      current = (current + 1) % stages.length;
      setLoadingStage(stages[current]);
    }, 2500);
  };

  const stopLoading = () => {
    setLoading(false);
    setLoadingStage('');
    if (loadingIntervalRef.current) {
      clearInterval(loadingIntervalRef.current);
      loadingIntervalRef.current = null;
    }
  };

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    element?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLoading(true);
      setLoadingStage('Optimizing Image...');
      const reader = new FileReader();
      reader.onloadend = async () => {
        const compressed = await compressImage(reader.result as string);
        setImage(compressed);
        stopLoading();
      };
      reader.readAsDataURL(file);
    }
  };

  const getRatingColor = (rating?: string) => {
    switch (rating?.toLowerCase()) {
      case 'healthy': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'fair': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'poor': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'critical': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const handlePlantAnalysis = async () => {
    if (loading) return;
    setLoading(true);
    startLoadingStages(['Scanning Symptoms...', 'Analyzing Health...', 'Generating Plan...']);
    
    try {
      let input = '';
      if (method === AnalysisMethod.IMAGE) input = "Analyze this plant image.";
      else if (method === AnalysisMethod.DESCRIPTION) input = description;
      else input = `Plant Image Provided. User Notes: ${description}`;

      const res = await getStructuredAnalysis(input, image || undefined);
      setResults(prev => ({ ...prev, ...res }));
    } catch (error) {
      alert("Error reaching expert service. Check connection.");
    } finally {
      stopLoading();
    }
  };

  const handleSoilAnalysis = async () => {
    if (loading) return;
    setLoading(true);
    startLoadingStages(['Testing Soil...', 'Checking Compatibility...', 'Finalizing Report...']);
    const combinedInput = `Target crop: ${soilGoal}. Soil: ${soilType}, Drainage: ${soilDrainage}. pH: ${soilPh}, Temp: ${soilTemp}. Analyze suitability.`;
    try {
      const res = await getStructuredAnalysis(combinedInput, image || undefined);
      setResults(prev => ({ ...prev, ...res }));
    } catch (error) {
      console.error(error);
    } finally {
      stopLoading();
    }
  };

  const handleExpertConsult = async () => {
    if (loading || !expertQuery) return;
    setLoading(true);
    startLoadingStages(['Consulting Experts...', 'Drafting Answer...']);
    try {
      const res = await getStructuredAnalysis(`Question: ${expertQuery}`, image || undefined);
      setResults(prev => ({ ...prev, ...res }));
    } catch (error) {
      console.error(error);
    } finally {
      stopLoading();
    }
  };

  useEffect(() => {
    return () => { if (loadingIntervalRef.current) clearInterval(loadingIntervalRef.current); };
  }, []);

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 font-sans">
      <aside className="w-full md:w-80 bg-white border-r border-slate-200 flex flex-col md:sticky md:top-0 md:h-screen z-20">
        <div className="p-6 border-b border-slate-100 flex items-center gap-3 bg-emerald-700">
          <Leaf className="text-white" size={28} />
          <h1 className="text-2xl font-black text-white tracking-tighter uppercase">PlantSense</h1>
        </div>

        <nav className="flex-1 p-6 space-y-4 overflow-y-auto">
          <div className="space-y-2">
            <button onClick={() => scrollToSection('plant-health')} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 transition-all">
              <Heart size={18} /> Health Check
            </button>
            <button onClick={() => scrollToSection('soil-health')} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 transition-all">
              <Mountain size={18} /> Soil Profile
            </button>
            <button onClick={() => scrollToSection('expert-consult')} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition-all">
              <UserCheck size={18} /> Expert Help
            </button>
          </div>

          <div className="h-px bg-slate-100 my-4" />

          <div>
            <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Analysis Mode</h2>
            <div className="space-y-2">
              {Object.values(AnalysisMethod).map((m) => (
                <button
                  key={m}
                  onClick={() => setMethod(m)}
                  className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
                    method === m 
                    ? 'bg-slate-900 text-white' 
                    : 'text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {m === AnalysisMethod.IMAGE && <Camera size={16} />}
                    {m === AnalysisMethod.DESCRIPTION && <MessageSquare size={16} />}
                    {m === AnalysisMethod.BOTH && <Search size={16} />}
                    {m.replace('Analyze by ', '')}
                  </div>
                  {method === m && <ChevronRight size={14} />}
                </button>
              ))}
            </div>
          </div>
        </nav>
      </aside>

      <main className="flex-1 overflow-y-auto p-4 md:p-12 space-y-20 scroll-smooth relative">
        {loading && (
          <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white/70 backdrop-blur-sm">
            <div className="bg-white p-8 rounded-[2rem] shadow-2xl border border-slate-100 flex flex-col items-center gap-4 text-center max-w-xs mx-4">
              <div className="w-16 h-16 bg-emerald-600 rounded-2xl flex items-center justify-center text-white shadow-lg animate-pulse">
                <Sprout size={32} />
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-black text-slate-900">{loadingStage}</h3>
                <p className="text-slate-400 text-xs font-medium italic">Optimizing for speed...</p>
              </div>
            </div>
          </div>
        )}

        <section id="plant-health" className="space-y-8">
          <div className="border-b-2 border-emerald-600 pb-4">
            <h2 className="text-4xl font-black text-slate-900 tracking-tight italic uppercase">Diagnostic Hub</h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="group relative h-64 border-2 border-dashed rounded-[2.5rem] transition-all flex flex-col items-center justify-center cursor-pointer overflow-hidden border-slate-200 hover:border-emerald-400 bg-white"
              >
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
                {image ? (
                  <img src={image} className="w-full h-full object-cover" alt="Plant" />
                ) : (
                  <div className="text-center space-y-2">
                    <Camera size={32} className="mx-auto text-slate-300" />
                    <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Tap to upload photo</p>
                  </div>
                )}
              </div>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe leaf color, spots, or growth patterns..."
                className="w-full p-6 rounded-[2rem] border border-slate-200 focus:border-emerald-500 outline-none h-32 bg-white font-medium text-sm shadow-sm"
              />
              <button 
                onClick={handlePlantAnalysis}
                disabled={loading}
                className="w-full py-4 bg-emerald-700 text-white rounded-xl font-black text-sm hover:bg-emerald-800 shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? <Loader2 className="animate-spin" size={18} /> : <Zap size={18} />}
                RUN DIAGNOSTIC
              </button>
            </div>

            <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-xl min-h-[300px] flex flex-col">
              <div className="flex items-center justify-between mb-4 border-b border-slate-50 pb-3">
                <h3 className="font-black text-slate-400 uppercase tracking-widest text-[10px]">Analysis Report</h3>
                {results?.healthRating && (
                  <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border tracking-widest ${getRatingColor(results.healthRating)}`}>
                    {results.healthRating}
                  </span>
                )}
              </div>
              <div className="flex-1 space-y-4 overflow-y-auto">
                {results?.plantHealth ? (
                  <>
                    <div className="p-4 bg-slate-50 rounded-xl">
                      <p className="text-slate-700 text-sm leading-relaxed font-medium">{results.plantHealth}</p>
                    </div>
                    <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                      <p className="text-emerald-900 text-xs font-bold leading-relaxed">{results.quickSolutions}</p>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full opacity-20 italic font-bold text-slate-400 py-10">
                     <Sprout size={40} className="mb-2" />
                     <p className="text-xs">Awaiting data...</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {results?.actionSteps && results.actionSteps.length > 0 && (
          <section id="action-plan" className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <h2 className="text-2xl font-black text-slate-800 tracking-tight uppercase italic border-b-2 border-slate-900 inline-block pb-1">Care Roadmap</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {results.actionSteps.map((step, index) => (
                <div key={index} className="bg-white p-4 rounded-2xl border border-slate-100 flex items-start gap-4 hover:border-emerald-300 transition-colors">
                  <div className="w-8 h-8 bg-slate-900 text-white rounded-lg flex items-center justify-center font-black text-sm shrink-0">
                    {index + 1}
                  </div>
                  <p className="text-slate-700 font-bold text-sm pt-1">{step}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <section id="soil-health" className="space-y-8">
          <div className="border-b-2 border-amber-500 pb-4">
            <h2 className="text-4xl font-black text-slate-900 tracking-tight italic uppercase">Soil Check</h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-xl space-y-4">
              <input type="text" value={soilGoal} onChange={(e) => setSoilGoal(e.target.value)} placeholder="Target crop? (e.g. Tomatoes)" className="w-full px-5 py-3 rounded-xl border-2 border-slate-50 bg-slate-50/50 outline-none focus:border-amber-400 text-sm font-medium" />
              <div className="grid grid-cols-2 gap-4">
                <input type="text" value={soilType} onChange={(e) => setSoilType(e.target.value)} placeholder="Soil Type (Clay/Sandy)" className="w-full px-5 py-3 rounded-xl border-2 border-slate-50 bg-slate-50/50 outline-none focus:border-amber-400 text-sm font-medium" />
                <input type="text" value={soilDrainage} onChange={(e) => setSoilDrainage(e.target.value)} placeholder="Drainage Speed" className="w-full px-5 py-3 rounded-xl border-2 border-slate-50 bg-slate-50/50 outline-none focus:border-amber-400 text-sm font-medium" />
              </div>
              <button onClick={handleSoilAnalysis} className="w-full py-4 bg-amber-500 text-slate-900 font-black text-sm rounded-xl hover:bg-amber-400 transition-all shadow-md">
                ANALYZE SOIL
              </button>
            </div>
            <div className="bg-slate-900 rounded-[2.5rem] p-6 text-white min-h-[200px] flex flex-col shadow-2xl">
              <h3 className="text-[10px] font-black text-amber-500 mb-4 uppercase tracking-widest flex items-center gap-2">
                 <Mountain size={14} /> Compatibility Report
              </h3>
              <p className="text-slate-300 font-medium text-xs leading-relaxed italic overflow-y-auto">
                 {results?.soilAnalysis || "Share your soil details for a suitability report."}
              </p>
            </div>
          </div>
        </section>

        <section id="expert-consult" className="space-y-8 pb-10">
          <div className="border-b-2 border-indigo-700 pb-4">
            <h2 className="text-4xl font-black text-slate-900 tracking-tight italic uppercase">Expert Desk</h2>
          </div>
          <div className="bg-white rounded-[2.5rem] p-8 md:p-10 border border-slate-100 shadow-2xl space-y-6">
            <textarea
              value={expertQuery}
              onChange={(e) => setExpertQuery(e.target.value)}
              placeholder="Ask a specific gardening question..."
              className="w-full p-6 rounded-2xl border border-slate-50 bg-slate-50 focus:border-indigo-700 outline-none text-slate-800 text-sm font-medium min-h-[120px]"
            />
            <button onClick={handleExpertConsult} disabled={loading || !expertQuery} className="w-full py-4 bg-indigo-700 text-white font-black text-sm rounded-xl hover:bg-indigo-800 shadow-xl flex items-center justify-center gap-2">
              <MessageCircle size={18} /> CONSULT EXPERT
            </button>
            {results?.expertConsultation && (
              <div className="mt-6 p-6 bg-indigo-50 rounded-2xl border-l-8 border-indigo-700 space-y-3">
                 <h4 className="text-xs font-black uppercase text-indigo-900 flex items-center gap-2 italic">
                   <UserCheck size={14} /> Professional Answer
                 </h4>
                 <p className="text-sm leading-relaxed font-medium text-slate-800 whitespace-pre-wrap">{results.expertConsultation}</p>
                 {results.actionSteps && (
                   <button onClick={() => scrollToSection('action-plan')} className="text-[10px] font-black text-indigo-700 uppercase tracking-widest flex items-center gap-1 hover:gap-2 transition-all mt-2">
                     View Care Plan <ArrowRightCircle size={12} />
                   </button>
                 )}
              </div>
            )}
          </div>
        </section>

        <footer className="text-center py-6 border-t border-slate-100">
          <p className="text-[9px] font-black tracking-[0.2em] text-slate-300 uppercase">PlantSense AI • Lightweight Health Assist</p>
        </footer>
      </main>
    </div>
  );
}
