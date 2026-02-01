
import React from 'react';
import { CommissionConfig } from '../types';

interface CommissionDetailsProps {
  totalRevenue: number;
  totalStoreRevenue?: number;
  config: CommissionConfig;
}

const CommissionDetails: React.FC<CommissionDetailsProps> = ({ totalRevenue, totalStoreRevenue = 0, config }) => {
  const commission = totalRevenue * (config.percentage / 100);
  const vat = commission * (config.vatRate / 100);
  const totalWithVat = commission + vat;
  const clientNetProfit = totalRevenue - commission;
  
  const roi = totalWithVat > 0 ? (totalRevenue / totalWithVat).toFixed(1) : "0";
  const shareOfBusiness = totalStoreRevenue > 0 ? (totalRevenue / totalStoreRevenue) * 100 : 0;
  
  const agencyWidth = (commission / totalRevenue) * 100;

  return (
    <div className="space-y-10">
      {/* Visual ROI Gauge */}
      <div className="bg-[#0f172a] rounded-[2.5rem] shadow-2xl p-10 text-white relative overflow-hidden">
        <div className="absolute top-0 left-0 w-3 h-full bg-indigo-600"></div>
        <div className="flex flex-col gap-10">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="text-center md:text-right">
              <h3 className="text-2xl font-black mb-2 tracking-tight">חלוקת רווחים (ROI Calculator)</h3>
              <p className="text-slate-400 text-sm font-medium">כך נראה הכסף החדש שייצרנו לעסק החודש:</p>
            </div>
            <div className="bg-white/10 px-8 py-4 rounded-3xl border border-white/5 text-center min-w-[180px]">
              <div className="text-indigo-400 text-[10px] font-black uppercase tracking-widest mb-1">החזר השקעה</div>
              <div className="text-5xl font-black">{roi}x</div>
              <div className="text-[10px] font-bold opacity-60 mt-1 uppercase">Return on Fee</div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between text-xs font-black uppercase tracking-widest">
              <span className="text-emerald-500">רווח נקי שלך: ₪{clientNetProfit.toLocaleString()} ({(100 - agencyWidth).toFixed(1)}%)</span>
              <span className="text-rose-500">עמלת Optimize: ₪{commission.toLocaleString()} ({agencyWidth.toFixed(1)}%)</span>
            </div>
            <div className="w-full h-8 bg-slate-800 rounded-2xl overflow-hidden flex shadow-inner border border-white/5">
              <div 
                className="bg-emerald-500 h-full relative group" 
                style={{ width: `${100 - agencyWidth}%` }}
              >
                <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent"></div>
              </div>
              <div 
                className="bg-rose-500 h-full relative" 
                style={{ width: `${agencyWidth}%` }}
              >
                <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent"></div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-white/10">
            <div>
              <div className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-2">הרווח החדש שהוספנו לעסק</div>
              <div className="text-4xl font-black text-emerald-400 tracking-tighter">₪{totalRevenue.toLocaleString()}</div>
            </div>
            {shareOfBusiness > 0 && (
              <div className="text-left">
                <div className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-2 text-left">אחוז השפעה על מחזור העסק</div>
                <div className="text-4xl font-black text-white tracking-tighter text-left">+{shareOfBusiness.toFixed(1)}%</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Invoice Details */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 p-10 shadow-sm flex flex-col md:flex-row gap-10">
        <div className="flex-1">
          <h4 className="text-xl font-black text-slate-900 mb-8 flex items-center gap-2">
            <span className="text-2xl">📑</span> פירוט תשלום לסוכנות
          </h4>
          <div className="space-y-5">
            <div className="flex justify-between font-bold text-slate-500 text-lg border-b border-slate-50 pb-2">
              <span>עמלת הצלחה (6%)</span>
              <span>₪{commission.toLocaleString()}</span>
            </div>
            <div className="flex justify-between font-bold text-slate-500 text-lg border-b border-slate-50 pb-2">
              <span>מע"מ (18%)</span>
              <span>₪{vat.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-baseline pt-4">
              <span className="text-2xl font-black text-slate-900 leading-none">סה"כ לתשלום</span>
              <span className="text-5xl font-black text-indigo-600 tracking-tighter leading-none">₪{totalWithVat.toLocaleString()}</span>
            </div>
          </div>
        </div>

        <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100 flex-1 space-y-4">
           <h4 className="font-black text-slate-800 text-xs uppercase tracking-[0.2em] opacity-60">פרטי העברה ותשלום</h4>
           <div className="space-y-4">
             <div className="flex flex-col">
               <span className="text-[10px] font-black text-slate-400 uppercase">מספר חשבון</span>
               <span className="font-black text-slate-900 text-lg">709-32423/92</span>
             </div>
             <div className="flex flex-col">
               <span className="text-[10px] font-black text-slate-400 uppercase">עוסק מורשה</span>
               <span className="font-bold text-slate-900">212070544</span>
             </div>
             <div className="flex flex-col">
               <span className="text-[10px] font-black text-slate-400 uppercase">מוטב</span>
               <span className="font-black text-slate-900 italic">רן שהרבני / סוכנות אופטימיז</span>
             </div>
             <div className="flex flex-col">
               <span className="text-[10px] font-black text-slate-400 uppercase">מייל</span>
               <span className="font-bold text-indigo-600">contact@optimizeagency.co</span>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default CommissionDetails;
