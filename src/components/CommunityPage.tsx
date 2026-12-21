import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, PlusCircle, CheckCircle2, Users, ThumbsUp, ThumbsDown, X } from 'lucide-react';
import type { CommunitySuggestion } from '../data';

export function CommunityPage({ suggestions, userVotes = {}, onVote, onAddClick, onBack, isAdmin, onDelete, onToggleApprove, hasMore = false, isLoadingMore = false, onLoadMore }: any) {
  const [selectedZoomImage, setSelectedZoomImage] = useState<string | null>(null);
  const language = localStorage.getItem('app_language') === 'en' ? 'en' : 'ar';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="space-y-6 font-sans text-right"
    >
      <div className="flex items-center gap-4 text-[var(--app-ink)]">
        <button type="button" aria-label={language === 'ar' ? 'رجوع' : 'Back'} onClick={onBack} className="p-2 hover:bg-slate-teal/60 rounded-full transition-colors border border-midnight-teal shrink-0 cursor-pointer">
          <ArrowLeft size={24} className="rtl:rotate-180" />
        </button>
        <div className="flex-1">
          <h2 className="text-xl font-bold text-center pr-8 font-display text-cyber-cyan">مقترحات مجتمع الفنيين</h2>
        </div>
      </div>

      <div className="space-y-4">
        <button 
          onClick={onAddClick}
          className="w-full py-4 bg-obsidian border-2 border-dashed border-midnight-teal hover:border-cyber-cyan/50 text-cyber-cyan rounded-2xl flex items-center justify-center gap-2 font-extrabold hover:bg-slate-teal/20 transition-all cursor-pointer"
        >
          <PlusCircle size={20} />
          إضافة اقتراح توافق جديد
        </button>

        <div className="space-y-3 pb-24">
          {suggestions.map((s: CommunitySuggestion) => {
            const userVote = userVotes[s.id]; // true for Like, false for Dislike, undefined for no vote

            return (
              <div key={s.id} className="bg-slate-teal rounded-2xl p-5 shadow-[0_4px_20px_rgba(0,0,0,0.15)] border border-midnight-teal/80 relative overflow-hidden group font-sans">
                {s.isApproved && (
                  <div className="absolute top-0 right-0 p-2 text-cyber-cyan font-black">
                    <CheckCircle2 size={24} className="fill-cyber-cyan/10" />
                  </div>
                )}
                
                <div className="space-y-3 font-semibold text-right" dir="rtl">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-gray-green uppercase tracking-widest text-right justify-start">
                    <Users size={14} className="text-cyber-cyan" />
                    إقتراح مطابقة
                  </div>
                  
                  <div className="flex gap-4 items-start justify-between">
                    <div className="space-y-1 flex-1">
                      <div className="text-sm font-bold text-[var(--app-ink)] tracking-tight text-right">
                        {s.brand} {s.model}
                      </div>
                      <div className="text-[10px] text-gray-green text-right">
                        الموديل المتوافق المقترح: <span className="font-mono text-cyber-cyan bg-cyber-cyan/15 border border-cyber-cyan/20 px-2 py-0.5 rounded leading-none mr-1">{s.suggestedCompatibleCode}</span>
                      </div>
                    </div>
                    {s.imageUrl && (
                      <div 
                        className="shrink-0 relative group/img cursor-zoom-in" 
                        onClick={() => setSelectedZoomImage(s.imageUrl || null)}
                      >
                        <img 
                          src={s.imageUrl} 
                          alt="Compatible Hardware" 
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="w-14 h-14 object-cover rounded-xl border border-midnight-teal/85 bg-obsidian shadow-sm group-hover/img:border-cyber-cyan/50 transition-all duration-200" 
                        />
                        <div className="absolute inset-x-0 bottom-0 bg-black/60 rounded-b-xl opacity-0 group-hover/img:opacity-100 flex items-center justify-center p-0.5 transition-opacity">
                          <span className="text-[8px] text-cyber-cyan font-bold leading-none">تكبير</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <button 
                      onClick={() => onVote(s.id, true)}
                      className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl border transition-all active:scale-95 disabled:opacity-50 cursor-pointer ${
                        userVote === true 
                          ? "border-emerald-500/40 bg-[var(--app-good-soft)] text-[var(--app-good)] font-bold" 
                          : "border-midnight-teal bg-obsidian text-[var(--app-good)]/80 hover:bg-[var(--app-good-soft)] hover:text-[var(--app-good)] hover:border-emerald-500/30"
                      }`}
                    >
                      <ThumbsUp size={16} />
                      <span className="text-xs">{s.likesCount}</span>
                      <span className="text-[9px] font-medium">متطابقة</span>
                    </button>

                    <button 
                      onClick={() => onVote(s.id, false)}
                      className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl border transition-all active:scale-95 disabled:opacity-50 cursor-pointer ${
                        userVote === false 
                          ? "border-rose-500/40 bg-[var(--app-danger-soft)] text-[var(--app-danger)] font-bold" 
                          : "border-midnight-teal bg-obsidian text-rose-450 hover:bg-[var(--app-danger-soft)] hover:text-[var(--app-danger)] hover:border-rose-500/30"
                      }`}
                    >
                      <ThumbsDown size={16} />
                      <span className="text-xs">{s.dislikesCount}</span>
                      <span className="text-[9px] font-medium">غير متطابقة</span>
                    </button>
                  </div>
                  
                  {s.isApproved && (
                    <div className="pt-2 text-right">
                      <div className="bg-[var(--app-good-soft)]/30 border border-emerald-500/25 text-[var(--app-good)] text-[9px] font-bold px-3 py-1 rounded-full inline-flex items-center gap-1 uppercase tracking-widest leading-none">
                        <CheckCircle2 size={10} />
                        تم التضمين تلقائياً
                      </div>
                    </div>
                  )}

                  {/* Admin controls panel inside suggestions card */}
                  {isAdmin && (
                    <div className="flex gap-2 bg-[var(--app-danger-soft)] p-2.5 rounded-xl border border-dashed border-rose-500/20 justify-end items-center mt-3">
                      <span className="text-[8px] font-black text-[var(--app-danger)] uppercase tracking-widest leading-none mr-auto">تحكم المدير</span>
                      <button
                        onClick={() => onToggleApprove(s.id, !!s.isApproved)}
                        className={`text-[9px] font-bold px-2.5 py-1.5 rounded-lg border transition-colors flex items-center gap-1 cursor-pointer bg-slate-teal border-midnight-teal text-[var(--app-ink)] hover:text-cyber-cyan hover:border-cyber-cyan/35`}
                      >
                        <CheckCircle2 size={10} />
                        {s.isApproved ? 'إلغاء الاعتماد' : 'اعتماد يدوي'}
                      </button>
                      <button
                        onClick={() => onDelete(s.id)}
                        className="text-[9px] font-bold bg-[var(--app-danger-soft)] border border-rose-500/20 text-[var(--app-danger)] px-2.5 py-1.5 rounded-lg hover:bg-[var(--app-danger-soft)] hover:text-rose-200 transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <X size={10} />
                        حذف الاقتراح
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
          {hasMore && (
            <button
              type="button"
              onClick={onLoadMore}
              disabled={isLoadingMore}
              className="w-full py-3 rounded-2xl border border-midnight-teal text-cyber-cyan text-xs font-extrabold hover:bg-slate-teal/20 disabled:opacity-50 cursor-pointer"
            >
              {isLoadingMore
                ? (language === 'ar' ? 'جاري تحميل المزيد...' : 'Loading more...')
                : (language === 'ar' ? 'تحميل المزيد من الاقتراحات' : 'Load more suggestions')}
            </button>
          )}
        </div>
      </div>

      {selectedZoomImage && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md" 
          onClick={() => setSelectedZoomImage(null)}
        >
          <div className="relative max-w-full max-h-full">
            <img 
              src={selectedZoomImage} 
              alt="Zoomed Compatible Model Screen" 
              referrerPolicy="no-referrer"
              className="max-w-[95dvw] max-h-[85dvh] rounded-2xl object-contain border border-white/10 shadow-2xl" 
            />
            <button 
              onClick={() => setSelectedZoomImage(null)}
              className="absolute -top-12 right-0 text-white hover:text-cyber-cyan bg-slate-900 border border-white/15 px-4 py-1.5 rounded-full text-xs font-bold font-sans transition-colors cursor-pointer"
            >
              إغلاق (Close)
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
}
