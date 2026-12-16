import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Loader2, Upload } from 'lucide-react';

export function AddSuggestionModal({ onClose, onAdd }: any) {
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [code, setCode] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [compressing, setCompressing] = useState(false);

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('الرجاء اختيار ملف صورة صالح.');
      return;
    }
    setCompressing(true);
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 450;
        const MAX_HEIGHT = 450;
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
        ctx?.drawImage(img, 0, 0, width, height);
        const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7);
        setImageUrl(compressedBase64);
        setCompressing(false);
      };
      img.onerror = () => {
        setCompressing(false);
        alert('حدث خطأ أثناء معالجة الصورة.');
      };
    };
    reader.onerror = () => {
      setCompressing(false);
      alert('حدث خطأ أثناء قراءة الملف.');
    };
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (brand && model && code) {
      onAdd(brand, model, code, imageUrl);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center px-6">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="absolute inset-0 bg-obsidian/75 backdrop-blur-md"
        onClick={onClose}
      />
      <motion.div 
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-slate-teal border border-midnight-teal max-w-lg w-full rounded-[35px] p-8 relative z-[61] shadow-2xl space-y-5 font-sans"
      >
        <div className="text-center space-y-1">
          <h3 className="text-xl font-bold font-display text-[var(--app-ink)]">إضافة اقتراح توافق</h3>
          <p className="text-xs text-gray-green uppercase tracking-widest font-black leading-none pt-1">ساهم مع مجتمع فنيين الصيانة</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-green uppercase block text-right">اسم الشركة (Brand)</label>
            <input 
              required
              dir="rtl"
              className="w-full p-3.5 bg-obsidian border border-midnight-teal text-[var(--app-ink)] placeholder-gray-green rounded-xl outline-none focus:ring-1 focus:ring-cyber-cyan/30 focus:border-cyber-cyan/40 text-sm font-bold transition-all font-sans"
              placeholder="مثال: Infinix"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-green uppercase block text-right">الموديل (Model)</label>
            <input 
              required
              dir="rtl"
              className="w-full p-3.5 bg-obsidian border border-midnight-teal text-[var(--app-ink)] placeholder-gray-green rounded-xl outline-none focus:ring-1 focus:ring-cyber-cyan/30 focus:border-cyber-cyan/40 text-sm font-bold transition-all font-sans"
              placeholder="مثال: Hot 40 Pro"
              value={model}
              onChange={(e) => setModel(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-green uppercase block text-right">الموديل المتوافق (Compatible Model)</label>
            <input 
              required
              dir="rtl"
              className="w-full p-3.5 bg-obsidian border border-midnight-teal text-[var(--app-ink)] placeholder-gray-green rounded-xl outline-none focus:ring-1 focus:ring-cyber-cyan/30 focus:border-cyber-cyan/40 text-sm font-bold transition-all font-sans"
              placeholder="مثال: Hot 40 Pro أو C55"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-green uppercase block text-right">صورة الشاشة المتطابقة (اختياري)</label>
            <div 
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-xl p-3.5 text-center transition-all relative ${
                isDragging 
                  ? 'border-cyber-cyan bg-cyber-cyan/10' 
                  : imageUrl 
                    ? 'border-emerald-500/50 bg-[var(--app-good-soft)]' 
                    : 'border-midnight-teal hover:border-cyber-cyan/40 hover:bg-slate-teal/30'
              }`}
            >
              {compressing ? (
                <div className="py-3 flex flex-col items-center justify-center gap-2">
                  <Loader2 className="animate-spin text-cyber-cyan" size={20} />
                  <span className="text-[10px] text-gray-green font-bold">جاري ضغط ومعالجة الصورة...</span>
                </div>
              ) : imageUrl ? (
                <div className="flex flex-col items-center gap-2">
                  <img src={imageUrl} alt="Preview" className="w-20 h-20 object-cover rounded-lg border border-midnight-teal shadow-md" />
                  <button 
                    type="button"
                    onClick={() => setImageUrl('')}
                    className="text-[10px] font-bold text-[var(--app-danger)] bg-[var(--app-danger-soft)] border border-rose-500/30 px-3 py-1 rounded-full hover:bg-[var(--app-danger-soft)] transition-colors"
                  >
                    حذف الصورة
                  </button>
                </div>
              ) : (
                <label htmlFor="suggestion-image-upload" className="cursor-pointer block py-2 space-y-1">
                  <input 
                    type="file" 
                    id="suggestion-image-upload" 
                    accept="image/*" 
                    className="hidden" 
                    onChange={handleFileChange} 
                  />
                  <div className="flex justify-center">
                    <Upload size={18} className="text-cyber-cyan/80 animate-pulse" />
                  </div>
                  <div className="text-xs font-bold text-[var(--app-ink)]">اسحب وأسقط صورة الشاشة هنا، أو اضغط للتصفح</div>
                  <div className="text-[9px] text-gray-green">تدعم صور الكابلات، الفلكسات، شريحة الأي سي، أو الموديلات المطابقة</div>
                </label>
              )}
            </div>
          </div>

          <div className="flex gap-3 pt-3">
            <button 
              type="button"
              onClick={onClose}
              className="flex-1 py-3 text-gray-green hover:text-[var(--app-ink)] font-bold text-sm transition-colors cursor-pointer"
            >
              إلغاء
            </button>
            <button 
              type="submit"
              className="flex-[2] py-3 bg-gradient-to-r from-cyber-cyan to-cyan-500 text-[var(--app-on-accent)] rounded-2xl font-black shadow-lg hover:brightness-110 transition-all text-sm cursor-pointer"
            >
              نشر للمجتمع
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
