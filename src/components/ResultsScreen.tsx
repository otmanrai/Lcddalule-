// Compatibility results screen for a selected model (photos, share, admin upload).
import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft, Smartphone, Camera, Image as ImageIcon, Loader2, Upload, Cpu,
  Share2, CheckCircle2, Copy, ShieldAlert, Search, Info, X
} from 'lucide-react';
import { SafeBrandLogo } from './BrandLogos';
import { GoogleAdBanner } from './GoogleAdBanner';
import { modelImage } from '../lib/modelImage';
import { translations } from '../lib/translations';
import { brands, getCategoryCode, formatDisplayCode } from '../data';
import { categoryConfigs, type Category } from '../lib/constants';

export function ResultsScreen({ selectedModel, compatibleModels, category, onBack, onAddImage, isAdmin, googleAds, isPremium }: any) {
  const language = localStorage.getItem('app_language') === 'en' ? 'en' : 'ar';
  const t = translations[language];
  const [showImageInput, setShowImageInput] = useState(false);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isCompressing, setIsCompressing] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [copied, setCopied] = useState(false);
  const [copiedFb, setCopiedFb] = useState(false);
  const [showShareToast, setShowShareToast] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [lightboxTitle, setLightboxTitle] = useState<string>('');
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const config = categoryConfigs[category as Category] || categoryConfigs.LCD;

  const shareUrl = `https://dalule.app/?model=${selectedModel?.id}&category=${category}`;
  
  const getShareMessage = () => {
    const partType = language === 'ar' 
      ? (category === 'LCD' ? 'شاشة LCD' : category === 'IC' ? 'آي سي' : category === 'SCREEN_PROTECTOR' ? 'حامي شاشة' : 'بطارية') 
      : (category === 'LCD' ? 'LCD Screen' : category === 'IC' ? 'IC Chip' : category === 'SCREEN_PROTECTOR' ? 'Screen Protector' : 'Battery');
    
    if (language === 'ar') {
      const compatibilityText = compatibleModels && compatibleModels.length > 0 
        ? `متطابق ومتوافق مع الأجهزة البديلة: ${compatibleModels.map((m: any) => m.modelName).join(' ، ')}`
        : 'تمت المراجعة والتحقق من التوافق الفني في دليل المطابقات';
      return `دليل شاشات ومطابقات الهواتف - LCD DALULE 📲\n\nالجهاز: *${selectedModel?.modelName}*\nالقطعة المصنفة: *${partType}*\n\nالنتيجة:\n${compatibilityText}\n\nلمعاينة كافة البدائل الفنية وجدول التوافق بالكامل:\n${shareUrl}`;
    } else {
      const compatibilityText = compatibleModels && compatibleModels.length > 0
        ? `Compatible with interchangeable alternatives: ${compatibleModels.map((m: any) => m.modelName).join(', ')}`
        : 'Parameters checked and verified in matching database';
      return `LCD DALULE - Smartphone Parts Compatibility Guide 📲\n\nDevice: *${selectedModel?.modelName}*\nCategory: *${partType}*\n\nResult:\n${compatibilityText}\n\nFor full specs & compatibility, check live here:\n${shareUrl}`;
    }
  };

  const handleCopy = async () => {
    const text = getShareMessage();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setShowShareToast(true);
      setTimeout(() => {
        setCopied(false);
        setShowShareToast(false);
      }, 3000);
    } catch (e) {
      console.error(e);
    }
  };

  const handleFacebookShareClick = async () => {
    const text = getShareMessage();
    try {
      await navigator.clipboard.writeText(text);
      setCopiedFb(true);
      setTimeout(() => {
        setCopiedFb(false);
      }, 8000);
      
      const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
      window.open(url, '_blank', 'width=600,height=450');
    } catch (e) {
      console.error(e);
      const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
      window.open(url, '_blank');
    }
  };

  const handleNativeShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: `دليل ومطابقات - ${selectedModel?.modelName}`,
          text: getShareMessage(),
          url: shareUrl
        });
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const processFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setUploadError('Only images are allowed / يسمح بالصور فقط');
      return;
    }
    
    setIsCompressing(true);
    setUploadError('');
    try {
      const base64Str = await compressFile(file);
      setNewImageUrl(base64Str);
    } catch (err) {
      console.error(err);
      setUploadError('Failed to process image / فشل في معالجة الصورة');
    } finally {
      setIsCompressing(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      await processFile(e.target.files[0]);
    }
  };

  const compressFile = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 500;
          const MAX_HEIGHT = 500;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
            resolve(dataUrl);
          } else {
            resolve(event.target?.result as string);
          }
        };
        img.onerror = (err) => reject(err);
      };
      reader.onerror = (err) => reject(err);
    });
  };

  const handleAddImage = () => {
    if (newImageUrl.trim()) {
      onAddImage(selectedModel.id, newImageUrl.trim());
      setShowImageInput(false);
      setNewImageUrl('');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="space-y-6 font-sans"
    >
      <div className="flex items-center gap-4 text-white">
        <button onClick={onBack} className="p-2 hover:bg-slate-teal/60 rounded-full transition-colors border border-midnight-teal shrink-0 cursor-pointer">
          <ArrowLeft size={24} className="rtl:rotate-180" />
        </button>
        <div className="flex-1 min-w-0 text-center">
          <h2 className="text-xl font-bold font-display text-cyber-cyan whitespace-nowrap overflow-hidden text-ellipsis pr-4 pl-4">
            {selectedModel?.modelName} - {language === 'ar' ? (category === 'LCD' ? t.partLcd : category === 'IC' ? t.partIc : category === 'SCREEN_PROTECTOR' ? t.partSp : t.partBattery) : config.title}
          </h2>
        </div>
      </div>

      <div className="bg-slate-teal rounded-2xl p-6 shadow-[0_8px_32px_rgba(0,0,0,0.25)] space-y-6 mt-4 border border-midnight-teal font-sans">
        <div className="flex flex-col gap-4 border-b border-midnight-teal/50 pb-6">
          <div className="flex items-start gap-4">
            <div 
              onClick={() => { if (selectedModel) { setLightboxImage(modelImage(selectedModel)); setLightboxTitle(selectedModel.modelName); } }}
              className={`w-20 h-20 bg-obsidian rounded-xl border border-midnight-teal flex items-center justify-center overflow-hidden shrink-0 group relative shadow-md transition-all ${selectedModel?.imageUrl ? 'cursor-pointer hover:border-cyber-cyan/50 active:scale-95' : ''}`}
              title={selectedModel?.imageUrl ? (language === 'ar' ? 'عرض الصورة بالحجم الكامل' : 'View full image') : undefined}
            >
              {selectedModel?.imageUrl ? (
                <img src={modelImage(selectedModel)} className="w-full h-full object-contain p-1" alt={selectedModel.modelName} />
              ) : (
                <Smartphone size={40} className="text-cyber-cyan opacity-80" />
              )}
              {isAdmin && (
                <button 
                  onClick={(e) => { e.stopPropagation(); setShowImageInput(!showImageInput); }}
                  className="absolute inset-0 bg-obsidian/75 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-cyber-cyan cursor-pointer"
                >
                  <Camera size={20} />
                </button>
              )}
            </div>
            <div className="flex-1 min-w-0 rtl:text-right ltr:text-left">
              <span className="text-[10px] font-bold text-gray-green uppercase tracking-widest block mb-0.5">
                {language === 'ar' ? t.verifiedCompatibleCode : config.codeLabel}
              </span>
              <h3 className="text-lg font-extrabold text-slate-100 tracking-tight truncate">{selectedModel?.modelName}</h3>
              <div className="font-mono text-xs mt-2 px-2.5 py-1 bg-cyber-cyan/15 border border-cyber-cyan/25 text-cyber-cyan rounded-lg inline-block uppercase tracking-wider font-extrabold text-center">
                {formatDisplayCode(getCategoryCode(selectedModel, category), language)}
              </div>
              
              {isAdmin && (
                <button 
                  onClick={() => setShowImageInput(!showImageInput)}
                  className="mt-3 flex items-center gap-1.5 text-[10px] font-black text-cyber-cyan hover:text-white transition-colors uppercase cursor-pointer"
                >
                  <ImageIcon size={14} />
                  {selectedModel?.imageUrl 
                    ? (language === 'ar' ? 'تعديل صورة الهاتف' : 'Edit phone image') 
                    : (language === 'ar' ? 'إضافة صورة للهاتف' : 'Add phone image')}
                </button>
              )}
            </div>
          </div>

          {isAdmin && showImageInput && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              className="mt-2 space-y-3 font-sans"
            >
              <input 
                type="file" 
                ref={fileInputRef}
                accept="image/*"
                onChange={handleFileChange}
                className="hidden" 
              />

              {!newImageUrl ? (
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2 ${
                    isDragging 
                      ? 'border-cyber-cyan bg-cyber-cyan/10' 
                      : 'border-midnight-teal hover:border-cyber-cyan/50 hover:bg-obsidian/30'
                  }`}
                >
                  {isCompressing ? (
                    <Loader2 size={32} className="text-cyber-cyan animate-spin" />
                  ) : (
                    <Upload size={32} className="text-gray-green hover:text-cyber-cyan" />
                  )}
                  
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-slate-100">
                      {isCompressing ? (language === 'ar' ? 'جاري معالجة وتبسيط الملف...' : 'Processing image...') : (language === 'ar' ? 'ارفع صورة للهاتف مباشرة' : 'Upload Phone Image')}
                    </p>
                    <p className="text-[10px] text-gray-green">
                      {language === 'ar' ? 'اسحب الصورة وأفلتها هنا أو اضغط للاختيار' : 'Drag & drop here or click to browse'}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3 p-4 bg-obsidian rounded-xl border border-midnight-teal">
                  <div className="relative w-24 h-24 bg-slate-teal rounded-lg overflow-hidden shadow-sm border border-midnight-teal animate-pulse-once">
                    <img src={newImageUrl} className="w-full h-full object-contain p-1" alt="Preview"/>
                    <button 
                      onClick={() => setNewImageUrl('')}
                      className="absolute top-1 right-1 bg-rose-600 hover:bg-rose-700 text-white rounded-full p-1 transition-colors cursor-pointer"
                      title="Remove image"
                    >
                      <X size={12} />
                    </button>
                  </div>
                  <div className="flex gap-2 w-full">
                    <button 
                      onClick={() => setNewImageUrl('')}
                      className="flex-1 py-2 bg-slate-teal hover:bg-midnight-teal text-slate-200 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                    >
                      {language === 'ar' ? 'تغيير' : 'Change'}
                    </button>
                    <button 
                      onClick={handleAddImage}
                      className="flex-1 py-2 bg-gradient-to-r from-cyber-cyan to-cyan-500 text-obsidian rounded-lg text-xs font-black transition-colors cursor-pointer"
                    >
                      {language === 'ar' ? 'حفظ الصورة' : 'Save Photo'}
                    </button>
                  </div>
                </div>
              )}

              {uploadError && (
                <p className="text-[10px] text-rose-400 font-semibold text-center mt-1">
                  {uploadError}
                </p>
              )}
            </motion.div>
          )}
        </div>

        {/* Advanced Specifications Diagnostic Card for Repair Technicians */}
        {(selectedModel?.displayType || selectedModel?.fpcPins || selectedModel?.screenSize || selectedModel?.alternativeNames || selectedModel?.touchIcModel) && (
          <div className="bg-obsidian border border-midnight-teal rounded-2xl p-4.5 space-y-3.5 rtl:text-right ltr:text-left mt-1 font-sans" dir="rtl">
            <div className="flex items-center gap-1.5 border-b border-midnight-teal/40 pb-2 justify-end">
              <h4 className="text-xs font-black text-slate-100 uppercase tracking-wide">
                {language === 'ar' ? 'التفاصيل الفنية والمواصفات المعتمدة للموديل' : 'Advanced Specifications & Part Diagnostics'}
              </h4>
              <Cpu size={15} className="text-cyber-cyan" />
            </div>
            
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 text-[11px]" dir="rtl">
              {selectedModel.displayType && (
                <div className="space-y-0.5 bg-slate-teal/50 p-2.5 rounded-xl border border-midnight-teal/80 shadow-[0_2px_4px_rgba(0,0,0,0.1)] text-right">
                  <span className="text-gray-green font-extrabold text-[9px] block">
                    {language === 'ar' ? 'نوع شاشة وموديل العرض' : 'DISPLAY TYPE'}
                  </span>
                  <span className="font-bold text-slate-100 block text-ellipsis overflow-hidden">{selectedModel.displayType}</span>
                </div>
              )}
              {selectedModel.screenSize && (
                <div className="space-y-0.5 bg-slate-teal/50 p-2.5 rounded-xl border border-midnight-teal/80 shadow-[0_2px_4px_rgba(0,0,0,0.1)] text-right">
                  <span className="text-gray-green font-extrabold text-[9px] block">
                    {language === 'ar' ? 'مقاس شاشة العرض' : 'SCREEN SIZE'}
                  </span>
                  <span className="font-bold text-slate-100 block">{selectedModel.screenSize}</span>
                </div>
              )}
              {selectedModel.fpcPins && (
                <div className="space-y-0.5 bg-slate-teal/50 p-2.5 rounded-xl border border-midnight-teal/80 shadow-[0_2px_4px_rgba(0,0,0,0.1)] text-right">
                  <span className="text-gray-green font-extrabold text-[9px] block">
                    {language === 'ar' ? 'عدد دبابيس الفلاتة FPC' : 'FPC PIN COUNT'}
                  </span>
                  <span className="font-mono font-bold bg-cyber-cyan/15 border border-cyber-cyan/25 text-cyber-cyan px-2 py-0.5 rounded-md inline-block leading-none">{selectedModel.fpcPins}</span>
                </div>
              )}
              {selectedModel.touchIcModel && (
                <div className="space-y-0.5 bg-slate-teal/50 p-2.5 rounded-xl border border-midnight-teal/80 shadow-[0_2px_4px_rgba(0,0,0,0.1)] text-right">
                  <span className="text-gray-green font-extrabold text-[9px] block">
                    {language === 'ar' ? 'رقاقة آي سي اللمس' : 'TOUCH IC CHIP'}
                  </span>
                  <span className="font-mono font-bold text-rose-300 bg-rose-950/20 border border-rose-500/25 px-2 py-0.5 rounded-md inline-block leading-none">{selectedModel.touchIcModel}</span>
                </div>
              )}
              {selectedModel.alternativeNames && (
                <div className="space-y-0.5 bg-slate-teal/50 p-2.5 rounded-xl border border-midnight-teal/80 shadow-[0_2px_4px_rgba(0,0,0,0.1)] col-span-2 text-right">
                  <span className="text-gray-green font-extrabold text-[9px] block text-right">
                    {language === 'ar' ? 'أسماء أو موديلات لوحة بديلة' : 'ALTERNATIVE MOTHERBOARD NAMES'}
                  </span>
                  <span className="font-bold text-slate-150 block text-ellipsis overflow-hidden font-mono text-[10px]">{selectedModel.alternativeNames}</span>
                </div>
              )}
              {selectedModel.repairDifficulty && (
                <div className="space-y-0.5 bg-slate-teal/50 p-2.5 rounded-xl border border-midnight-teal/80 shadow-[0_2px_4px_rgba(0,0,0,0.1)] text-right col-span-2 lg:col-span-1">
                  <span className="text-gray-green font-extrabold text-[9px] block text-right">
                    {language === 'ar' ? 'صعوبة الصيانة والفك' : 'REPAIR DIFFICULTY'}
                  </span>
                  <span className={`font-black uppercase tracking-tight text-[10px] rounded-full px-2.5 py-0.5 inline-block text-center leading-none ${
                    selectedModel.repairDifficulty === 'Easy' || selectedModel.repairDifficulty === 'سهل'
                      ? 'bg-emerald-950/25 border border-emerald-500/25 text-emerald-300'
                      : selectedModel.repairDifficulty === 'Medium' || selectedModel.repairDifficulty === 'متوسط'
                      ? 'bg-amber-950/25 border border-amber-500/25 text-amber-300'
                      : 'bg-rose-950/25 border border-rose-500/25 text-rose-300'
                  }`}>
                    {selectedModel.repairDifficulty}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Social Share Section for Repair Technicians */}
        <div className="bg-slate-teal/40 border border-midnight-teal/70 rounded-2xl p-4 space-y-3.5 rtl:text-right ltr:text-left mt-2">
          <div className="flex items-center gap-2 justify-between border-b border-midnight-teal/30 pb-2.5">
            <div className="flex items-center gap-1.5 justify-start">
              <Share2 size={15} className="text-cyber-cyan" />
              <h4 className="text-xs font-black text-slate-100 uppercase tracking-wide">
                {language === 'ar' ? 'مشاركة تقرير التوافق والمطابقة الفنية' : 'Share Technical Compatibility Report'}
              </h4>
            </div>
            
            <button 
              onClick={handleCopy}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black transition-all cursor-pointer ${
                copied 
                  ? 'bg-emerald-950/25 text-emerald-300 border border-emerald-500/20 shadow-sm' 
                  : 'bg-obsidian text-slate-200 border border-midnight-teal hover:text-cyber-cyan hover:border-cyber-cyan/40 shadow-sm'
              }`}
            >
              {copied ? (
                <>
                  <CheckCircle2 size={12} className="text-emerald-400 animate-pulse" />
                  <span>{language === 'ar' ? 'تم نسخ التقرير!' : 'Report Copied!'}</span>
                </>
              ) : (
                <>
                  <Copy size={11} />
                  <span>{language === 'ar' ? 'نسخ التقرير الفني' : 'Copy Tech Report'}</span>
                </>
              )}
            </button>
          </div>

          <p className="text-[10px] text-gray-green leading-relaxed font-semibold">
            {language === 'ar' 
              ? 'تسهيل عمل الفنيين الزملاء! يمكنك الآن مشاركة هذه المطابقة مباشرة عبر منصات التواصل لنشر الفائدة هندسياً وتقنياً:'
              : 'Empower fellow repair engineers! Share this verified interchangeability result across communication networks directly:'}
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {/* WhatsApp Outbound */}
            <a 
              href={`https://api.whatsapp.com/send?text=${encodeURIComponent(getShareMessage())}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 px-3 py-2.5 bg-[#25D366]/10 hover:bg-[#25D366]/25 text-emerald-400 rounded-xl text-xs font-black transition-all border border-[#25D366]/25 cursor-pointer text-center"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" xmlns="http://www.w3.org/2000/svg">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.456 5.706 1.458h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
              <span>واتساب WhatsApp</span>
            </a>

            {/* Telegram Outbound */}
            <a 
              href={`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(getShareMessage().replace(shareUrl, ''))}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 px-3 py-2.5 bg-[#0088cc]/10 hover:bg-[#0088cc]/25 text-sky-450 rounded-xl text-xs font-black transition-all border border-[#0088cc]/25 cursor-pointer text-center"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-1-.64-.35-1 .22-1.58.15-.15 2.71-2.48 2.76-2.69.01-.03.01-.14-.07-.2-.08-.06-.19-.04-.27-.02-.11.02-1.89 1.19-5.34 3.52-.5.35-.96.52-1.37.51-.45-.01-1.32-.26-1.97-.47-.79-.26-1.42-.4-1.37-.84.03-.23.35-.46.96-.71 3.76-1.63 6.27-2.71 7.53-3.23 3.58-1.48 4.32-1.74 4.81-1.75.11 0 .35.03.5.16.13.11.17.26.19.38-.02.04-.02.13-.03.22z"/>
              </svg>
              <span>تيليجرام Telegram</span>
            </a>

            {/* Facebook Outbound */}
            <button 
              onClick={handleFacebookShareClick}
              className="flex items-center justify-center gap-2 px-3 py-2.5 bg-[#1877F2]/10 hover:bg-[#1877F2]/25 text-blue-400 rounded-xl text-xs font-black transition-all border border-[#1877F2]/25 cursor-pointer text-center w-full shadow-sm"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" xmlns="http://www.w3.org/2000/svg">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
              <span>فيسبوك Facebook</span>
            </button>

            {/* Twitter / X Outbound */}
            <a 
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(getShareMessage().replace(shareUrl, ''))}&url=${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 px-3 py-2.5 bg-obsidian hover:bg-midnight-teal/40 text-slate-100 rounded-xl text-xs font-black transition-all border border-midnight-teal cursor-pointer text-center"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current text-white" xmlns="http://www.w3.org/2000/svg">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
              </svg>
              <span>تويتر / X</span>
            </a>
          </div>

          {copiedFb && (
            <div className="bg-cyber-cyan/15 border border-cyber-cyan/25 rounded-xl p-3 text-xs font-semibold flex flex-col gap-1 shadow-sm transition-all animate-fade-in my-1.5 text-right font-sans">
              <p className="font-bold flex items-center gap-1.5 justify-start text-cyber-cyan">
                <CheckCircle2 size={14} className="text-cyber-cyan animate-bounce" />
                <span>{language === 'ar' ? 'تم نسخ التقرير الفني بنجاح! 📋' : 'Technical Report Copied! 📋'}</span>
              </p>
              <p className="text-[10px] text-gray-green leading-relaxed font-semibold">
                {language === 'ar'
                  ? 'لأن شركة فيسبوك تمنع إدخال النصوص تلقائياً لحماية خصوصية المستخدمين، يرجى فقط الضغط على "لصق" (Paste) بداخل صندوق مشاركة فيسبوك المفتوح الآن، لتظهر تفاصيل التوافق وجدول البدائل والروابط للجميع!'
                  : "Since Facebook blocks automatic dynamic message pre-filling, simply click inside Facebook's draft box and select 'Paste' (Ctrl+V) to share complete technical specifications and hyperlinks!"}
              </p>
            </div>
          )}

          {/* Quick System Sheets share if available */}
          {typeof navigator !== 'undefined' && !!(navigator as any).share && (
            <div className="pt-2 border-t border-midnight-teal/30 flex justify-center">
              <button 
                onClick={handleNativeShare}
                className="flex items-center gap-1.5 px-4.5 py-2 hover:bg-slate-teal/60 rounded-full text-[10px] font-black text-cyber-cyan border border-midnight-teal transition-colors cursor-pointer"
              >
                <Share2 size={12} />
                <span>{language === 'ar' ? 'استخدام مشاركة النظام السريع والمنصات الأخرى 📲' : 'Use quick system share & other apps 📲'}</span>
              </button>
            </div>
          )}
        </div>

        <div className="space-y-3 pt-2 font-sans">
          <h4 className="flex items-center gap-2 text-[10px] font-black text-gray-green uppercase tracking-widest justify-start">
            <ShieldAlert size={14} className="text-cyber-cyan" />
            {t.compatibleMatrixTitle} ({compatibleModels.length} {language === 'ar' ? t.compatibleEntriesSuffix : 'Entries'})
          </h4>

          {compatibleModels.length > 0 ? (
            <div className="space-y-2">
              {compatibleModels.map((model: any) => {
                const brand = brands.find(b => b.id === model.brandId);
                return (
                  <motion.div 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    key={model.id} 
                    className="flex items-center justify-between p-4 bg-obsidian border border-midnight-teal/80 rounded-xl hover:bg-midnight-teal/35 transition-all text-right"
                  >
                    <div className="flex items-center gap-3">
                      {model.imageUrl ? (
                        <div 
                          onClick={() => { setLightboxImage(model.imageUrl || null); setLightboxTitle(model.modelName); }}
                          className="w-10 h-10 bg-obsidian rounded-lg border border-midnight-teal flex items-center justify-center overflow-hidden shrink-0 cursor-pointer hover:border-cyber-cyan transition-all active:scale-95 shadow-sm"
                          title={language === 'ar' ? 'عرض الصورة بالحجم الكامل' : 'View full image'}
                        >
                          <img src={modelImage(model)} className="w-full h-full object-contain p-0.5" alt={model.modelName} loading="lazy" />
                        </div>
                      ) : (
                        <div className="w-10 h-10 bg-obsidian rounded-lg border border-midnight-teal flex items-center justify-center text-gray-green shrink-0">
                          <Smartphone size={18} className="stroke-[1.5]" />
                        </div>
                      )}
                      <SafeBrandLogo brand={brand} className="w-5 h-5 object-contain rounded shrink-0 text-cyber-cyan" textClassName="text-[8px] font-black" />
                      <div className="rtl:text-right ltr:text-left">
                        <div className="font-extrabold text-sm text-cyber-cyan bg-cyber-cyan/10 border border-cyber-cyan/20 px-2.5 py-0.5 rounded-md inline-block">{model.modelName}</div>
                        <div className="text-[10px] text-gray-green font-bold uppercase tracking-wider mt-0.5">{brand?.name}</div>
                      </div>
                    </div>
                    <div className="px-2.5 py-1 bg-emerald-950/20 border border-emerald-500/25 text-emerald-300 text-[9px] font-extrabold rounded-full uppercase italic tracking-wider shrink-0 mr-1 ml-1">
                      {language === 'ar' ? t.approvedScreens : config.badgeLabel}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="p-8 text-center bg-slate-teal/20 rounded-xl border border-dashed border-midnight-teal">
              <Search size={32} className="mx-auto text-midnight-teal mb-3" />
              <p className="text-[10px] text-gray-green leading-relaxed uppercase">
                {language === 'ar' ? 'لا توجد مطابقات بديلة معتمدة لهذا الرمز حتى الآن في قاعدتنا.' : 'No shared hardware IDs detected for this specific configuration.'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Google Sponsored Ads Insertion */}
      <GoogleAdBanner googleAds={googleAds} isPremium={isPremium} language={language} />

      <div className="bg-amber-950/15 border border-amber-500/20 p-4 rounded-xl flex gap-3 font-sans">
        <Info size={18} className="text-amber-400 shrink-0 mt-0.5" />
        <p className="text-[10px] text-amber-100/90 leading-relaxed font-semibold rtl:text-right ltr:text-left">
          <b>{language === 'ar' ? 'توجيه فني وقائي:' : 'TECHNICIAN ADVISORY:'}</b> {t.technicianAdvisory}
        </p>
      </div>

      {/* Lightbox / Full Screen Image Preview Modal */}
      {lightboxImage && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => { setLightboxImage(null); setLightboxTitle(''); }}
          className="fixed inset-0 bg-black/95 z-[200] flex flex-col items-center justify-center p-4 select-none backdrop-blur-md"
        >
          {/* Close button top right */}
          <div className="absolute top-4 right-4 z-[210]">
            <button 
              onClick={() => { setLightboxImage(null); setLightboxTitle(''); }}
              className="bg-obsidian/80 border border-midnight-teal text-white p-3 rounded-full hover:bg-rose-600 hover:border-rose-500 transition-colors cursor-pointer"
            >
              <X size={24} />
            </button>
          </div>

          <motion.div 
            initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-full max-h-[85vh] flex flex-col items-center justify-center bg-obsidian border border-midnight-teal/40 rounded-3xl p-3 shadow-2xl overflow-hidden"
          >
            <img 
              src={lightboxImage} 
              alt={lightboxTitle} 
              className="max-w-[90vw] max-h-[70vh] rounded-2xl object-contain select-none"
              referrerPolicy="no-referrer"
            />
            <div className="mt-4 text-center px-4 mb-2">
              <h3 className="text-base font-extrabold text-cyber-cyan">{lightboxTitle}</h3>
              <div className="font-mono text-xs mt-2 px-2.5 py-1 bg-cyber-cyan/15 border border-cyber-cyan/25 text-cyber-cyan rounded-lg inline-block uppercase tracking-wider font-extrabold leading-none">
                {formatDisplayCode(getCategoryCode(selectedModel, category), language)}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </motion.div>
  );
}


