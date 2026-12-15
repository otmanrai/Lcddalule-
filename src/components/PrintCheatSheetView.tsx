// Printable LCD compatibility cheat-sheet (auto-opens print dialog).
import React, { useEffect } from 'react';

export function PrintCheatSheetView({ lcdGroups, language, onClose }: any) {
  useEffect(() => {
    const timer = setTimeout(() => {
      window.print();
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  const isAr = language === 'ar';

  return (
    <div className="min-h-screen bg-white text-black p-8 relative font-sans text-right" dir={isAr ? 'rtl' : 'ltr'}>
      <div className="mb-6 p-4 bg-gray-100 border border-gray-300 rounded-xl flex items-center justify-between print:hidden">
        <button
          onClick={onClose}
          className="px-5 py-2.5 bg-slate-800 text-white rounded-lg font-bold hover:bg-slate-700 active:scale-95 transition-all cursor-pointer text-sm"
        >
          {isAr ? '← العودة للتطبيق' : '← Back to App'}
        </button>
        <div className="text-right">
          <h2 className="text-sm font-black text-slate-800">
            {isAr ? 'جاهز للطباعة / الحفظ كـ PDF 🖨️' : 'Ready to print / Save as PDF 🖨️'}
          </h2>
          <p className="text-[11px] text-gray-500 mt-1">
            {isAr 
              ? 'تم تنسيق هذا الجدول خصيصاً ليناسب أوراق الطباعة A4 وبدقة عالية كمرجع لورشة الصيانة.' 
              : 'This layout is custom tailored to fit A4 paper beautifully for repair workshops.'}
          </p>
        </div>
        <button
          onClick={() => window.print()}
          className="px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-green-600 text-white rounded-lg font-bold hover:from-emerald-500 hover:to-green-500 active:scale-95 transition-all cursor-pointer text-sm animate-pulse"
        >
          {isAr ? 'طباعة الآن 🖨️' : 'Print Now 🖨️'}
        </button>
      </div>

      <div className="text-center border-b-2 border-black pb-4 mb-6">
        <h1 className="text-2xl font-black uppercase tracking-wide">
          {isAr ? 'دليل مطابقة شاشات الهواتف الذكية - LCD DALULE' : 'Smart Phone LCD Compatibility Guide - LCD DALULE'}
        </h1>
        <p className="text-xs text-gray-600 mt-1 font-mono">
          {isAr ? 'مرجع المهندس الفني لقطع الغيار والمطابقات' : 'The Ultimate Repair Technician Compatibility Sheet'}
        </p>
        <p className="text-[10px] text-gray-500 mt-2">
          {isAr ? `تاريخ الإصدار: ${new Date().toLocaleDateString('ar-EG')}` : `Export Date: ${new Date().toLocaleDateString()}`}
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse border border-gray-400">
          <thead>
            <tr className="bg-gray-100 text-black">
              <th className="border border-gray-400 px-4 py-2 text-right font-black w-1/3">
                {isAr ? 'كود شاشة الـ LCD (المشترك)' : 'LCD Screen Code (Universal)'}
              </th>
              <th className="border border-gray-400 px-4 py-2 text-right font-black">
                {isAr ? 'الهواتف المتوافقة مع هذا كلياً' : 'Compatible Phone Models'}
              </th>
            </tr>
          </thead>
          <tbody>
            {Object.keys(lcdGroups).sort().map((code) => {
              const models = lcdGroups[code];
              return (
                <tr key={code} className="hover:bg-gray-50">
                  <td className="border border-gray-400 px-4 py-3 font-mono font-bold text-black text-right align-top">
                    {code}
                  </td>
                  <td className="border border-gray-400 px-4 py-3 text-right">
                    <div className="flex flex-wrap gap-x-3 gap-y-1">
                      {models.map((model: any, mIdx: number) => (
                        <span key={model.id} className="text-black font-semibold">
                          • {model.brandName} {model.modelName}
                          {mIdx < models.length - 1 && <span className="text-gray-400 ml-1">,</span>}
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="text-center mt-12 pt-4 border-t border-gray-300 text-[10px] text-gray-500 font-mono">
        © {new Date().getFullYear()} LCD DALULE • ALL COMPATIBILITIES ARE RIGOROUSLY VERIFIED BY TECHNICIANS • WWW.LCD-DALULE.COM
      </div>
    </div>
  );
}
