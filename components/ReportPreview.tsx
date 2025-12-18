
import React from 'react';
import { ReportData } from '../types';

interface ReportPreviewProps {
  data: ReportData;
}

export const ReportPreview: React.FC<ReportPreviewProps> = ({ data }) => {
  const isObstetric = data.reportType === 'OBSTETRICO_2DO_TRIMESTRE';

  return (
    <div id="report-content" className="report-preview bg-white text-black mx-auto font-sans"
         style={{ width: '210mm', minHeight: '297mm', padding: '15mm', boxSizing: 'border-box' }}>
      
      {/* HEADER DINÁMICO */}
      <header className="flex justify-between items-start border-b-2 border-slate-900 pb-4 mb-6">
        <div className="flex gap-4 items-center">
          {data.clinic.logoUrl ? (
            <img src={data.clinic.logoUrl} alt="Logo" className="w-20 h-20 object-contain rounded border border-slate-200" />
          ) : (
            <div className="w-16 h-16 bg-slate-100 flex items-center justify-center rounded border border-slate-300 font-black text-slate-400 text-[10px] text-center p-1 uppercase">
              Logo Clínica
            </div>
          )}
          <div>
            <h1 className="text-xl font-black text-slate-900 uppercase tracking-tight">{data.clinic.name}</h1>
            <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">{data.clinic.specialty}</p>
            <p className="text-[8px] text-slate-400 uppercase mt-1">{data.clinic.address}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[9px] font-black text-slate-400 uppercase mb-1">Fecha de Estudio</p>
          <p className="text-sm font-bold">{data.date}</p>
          <p className="text-[8px] text-slate-500 mt-2 font-bold uppercase italic">ID de Reporte: {data.id.slice(0,8)}</p>
        </div>
      </header>

      {/* BLOQUE PACIENTE */}
      <section className="mb-6 bg-slate-50 border border-slate-200 rounded-lg overflow-hidden">
        <div className="bg-slate-200 px-3 py-1 text-[8px] font-black uppercase tracking-widest border-b border-slate-300">Perfil de la Paciente y Somatometría</div>
        <div className="p-3 grid grid-cols-4 gap-y-3 gap-x-6">
          <div className="col-span-2">
            <label className="text-[7px] font-black text-slate-400 uppercase tracking-tighter">Nombre Completo</label>
            <p className="text-[11px] font-black uppercase truncate">{data.patientName || '_________________________'}</p>
          </div>
          <div>
            <label className="text-[7px] font-black text-slate-400 uppercase tracking-tighter">Identificación</label>
            <p className="text-[10px] font-bold">{data.patientId || '---'}</p>
          </div>
          <div>
            <label className="text-[7px] font-black text-slate-400 uppercase tracking-tighter">Edad / F. Nacimiento</label>
            <p className="text-[10px] font-bold">{data.patientAge}A ({data.birthDate || '---'})</p>
          </div>

          <div className="col-span-4 grid grid-cols-5 gap-4 border-t border-slate-200 pt-2 mt-1">
            <div>
              <label className="text-[7px] font-black text-slate-400 uppercase tracking-tighter">F.U.M.</label>
              <p className="text-[10px] font-bold">{data.lastPeriod || '---'}</p>
            </div>
            <div>
              <label className="text-[7px] font-black text-slate-400 uppercase tracking-tighter">G / P / A / C</label>
              <p className="text-[10px] font-bold uppercase">{data.parity || '---'}</p>
            </div>
            <div>
              <label className="text-[7px] font-black text-slate-400 uppercase tracking-tighter">Concepción</label>
              <p className="text-[10px] font-bold uppercase">{data.conceptionMethod}</p>
            </div>
            <div>
              <label className="text-[7px] font-black text-slate-400 uppercase tracking-tighter">Peso / Talla</label>
              <p className="text-[10px] font-bold">{data.weight}kg / {data.height}cm</p>
            </div>
            <div>
              <label className="text-[7px] font-black text-slate-400 uppercase tracking-tighter">IMC (Basal)</label>
              <p className="text-[10px] font-black text-blue-700">{data.bmi}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="text-center mb-6">
        <h2 className="text-[13px] font-black uppercase tracking-[0.2em] border-b-2 border-slate-900 inline-block pb-1">
          {isObstetric ? 'Reporte Ultrasonográfico Obstétrico Nivel II' : 'Reporte Ultrasonográfico Ginecológico Vaginal'}
        </h2>
      </div>

      <div className="space-y-5 text-[11px] leading-snug">
        {isObstetric ? (
          <>
            <section>
              <h3 className="text-[9px] font-black uppercase text-slate-500 mb-2 tracking-widest border-b pb-1">Biometría y Vitalidad Fetal</h3>
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-[8px] font-black text-slate-600 uppercase">
                    <th className="border p-1.5 text-left">Parámetro</th>
                    <th className="border p-1.5 text-center">Medida (mm)</th>
                    <th className="border p-1.5 text-center">Referencia</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { l: 'Diámetro Biparietal (DBP)', v: data.biometry.dbp },
                    { l: 'Circunferencia Cefálica (CC)', v: data.biometry.cc },
                    { l: 'Circunferencia Abdominal (CA)', v: data.biometry.ca },
                    { l: 'Longitud de Fémur (LF)', v: data.biometry.lf }
                  ].map(r => (
                    <tr key={r.l}>
                      <td className="border p-1.5 font-medium">{r.l}</td>
                      <td className="border p-1.5 text-center font-bold text-[13px]">{r.v || '--'}</td>
                      <td className="border p-1.5 text-center text-slate-400 italic">Hadlock Chart</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            <div className="grid grid-cols-2 gap-4">
              <div className="border border-slate-200 p-2 rounded bg-slate-50 flex justify-between items-center">
                <span className="text-[8px] font-black uppercase text-slate-400">Peso Fetal Estimado (EFW):</span>
                <span className="text-[14px] font-black">{data.biometry.efw} g</span>
              </div>
              <div className="border border-slate-200 p-2 rounded bg-slate-50 flex justify-between items-center">
                <span className="text-[8px] font-black uppercase text-slate-400">FCF:</span>
                <span className="text-[14px] font-black">{data.biometry.fhr} lpm</span>
              </div>
            </div>

            <div className="bg-blue-50 border-l-4 border-blue-900 p-3 flex justify-between items-center rounded">
              <span className="text-[9px] font-black uppercase text-blue-900 tracking-widest">Edad Gestacional Sugerida (US):</span>
              <span className="text-lg font-black">{data.gaByUS || '---'} Semanas</span>
            </div>

            <section className="grid grid-cols-2 gap-6 pt-1">
              <div className="border border-slate-100 p-2.5 rounded-lg">
                <h4 className="text-[8px] font-black uppercase text-slate-500 mb-1.5 tracking-widest border-b pb-1">Evaluación Anatómica</h4>
                <div className="grid grid-cols-1 gap-0.5">
                  {Object.entries(data.anatomy).map(([k, v]) => (
                    <div key={k} className="flex justify-between border-b border-slate-50 capitalize py-0.5">
                      <span className="text-slate-500 text-[10px]">{k}:</span> <span className="font-bold text-[10px]">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="border border-slate-100 p-2.5 rounded-lg space-y-2">
                <h4 className="text-[8px] font-black uppercase text-slate-500 mb-1.5 tracking-widest border-b pb-1">Entorno y Anexos</h4>
                <p className="flex justify-between border-b border-slate-50"><span>Placenta:</span> <span className="font-bold uppercase">{data.placenta.location} (G-{data.placenta.grade})</span></p>
                <p className="flex justify-between border-b border-slate-50"><span>Líq. Amniótico:</span> <span className="font-bold">{data.amnioticFluid}</span></p>
                <p className="flex justify-between border-b border-slate-50"><span>Presentación:</span> <span className="font-bold uppercase">{data.presentation}</span></p>
              </div>
            </section>
          </>
        ) : (
          <section className="space-y-4">
            <h3 className="text-[9px] font-black uppercase text-slate-500 tracking-widest border-b pb-1">Hallazgos Ginecológicos</h3>
            <div className="text-[11px] grid grid-cols-1 gap-4 bg-slate-50 p-4 rounded border">
              <p className="flex justify-between"><strong>Posición del Útero:</strong> <span>{data.uterus.position}</span></p>
              <p className="flex justify-between"><strong>Línea Endometrial:</strong> <span>{data.uterus.endometrium} mm</span></p>
              <p className="pt-2 border-t mt-2"><strong>Evaluación de Miometrio/Anexos:</strong><br/><span className="italic mt-1 block">{data.uterus.myometrium || 'Sin hallazgos patológicos.'}</span></p>
            </div>
          </section>
        )}

        <section className="mt-6 break-inside-avoid">
          <div className="bg-slate-900 text-white px-3 py-1.5 text-[9px] font-black uppercase tracking-widest rounded-t">
            Conclusión e Impresión Diagnóstica
          </div>
          <div className="border-2 border-slate-900 p-4 rounded-b text-[12px] font-bold leading-relaxed text-slate-800 bg-slate-50/50 whitespace-pre-wrap italic shadow-inner">
            {data.conclusion || 'Análisis clínico asistido por IA en espera de datos...'}
          </div>
        </section>

        {/* IMÁGENES */}
        {data.images.length > 0 && (
          <section className="pt-6 flex flex-wrap gap-2 justify-center border-t border-slate-100 page-break-before">
            {data.images.map((img, i) => (
              <div key={i} className="h-32 w-48 bg-black rounded shadow-sm overflow-hidden border border-slate-300">
                <img src={img} className="h-full w-full object-contain" alt="Eco Capture" />
              </div>
            ))}
          </section>
        )}
      </div>

      <footer className="mt-auto pt-10 flex justify-between items-end border-t border-slate-100">
        <div className="text-[6px] text-slate-400 uppercase">
          Generado vía EcoReport Clinic System • Versión Profesional 2025
        </div>
        <div className="text-center w-64">
          <div className="h-[1px] bg-slate-900 mb-1"></div>
          <p className="text-[10px] font-black uppercase tracking-tight">{data.clinic.doctorName}</p>
          <p className="text-[7px] text-slate-500 uppercase italic">{data.clinic.specialty}</p>
        </div>
      </footer>
    </div>
  );
};
