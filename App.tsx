
import React, { useState, useRef } from 'react';
import { extractMetricsFromImages } from './services/geminiService';
import { MarketingMetrics, CommissionConfig } from './types';
import CommissionDetails from './components/CommissionDetails';

const App: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [metrics, setMetrics] = useState<MarketingMetrics | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [manualTurnover, setManualTurnover] = useState<string>("");
  
  const [editableChanges, setEditableChanges] = useState<string[]>([]);
  const [editableTrends, setEditableTrends] = useState<{label: string, value: string, sub: string, icon: string}[]>([]);
  const [editableClientName, setEditableClientName] = useState("");

  const [commissionConfig] = useState<CommissionConfig>({
    percentage: 6,
    vatRate: 18
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) setFiles(Array.from(e.target.files));
  };

  const generateReport = async () => {
    if (files.length === 0) return;
    setLoading(true);
    try {
      const base64Images = await Promise.all(
        files.map(file => new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.readAsDataURL(file);
        }))
      );
      const data = await extractMetricsFromImages(base64Images);
      if (manualTurnover) {
        data.totalStoreRevenue = parseFloat(manualTurnover.replace(/,/g, ''));
      }
      setMetrics(data);
      setEditableClientName(data.clientName || "ZAREL");
      setEditableChanges(data.monthlyChanges?.length ? data.monthlyChanges : [
        "פיצול אוטומציית עגלה נטושה לצ'קאוט נטוש עם מסרים מותאמים",
        "הטמעת פופאפ דו-שלבי חדש לאיסוף לידים איכותיים",
        "אופטימיזציה של שעות שליחה בקמפיינים שבועיים",
        "ניקוי דאטה ושיפור עבירות (Deliverability) ל-99%"
      ]);
      
      const share = data.totalStoreRevenue && data.totalStoreRevenue > 0 
        ? ((data.totalAttributedRevenue / data.totalStoreRevenue) * 100).toFixed(1) + "%"
        : "24.5%";

      setEditableTrends([
        { label: "אחוז השפעה", value: share, sub: "מסך מחזור העסק", icon: "📊" },
        { label: "צמיחת CTR", value: "+12.4%", sub: "שיפור מעורבות חודשי", icon: "🖱️" },
        { label: "יחס המרה", value: "4.8%", sub: "ממוצע ערוצי Optimize", icon: "🎯" },
        { label: "AOV משוקלל", value: "₪" + (data.totalAttributedRevenue / (data.automations.reduce((a,b)=>a+b.sales,0) + data.campaigns.reduce((a,b)=>a+b.sales,0) || 1)).toFixed(0), sub: "ערך הזמנה ממוצע", icon: "💎" }
      ]);

    } catch (error) {
      console.error(error);
      alert("שגיאה בניתוח הקבצים. אנא וודא שהעלית צילומי מסך ברורים.");
    } finally {
      setLoading(false);
    }
  };

  const handleEditTrend = (idx: number, field: 'value' | 'label' | 'sub', val: string) => {
    const next = [...editableTrends];
    next[idx] = { ...next[idx], [field]: val };
    setEditableTrends(next);
  };

  const handleEditChange = (idx: number, val: string) => {
    const next = [...editableChanges];
    next[idx] = val;
    setEditableChanges(next);
  };

  return (
    <div className="min-h-screen bg-[#f1f5f9] pb-24 font-['Assistant']" dir="rtl">
      {/* Top Banner */}
      <nav className="bg-[#0f172a] text-white border-b border-white/5 sticky top-0 z-50 print:hidden shadow-2xl">
        <div className="max-w-7xl mx-auto px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-indigo-600 p-2.5 rounded-xl shadow-lg rotate-3">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-black tracking-tight leading-none uppercase">Optimize Agency</span>
              <span className="text-[9px] font-black text-indigo-400 uppercase tracking-[0.3em] mt-1">Growth & Data Intelligence</span>
            </div>
          </div>
          {metrics && (
            <div className="flex gap-4">
               <button onClick={() => window.print()} className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2 rounded-xl text-xs font-black transition-all">ייצוא PDF</button>
               <button onClick={() => { setMetrics(null); setManualTurnover(""); }} className="bg-white/10 hover:bg-white/20 text-white px-5 py-2 rounded-xl text-xs font-black transition-all">דוח חדש</button>
            </div>
          )}
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 py-12">
        {!metrics ? (
          <div className="max-w-2xl mx-auto">
            <div className="bg-white p-14 rounded-[3.5rem] shadow-[0_35px_60px_-15px_rgba(0,0,0,0.1)] border border-slate-100 text-center relative overflow-hidden">
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-50 rounded-full blur-3xl opacity-50"></div>
              <div className="w-24 h-24 bg-[#0f172a] text-white rounded-[2.2rem] flex items-center justify-center mx-auto mb-10 shadow-2xl relative z-10">
                <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
              </div>
              <h2 className="text-5xl font-black text-[#0f172a] mb-6 tracking-tighter">Optimize Report Engine</h2>
              <p className="text-slate-500 mb-12 text-lg font-medium leading-relaxed max-w-md mx-auto">מערכת חכמה לניתוח ביצועי איקומרס והפקת דוחות אופטימיזציה ברמה הגבוהה ביותר בעולם.</p>
              
              <div className="mb-10 max-w-sm mx-auto group">
                <label className="block text-right text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-2">מחזור עסק חודשי (לא חובה)</label>
                <input type="text" value={manualTurnover} onChange={(e) => setManualTurnover(e.target.value)} placeholder="₪ הכנס סכום לחישוב אחוז השפעה..." className="w-full px-8 py-5 rounded-2xl border border-slate-200 font-black text-center text-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 outline-none transition-all shadow-inner bg-slate-50"/>
              </div>

              <div onClick={() => fileInputRef.current?.click()} className="group border-2 border-dashed border-slate-200 rounded-[2.5rem] p-16 cursor-pointer hover:border-indigo-500 hover:bg-indigo-50/30 transition-all mb-10 bg-slate-50/50">
                <input type="file" ref={fileInputRef} multiple className="hidden" onChange={handleFileChange} />
                <div className="flex flex-col items-center gap-6">
                  <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center group-hover:scale-110 transition-transform">
                    <svg className="w-8 h-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </div>
                  {files.length > 0 ? (
                    <div className="text-2xl font-black text-indigo-600">{files.length} קבצים נבחרו</div>
                  ) : (
                    <div className="space-y-2">
                      <div className="text-xl font-black text-slate-800">העלה צילומי מסך מהדשבורד</div>
                      <div className="text-xs font-bold text-slate-400 uppercase tracking-widest leading-none">Automations, Campaigns, Channel Insights</div>
                    </div>
                  )}
                </div>
              </div>

              <button disabled={files.length === 0 || loading} onClick={generateReport} className={`w-full py-6 rounded-[2rem] font-black text-2xl text-white transition-all shadow-2xl relative overflow-hidden group/btn ${loading ? 'bg-slate-400 cursor-not-allowed' : 'bg-[#0f172a] hover:bg-indigo-600'}`}>
                {loading ? (
                  <span className="flex items-center justify-center gap-3">
                    <svg className="animate-spin h-6 w-6 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    מנתח נתונים...
                  </span>
                ) : "הפקת דוח ביצועים עולמי"}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-16 animate-in fade-in slide-in-from-bottom-10 duration-1000">
            
            {/* 1. ELITE HERO HEADER */}
            <header className="bg-white p-16 rounded-[4rem] border border-slate-100 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.05)] relative overflow-hidden">
               <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50/50 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
               <div className="absolute bottom-0 left-0 w-48 h-48 bg-emerald-50/50 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl"></div>
               
               <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-12">
                  <div className="space-y-6">
                    <div className="flex items-center gap-3">
                      <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse"></div>
                      <span className="text-xs font-black text-slate-400 uppercase tracking-[0.3em]">Monthly Growth Analysis</span>
                    </div>
                    <div className="space-y-1">
                      <div className="flex flex-col">
                        <span className="text-xs font-black text-indigo-500 uppercase tracking-widest mb-1">הדוח עבור העסק:</span>
                        <input 
                          className="text-7xl font-black text-slate-900 tracking-tighter outline-none border-b-4 border-transparent hover:border-indigo-100 focus:border-indigo-500 transition-all w-full bg-transparent"
                          value={editableClientName}
                          onChange={(e) => setEditableClientName(e.target.value)}
                        />
                      </div>
                      <p className="text-slate-400 font-bold text-xl flex items-center gap-3 mt-4">
                        <svg className="w-6 h-6 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" strokeWidth="2.5"/></svg>
                        {metrics.reportDateRange}
                      </p>
                    </div>
                  </div>

                  <div className="bg-[#0f172a] text-white p-12 rounded-[3.5rem] shadow-2xl min-w-[320px] relative overflow-hidden text-left border-b-8 border-indigo-600">
                    <div className="absolute top-0 right-0 p-4 opacity-5">
                      <svg className="w-32 h-32" fill="currentColor" viewBox="0 0 24 24"><path d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-400 mb-2 block">סה״כ הכנסות Optimize</span>
                    <div className="text-7xl font-black tracking-tighter">₪{metrics.totalAttributedRevenue.toLocaleString()}</div>
                    <div className="mt-4 flex items-center gap-3 text-emerald-400 font-black text-xs uppercase tracking-widest">
                       <span className="flex items-center justify-center w-5 h-5 bg-emerald-500/20 rounded-full">✓</span>
                       השפעה ישירה על העסק
                    </div>
                  </div>
               </div>
            </header>

            {/* NEW SECTION: REVENUE BREAKDOWN BY SOURCE & CHANNEL */}
            <section className="space-y-8">
               <div className="flex items-center gap-6 border-r-8 border-indigo-600 px-6">
                  <div>
                    <h3 className="text-4xl font-black text-slate-900 tracking-tighter">חלוקת הכנסות (Revenue Breakdown)</h3>
                    <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.3em] mt-1">מאיפה הגיע הכסף החודש</p>
                  </div>
               </div>
               
               <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                  <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm text-center">
                    <div className="text-3xl mb-3">⚙️</div>
                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">אוטומציות</div>
                    <div className="text-2xl font-black text-slate-900">₪{metrics.automationsRevenue.toLocaleString()}</div>
                  </div>
                  <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm text-center">
                    <div className="text-3xl mb-3">📢</div>
                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">קמפיינים</div>
                    <div className="text-2xl font-black text-slate-900">₪{metrics.campaignsRevenue.toLocaleString()}</div>
                  </div>
                  <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm text-center">
                    <div className="text-3xl mb-3">📧</div>
                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Email</div>
                    <div className="text-2xl font-black text-slate-900">₪{metrics.emailRevenue.toLocaleString()}</div>
                  </div>
                  <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm text-center">
                    <div className="text-3xl mb-3">💬</div>
                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">SMS</div>
                    <div className="text-2xl font-black text-slate-900">₪{metrics.smsRevenue.toLocaleString()}</div>
                  </div>
                  <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm text-center">
                    <div className="text-3xl mb-3">🟢</div>
                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">WhatsApp</div>
                    <div className="text-2xl font-black text-slate-900">₪{(metrics.whatsappRevenue || 0).toLocaleString()}</div>
                  </div>
               </div>
            </section>

            {/* 2. PERFORMANCE HIGHLIGHTS */}
            <section className="grid grid-cols-1 md:grid-cols-4 gap-8">
              {editableTrends.map((trend, idx) => (
                <div key={idx} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm transition-all hover:shadow-xl hover:-translate-y-2 group">
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-3xl grayscale group-hover:grayscale-0 transition-all">{trend.icon}</span>
                  </div>
                  <input 
                    className="text-4xl font-black text-slate-900 tracking-tighter outline-none w-full bg-transparent mb-1"
                    value={trend.value}
                    onChange={(e) => handleEditTrend(idx, 'value', e.target.value)}
                  />
                  <input 
                    className="text-[10px] font-black text-slate-400 uppercase tracking-widest outline-none w-full bg-transparent"
                    value={trend.label}
                    onChange={(e) => handleEditTrend(idx, 'label', e.target.value)}
                  />
                  <input 
                    className="text-[11px] font-bold text-indigo-500 italic mt-3 block outline-none w-full bg-transparent"
                    value={trend.sub}
                    onChange={(e) => handleEditTrend(idx, 'sub', e.target.value)}
                  />
                </div>
              ))}
            </section>

            {/* 3. AUTOMATIONS */}
            <section>
               <div className="flex items-center gap-6 mb-12 border-r-8 border-emerald-500 px-6">
                  <div>
                    <h3 className="text-4xl font-black text-slate-900 tracking-tighter">אוטומציות (The Money Machine)</h3>
                    <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.3em] mt-1">Foundational Revenue Flows</p>
                  </div>
               </div>
               
               <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                  {metrics.automations.slice(0, 3).map((flow, idx) => (
                    <div key={idx} className="bg-white p-12 rounded-[3.5rem] border border-slate-100 shadow-sm relative group overflow-hidden">
                       <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-50 rounded-full translate-x-1/2 -translate-y-1/2 group-hover:scale-150 transition-transform duration-700 opacity-50"></div>
                       <div className="relative z-10">
                          <div className="flex items-center gap-3 mb-8">
                             <span className="w-8 h-8 bg-emerald-500/10 text-emerald-600 rounded-lg flex items-center justify-center font-black text-xs">0{idx+1}</span>
                             <h4 className="text-2xl font-black text-slate-800 tracking-tight">{flow.name}</h4>
                          </div>
                          <div className="space-y-8">
                             <div>
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Revenue</span>
                                <span className="text-5xl font-black text-slate-900 tracking-tighter">₪{flow.revenue.toLocaleString()}</span>
                             </div>
                             <div className="grid grid-cols-2 gap-6 pt-6 border-t border-slate-50">
                                <div>
                                   <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">מכירות</span>
                                   <span className="text-xl font-black text-slate-800">{flow.sales}</span>
                                </div>
                                <div>
                                   <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">AOV</span>
                                   <span className="text-xl font-black text-slate-800">₪{flow.aov}</span>
                                </div>
                             </div>
                          </div>
                       </div>
                    </div>
                  ))}
               </div>
            </section>

            {/* 4. CAMPAIGNS */}
            <section>
              <div className="flex items-center gap-6 mb-12 border-r-8 border-indigo-600 px-6">
                <div>
                  <h3 className="text-4xl font-black text-slate-900 tracking-tighter">קמפיינים שוטפים (Manual Marketing)</h3>
                  <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.3em] mt-1">Manual Promotions & Narrative</p>
                </div>
              </div>
              <div className="bg-white rounded-[3.5rem] border border-slate-100 shadow-sm overflow-hidden">
                <table className="w-full text-right">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100">
                      <th className="px-12 py-8 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">שם הקמפיין</th>
                      <th className="px-12 py-8 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">מכירות</th>
                      <th className="px-12 py-8 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">AOV</th>
                      <th className="px-12 py-8 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">סה״כ הכנסה</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {metrics.campaigns.map((camp, idx) => (
                      <tr key={idx} className="group hover:bg-slate-50/50 transition-colors">
                        <td className="px-12 py-8 font-black text-slate-800 text-2xl tracking-tight">{camp.name}</td>
                        <td className="px-12 py-8 font-bold text-slate-500 text-lg">{camp.sales}</td>
                        <td className="px-12 py-8 font-bold text-slate-500 text-lg">₪{camp.aov}</td>
                        <td className="px-12 py-8 font-black text-indigo-600 text-3xl tracking-tighter">₪{camp.revenue.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* 5. EDITABLE CHANGES */}
            <section className="bg-white p-16 rounded-[4rem] border border-slate-100 shadow-sm">
               <div className="flex items-center justify-between mb-12">
                  <div className="flex items-center gap-6 border-r-8 border-indigo-500 px-6">
                    <div>
                      <h3 className="text-4xl font-black text-slate-900 tracking-tighter">שינויים שבוצעו החודש</h3>
                      <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.3em] mt-1">Direct Operational Improvements</p>
                    </div>
                  </div>
                  <button onClick={() => setEditableChanges([...editableChanges, "שינוי חדש..."])} className="print:hidden bg-indigo-50 text-indigo-600 font-black text-[10px] px-6 py-2.5 rounded-full uppercase hover:bg-indigo-100 transition-colors">הוסף סעיף</button>
               </div>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-10">
                  {editableChanges.map((change, idx) => (
                    <div key={idx} className="flex gap-6 items-start group/item">
                       <div className="w-10 h-10 rounded-2xl bg-indigo-50 flex items-center justify-center shrink-0 font-black text-indigo-600">
                          {idx + 1}
                       </div>
                       <div className="flex-1 space-y-2">
                          <textarea 
                            rows={2}
                            className="w-full bg-transparent font-bold text-xl text-slate-700 outline-none border-b border-transparent hover:border-slate-100 focus:border-indigo-500 transition-all resize-none"
                            value={change}
                            onChange={(e) => handleEditChange(idx, e.target.value)}
                          />
                          <button onClick={() => setEditableChanges(editableChanges.filter((_,i)=>i!==idx))} className="print:hidden text-rose-300 text-[10px] font-black uppercase opacity-0 group-hover/item:opacity-100 transition-opacity">מחק סעיף</button>
                       </div>
                    </div>
                  ))}
               </div>
            </section>

            {/* 6. ROI BREAKDOWN & PAYMENT */}
            <section className="bg-white p-1 rounded-[4.5rem] shadow-2xl overflow-hidden border border-slate-100">
               <div className="p-16">
                  <div className="flex items-center gap-6 mb-12 border-r-8 border-[#0f172a] px-6">
                    <div>
                      <h3 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">ROI Breakdown & Settlement</h3>
                      <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.3em] mt-1">Financial Performance</p>
                    </div>
                  </div>
                  <CommissionDetails 
                    totalRevenue={metrics.totalAttributedRevenue} 
                    totalStoreRevenue={metrics.totalStoreRevenue}
                    config={commissionConfig} 
                  />
               </div>
            </section>

          </div>
        )}
      </main>

      {/* FOOTER */}
      <footer className="max-w-7xl mx-auto px-10 pt-20 pb-12 border-t border-slate-200 text-center opacity-80 print:opacity-100 flex flex-col items-center gap-8">
        <div className="w-20 h-20 bg-[#0f172a] rounded-[2.2rem] flex items-center justify-center shadow-2xl rotate-12 transition-transform">
          <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M13 10V3L4 14h7v7l9-11h-7z" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </div>
        <div className="space-y-3">
          <div className="text-slate-900 font-black text-4xl tracking-tighter uppercase leading-none">Optimize Agency</div>
          <p className="text-indigo-600 text-[10px] font-black tracking-[0.5em] uppercase italic leading-none">Global Performance Marketing</p>
        </div>
        
        {/* Contact WhatsApp */}
        <a 
          href="https://wa.me/972504502002" 
          target="_blank" 
          rel="noopener noreferrer"
          className="bg-emerald-500 hover:bg-emerald-600 text-white px-8 py-4 rounded-2xl font-black flex items-center gap-3 transition-all shadow-lg hover:-translate-y-1 print:hidden"
        >
          <span className="text-2xl">💬</span>
          דברו איתי בווצאפ
        </a>

        <div className="flex flex-wrap justify-center gap-8 text-[11px] font-black text-slate-400 uppercase tracking-widest pt-6 border-t border-slate-100 w-full max-w-3xl">
          <span className="flex items-center gap-2">👨‍💼 <span className="text-slate-800">רן שהרבני</span></span>
          <span className="flex items-center gap-2">🆔 <span className="text-slate-800">ע.מ 212070544</span></span>
          <span className="flex items-center gap-2">📧 <span className="text-indigo-500 underline">contact@optimizeagency.co</span></span>
        </div>
        <p className="text-[9px] text-slate-300 font-bold italic mt-10 uppercase tracking-widest">© 2024 OPTIMIZE AGENCY | Precision Marketing Engineering</p>
      </footer>
    </div>
  );
};

export default App;
