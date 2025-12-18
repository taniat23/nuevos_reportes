
import React, { useState, useEffect, useMemo } from 'react';
import { FormInput, FormSelect } from './components/FormInput';
import { ReportPreview } from './components/ReportPreview';
import { ImageEditor } from './components/ImageEditor';
import { generateConclusion } from './services/geminiService';
import { ReportData, getInitialData, ReportType, ClinicSettings } from './types';
import { 
  Sparkles, Activity, FileText, Upload, Stethoscope, 
  LayoutGrid, Compass, UserCircle, Thermometer, 
  Search, Save, Trash2, History, PlusCircle, CheckCircle2,
  Info, DownloadCloud, Settings, X, Image as ImageIcon
} from 'lucide-react';

const HISTORY_KEY = 'ecoreport_history_v1';
const DRAFT_KEY = 'ecoreport_current_draft';
const CLINIC_KEY = 'ecoreport_clinic_settings';

const App: React.FC = () => {
  const [data, setData] = useState<ReportData>(() => {
    const draft = localStorage.getItem(DRAFT_KEY);
    const initial = getInitialData();
    const savedClinic = localStorage.getItem(CLINIC_KEY);
    if (savedClinic) initial.clinic = JSON.parse(savedClinic);
    return draft ? JSON.parse(draft) : initial;
  });

  const [history, setHistory] = useState<ReportData[]>(() => {
    const saved = localStorage.getItem(HISTORY_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [editingQueue, setEditingQueue] = useState<string[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Auto-guardado
  useEffect(() => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
  }, [data]);

  // Persistir cambios de clínica globales
  const updateClinicSettings = (settings: ClinicSettings) => {
    localStorage.setItem(CLINIC_KEY, JSON.stringify(settings));
    handleUpdate('clinic', settings);
  };

  // Cálculo IMC
  useEffect(() => {
    const w = parseFloat(data.weight);
    const h = parseFloat(data.height);
    if (w > 0 && h > 0) {
      const bmiVal = (w / Math.pow(h / 100, 2)).toFixed(1);
      if (data.bmi !== bmiVal) handleUpdate('bmi', bmiVal);
    }
  }, [data.weight, data.height]);

  // Cálculo EFW (Hadlock)
  useEffect(() => {
    if (data.reportType === 'OBSTETRICO_2DO_TRIMESTRE') {
      const { dbp, cc, ca, lf } = data.biometry;
      const d = parseFloat(dbp), c = parseFloat(cc), a = parseFloat(ca), l = parseFloat(lf);
      if (d && c && a && l) {
        const logBW = 1.3596 + (0.00061 * d * l) + (0.0424 * a) + (0.174 * l) + (0.031 * d) - (0.00386 * d * a);
        const weight = Math.round(Math.pow(10, logBW) * 0.1);
        if (weight > 0 && data.biometry.efw !== weight.toString()) {
          handleUpdate('biometry.efw', weight.toString());
        }
      }
    }
  }, [data.biometry]);

  const handleUpdate = (path: string, value: any) => {
    const keys = path.split('.');
    setData(prev => {
      let newData = { ...prev };
      let current: any = newData;
      for (let i = 0; i < keys.length - 1; i++) {
        current[keys[i]] = { ...current[keys[i]] };
        current = current[keys[i]];
      }
      current[keys[keys.length - 1]] = value;
      return newData;
    });
  };

  const saveToHistory = () => {
    const newHistory = [data, ...history.filter(h => h.id !== data.id)].slice(0, 100);
    setHistory(newHistory);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
    alert("Estudio archivado en el historial.");
  };

  const downloadPDF = () => {
    const element = document.getElementById('report-content');
    if (!element) return;
    const opt = {
      margin: 0,
      filename: `Eco_${data.patientName.replace(/\s+/g, '_')}_${data.date}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };
    // @ts-ignore
    html2pdf().set(opt).from(element).save();
  };

  const filteredHistory = useMemo(() => {
    return history.filter(h => 
      h.patientName.toLowerCase().includes(searchTerm.toLowerCase()) || 
      h.patientId.includes(searchTerm)
    );
  }, [history, searchTerm]);

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-100 font-sans text-slate-900">
      {editingQueue.length > 0 && (
        <ImageEditor 
          imageSrc={editingQueue[0]} 
          onSave={(img) => {
            handleUpdate('images', [...data.images, img]);
            setEditingQueue(prev => prev.slice(1));
          }} 
          onCancel={() => setEditingQueue(prev => prev.slice(1))} 
        />
      )}

      {/* MODAL AJUSTES CLÍNICA */}
      {showSettings && (
        <div className="fixed inset-0 z-[100] bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6 relative animate-in fade-in zoom-in duration-200">
            <button onClick={() => setShowSettings(false)} className="absolute top-4 right-4 p-2 hover:bg-slate-100 rounded-full transition-colors"><X size={20}/></button>
            <h2 className="text-xl font-black mb-1">Ajustes de Clínica</h2>
            <p className="text-xs text-slate-400 mb-6 uppercase tracking-widest font-bold">Personaliza tu cabecera</p>
            <div className="space-y-4">
              <FormInput label="Nombre de la Clínica" value={data.clinic.name} onChange={e => updateClinicSettings({...data.clinic, name: e.target.value})} />
              <FormInput label="Nombre del Médico" value={data.clinic.doctorName} onChange={e => updateClinicSettings({...data.clinic, doctorName: e.target.value})} />
              <FormInput label="Especialidad" value={data.clinic.specialty} onChange={e => updateClinicSettings({...data.clinic, specialty: e.target.value})} />
              <FormInput label="URL del Logo (Opcional)" value={data.clinic.logoUrl} onChange={e => updateClinicSettings({...data.clinic, logoUrl: e.target.value})} placeholder="https://ejemplo.com/logo.png" />
              <FormInput label="Dirección / Contacto" value={data.clinic.address} onChange={e => updateClinicSettings({...data.clinic, address: e.target.value})} />
            </div>
            <button onClick={() => setShowSettings(false)} className="w-full mt-6 py-3 bg-slate-900 text-white rounded-xl font-bold text-sm shadow-lg">Guardar y Cerrar</button>
          </div>
        </div>
      )}

      {/* SIDEBAR */}
      <aside className="w-full md:w-[460px] bg-white border-r border-slate-300 overflow-y-auto h-screen p-6 no-print shadow-xl relative z-10">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-700 rounded-xl text-white shadow-lg"><Stethoscope size={24} /></div>
            <div>
              <h1 className="text-xl font-black text-slate-900 leading-none tracking-tight">EcoReport</h1>
              <p className="text-[10px] text-blue-600 font-bold uppercase tracking-widest mt-1">Smart Medical Reporting</p>
            </div>
          </div>
          <div className="flex gap-1">
            <button onClick={() => setShowSettings(true)} className="p-2 text-slate-400 hover:text-slate-900 transition-all hover:rotate-45"><Settings size={20}/></button>
            <button onClick={() => setShowHistory(!showHistory)} className="p-2 text-slate-400 hover:text-blue-600 transition-all"><History size={20}/></button>
          </div>
        </div>

        {showHistory ? (
          <div className="space-y-4 animate-in slide-in-from-left duration-200">
            <div className="relative mb-4">
              <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
              <input type="text" placeholder="Buscar paciente..." className="w-full pl-10 pr-4 py-2 bg-slate-100 rounded-lg text-sm" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
            </div>
            <div className="space-y-2 max-h-[70vh] overflow-y-auto pr-2">
              {filteredHistory.map(h => (
                <div key={h.id} onClick={() => {setData(h); setShowHistory(false);}} className="p-3 bg-white border border-slate-200 rounded-lg cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all group relative">
                  <p className="font-bold text-sm text-slate-800 uppercase truncate pr-8">{h.patientName || 'Sin nombre'}</p>
                  <p className="text-[10px] text-slate-500">{h.date} • ID: {h.patientId}</p>
                  <button onClick={(e) => {e.stopPropagation(); setHistory(history.filter(x => x.id !== h.id));}} className="absolute right-2 top-3 p-1 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100"><Trash2 size={14} /></button>
                </div>
              ))}
            </div>
            <button onClick={() => setShowHistory(false)} className="w-full py-2 text-sm font-bold text-slate-400 uppercase">Volver al Editor</button>
          </div>
        ) : (
          <div className="space-y-6 pb-24">
            <nav className="flex gap-2 bg-slate-100 p-1 rounded-xl">
              {(['OBSTETRICO_2DO_TRIMESTRE', 'GINECOLOGICO'] as ReportType[]).map(type => (
                <button key={type} onClick={() => handleUpdate('reportType', type)} className={`flex-1 py-2 px-3 rounded-lg text-[10px] font-bold transition-all ${data.reportType === type ? 'bg-white shadow-sm text-blue-700' : 'text-slate-500 hover:bg-white/50'}`}>
                  {type.includes('OBSTETRICO') ? 'OBSTÉTRICO' : 'GINECOLÓGICO'}
                </button>
              ))}
            </nav>

            {/* SECCIÓN: PACIENTE */}
            <section className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-4 shadow-sm">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-2"><UserCircle size={14} /> Paciente</h3>
              <FormInput label="Nombre de la Paciente" value={data.patientName} onChange={e => handleUpdate('patientName', e.target.value)} />
              <div className="grid grid-cols-2 gap-3">
                <FormInput label="ID / Cédula" value={data.patientId} onChange={e => handleUpdate('patientId', e.target.value)} />
                <FormInput label="F. Nacimiento" type="date" value={data.birthDate} onChange={e => handleUpdate('birthDate', e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <FormInput label="Edad" type="number" value={data.patientAge} onChange={e => handleUpdate('patientAge', e.target.value)} />
                <FormInput label="F.U.M." type="date" value={data.lastPeriod} onChange={e => handleUpdate('lastPeriod', e.target.value)} />
              </div>
              
              <div className="bg-blue-50/50 p-3 rounded-lg border border-blue-100 grid grid-cols-3 gap-2">
                <FormInput label="Peso (kg)" type="number" step="0.1" value={data.weight} onChange={e => handleUpdate('weight', e.target.value)} />
                <FormInput label="Talla (cm)" type="number" value={data.height} onChange={e => handleUpdate('height', e.target.value)} />
                <FormInput label="IMC" value={data.bmi} readOnly className="bg-transparent font-bold text-blue-700" />
              </div>
            </section>

            {data.reportType === 'OBSTETRICO_2DO_TRIMESTRE' ? (
              <>
                <section className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
                  <h3 className="text-[10px] font-black text-blue-600 uppercase tracking-widest flex items-center gap-2 mb-2"><LayoutGrid size={14} /> Biometría (Hadlock)</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <FormInput label="DBP (mm)" type="number" value={data.biometry.dbp} onChange={e => handleUpdate('biometry.dbp', e.target.value)} />
                    <FormInput label="CC (mm)" type="number" value={data.biometry.cc} onChange={e => handleUpdate('biometry.cc', e.target.value)} />
                    <FormInput label="CA (mm)" type="number" value={data.biometry.ca} onChange={e => handleUpdate('biometry.ca', e.target.value)} />
                    <FormInput label="LF (mm)" type="number" value={data.biometry.lf} onChange={e => handleUpdate('biometry.lf', e.target.value)} />
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-2 border-t">
                    <FormInput label="FCF (lpm)" type="number" value={data.biometry.fhr} onChange={e => handleUpdate('biometry.fhr', e.target.value)} />
                    <FormInput label="EG (Semanas)" type="number" step="0.1" value={data.gaByUS} onChange={e => handleUpdate('gaByUS', e.target.value)} />
                  </div>
                </section>

                <section className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
                  <h3 className="text-[10px] font-black text-green-600 uppercase tracking-widest flex items-center gap-2 mb-2"><CheckCircle2 size={14} /> Cribado Anatómico</h3>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                    {Object.keys(data.anatomy).map(key => (
                      <FormSelect key={key} label={key.charAt(0).toUpperCase() + key.slice(1)} options={['Normal', 'Visualizado', 'No vis.', 'Alterado']} value={(data.anatomy as any)[key]} onChange={e => handleUpdate(`anatomy.${key}`, e.target.value)} />
                    ))}
                  </div>
                </section>
              </>
            ) : (
              <section className="bg-rose-50/30 p-5 rounded-xl border border-rose-100 shadow-sm space-y-4">
                <h3 className="text-[10px] font-black text-rose-600 uppercase tracking-widest flex items-center gap-2 mb-2"><Activity size={14} /> Ginecología</h3>
                <FormInput label="Grosor Endometrio (mm)" type="number" step="0.1" value={data.uterus.endometrium} onChange={e => handleUpdate('uterus.endometrium', e.target.value)} />
                <FormSelect label="Posición Uterina" options={['AVF', 'RVF', 'Intermedio', 'Lateralizado']} value={data.uterus.position} onChange={e => handleUpdate('uterus.position', e.target.value)} />
                <FormInput label="Descripción Miometrio" value={data.uterus.myometrium} onChange={e => handleUpdate('uterus.myometrium', e.target.value)} placeholder="Ej: Homogéneo, sin lesiones focalizadas." />
              </section>
            )}

            <div className="flex flex-col gap-3">
              <label className="flex flex-col items-center justify-center w-full h-20 border-2 border-dashed border-slate-200 rounded-xl cursor-pointer hover:bg-white hover:border-blue-400 transition-all bg-slate-50/50">
                <ImageIcon className="text-slate-300" size={20} />
                <span className="text-[10px] font-bold text-slate-400 uppercase mt-1">Añadir Capturas</span>
                <input type="file" className="hidden" multiple accept="image/*" onChange={(e) => {
                  if (e.target.files) {
                    Array.from(e.target.files).forEach(file => {
                      const reader = new FileReader();
                      reader.onloadend = () => setEditingQueue(prev => [...prev, reader.result as string]);
                      reader.readAsDataURL(file);
                    });
                  }
                }} />
              </label>
              
              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => setData(getInitialData())} className="py-3 bg-slate-200 text-slate-700 rounded-xl font-bold text-xs hover:bg-slate-300 transition-all">NUEVO</button>
                <button onClick={saveToHistory} className="py-3 bg-green-600 text-white rounded-xl font-bold text-xs hover:bg-green-700 shadow-lg transition-all flex items-center justify-center gap-2"><Save size={14}/> GUARDAR</button>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* ÁREA DE PREVIEW */}
      <main className="flex-1 p-10 flex justify-center items-start overflow-y-auto h-screen bg-slate-200/50 custom-scrollbar">
        <div className="fixed bottom-10 right-10 flex flex-col gap-4 z-50 no-print">
          <button onClick={async () => {setIsGenerating(true); handleUpdate('conclusion', await generateConclusion(data)); setIsGenerating(false);}} disabled={isGenerating} className="flex items-center gap-3 bg-blue-700 text-white px-8 py-4 rounded-full shadow-2xl hover:scale-105 active:scale-95 transition-all disabled:opacity-50 font-bold group">
            <Sparkles size={20} className={isGenerating ? 'animate-spin' : 'group-hover:rotate-12 transition-transform'} />
            <span>{isGenerating ? 'Analizando...' : 'Conclusión con IA'}</span>
          </button>
          
          <div className="flex gap-3 justify-end">
            <button onClick={downloadPDF} className="bg-medical-600 text-white p-4 rounded-full shadow-xl hover:bg-medical-700 hover:scale-110 transition-all group relative">
              <DownloadCloud size={24} />
              <span className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">Bajar PDF</span>
            </button>
            <button onClick={() => window.print()} className="bg-slate-900 text-white p-4 rounded-full shadow-xl hover:bg-black hover:scale-110 transition-all group relative">
              <FileText size={24} />
              <span className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">Imprimir</span>
            </button>
          </div>
        </div>
        
        <div className="shadow-2xl bg-white origin-top mb-10 border border-slate-300 rounded-sm">
          <ReportPreview data={data} />
        </div>
      </main>
    </div>
  );
};

export default App;
