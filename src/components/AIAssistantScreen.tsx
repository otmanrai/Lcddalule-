import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Sparkles, Search } from 'lucide-react';
import Markdown from 'react-markdown';
import { translations } from '../lib/translations';
import { getCachedResponse, setCachedResponse } from '../lib/aiCacheClient';
import { fetchWithRetry } from '../lib/fetchWithRetry';

export function AIAssistantScreen({ onBack, initialPrompt, onClearInitialPrompt }: any) {
  const language = localStorage.getItem('app_language') === 'en' ? 'en' : 'ar';
  const t = translations[language];
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    { 
      role: 'ai', 
      text: language === 'ar' 
        ? 'أهلاً بك في المساعد الذكي لقاعدة LCD DALULE. كيف يمكنني مساعدتك في مطابقة وبدائل غيار الهواتف والشاشات اليوم؟ يمكنك السؤال عن أي موديل غير موجود في القائمة وسأبحث لك عن مطابقاته فوراً.' 
        : 'Welcome to LCD DALULE AI Assistant. How can I assist you with matching phone parts or finding compatible screens today? You can ask about any phone model not currently listed and I will find its cross-compatibility instantly.' 
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);

  const sendMessage = async (userMessage: string, currentHistory: any[] = messages) => {
    if (!userMessage.trim()) return;
    const newMessages = [...currentHistory, { role: 'user', text: userMessage.trim() }];
    setMessages(newMessages);
    setInput('');
    setIsTyping(true);

    try {
      // مفتاح الكاش يشمل نص السؤال وسياق المحادثة، حتى لا يُستخدم رد قديم
      // من محادثة مختلفة. الكاش في الذاكرة فقط (يُمسح عند تحديث الصفحة).
      const historyForCache = currentHistory.slice(1).map((m: any) => `${m.role}:${m.text || ''}`).join('\n');
      const cacheKey = `${language}\n${historyForCache}\nUSER:${userMessage.trim()}`;

      // فحص الكاش المحلي أولاً - إذا كان هناك رد سابق، نستخدمه مباشرة
      const cached = getCachedResponse(cacheKey);
      
      if (cached) {
        setMessages([...newMessages, { 
          role: 'ai', 
          text: cached
        }]);
        setIsTyping(false);
        return;
      }

      const response = await fetchWithRetry("/api/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage.trim(),
          history: currentHistory.slice(1),
        }),
      }, { timeoutMs: 120_000, retries: 1 });

      if (!response.ok) {
        throw new Error("HTTP error " + response.status);
      }

      const data = await response.json();
      const aiResponse = data?.text || (language === 'ar' ? 'عذراً، لم أستطع الحصول على رد مناسب.' : 'Sorry, I couldn\'t retrieve an appropriate response.');
      
      // حفظ الرد في الكاش المحلي
      setCachedResponse(cacheKey, aiResponse);
      
      setMessages([...newMessages, { 
        role: 'ai', 
        text: aiResponse
      }]);
    } catch (e: any) {
      console.error("AI Assistant response failed:", e);
      const errText = language === 'ar'
        ? "عذراً، حدث خطأ أثناء التحدث مع الخادم الذكي. يرجى مراجعة اتصالك ومحاولة إرسال الرسالة ثانية."
        : "Sorry, an error occurred while connecting to the smart server. Please verify your connection and try again.";
      setMessages([...newMessages, { 
        role: 'ai', 
        text: errText
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  useEffect(() => {
    if (initialPrompt && initialPrompt.trim()) {
      const promptToSend = initialPrompt.trim();
      if (onClearInitialPrompt) {
        onClearInitialPrompt();
      }
      sendMessage(promptToSend);
    }
  }, [initialPrompt]);

  const handleSend = () => {
    sendMessage(input);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="flex flex-col flex-1 h-full min-h-0 space-y-4 text-right"
      dir={language === 'ar' ? 'rtl' : 'ltr'}
    >
      <div className="flex items-center gap-4 text-[var(--app-ink)] p-2">
        <button type="button" aria-label={language === 'ar' ? 'رجوع' : 'Back'} onClick={onBack} className="p-2 hover:bg-slate-teal border border-midnight-teal rounded-full transition-colors shrink-0 cursor-pointer">
          <ArrowLeft size={24} className="rtl:rotate-180" />
        </button>
        <div className="flex-1 flex flex-col items-center">
          <div className="flex items-center gap-2">
            <Sparkles size={18} className="text-cyber-cyan animate-bounce" />
            <h2 className="text-xl font-bold font-display text-cyber-cyan">{language === 'ar' ? 'المساعد الذكي لكشف التوافق' : 'Compatibility AI Assistant'}</h2>
          </div>
          <span className="text-[10px] uppercase tracking-widest text-cyber-cyan font-black">Powered by DeepSeek AI</span>
        </div>
      </div>

      <div className="flex-1 bg-slate-teal/60 backdrop-blur-xl rounded-[40px] border border-midnight-teal p-6 overflow-y-auto space-y-4 custom-scrollbar">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`} dir={language === 'ar' ? 'rtl' : 'ltr'}>
            <div 
              className={`max-w-[85%] p-4 rounded-[20px] text-xs font-semibold shadow-md leading-relaxed ${
                m.role === 'user' 
                  ? 'bg-gradient-to-r from-cyber-cyan to-cyan-500 text-[var(--app-on-accent)] font-black rounded-tr-none text-right' 
                  : 'bg-obsidian text-[var(--app-ink)] border border-midnight-teal rounded-tl-none text-right'
              }`}
              style={{
                unicodeBidi: 'plaintext',
                textAlign: language === 'ar' ? 'right' : 'left'
              }}
            >
              {m.role === 'user' ? (
                m.text
              ) : (
                <div className="markdown-body">
                  <Markdown
                    components={{
                      ul: ({node, ...props}) => <ul className="list-disc list-inside space-y-1.5 my-2 rtl:text-right ltr:text-left" style={{ paddingInlineStart: '0.5rem' }} {...props} />,
                      ol: ({node, ...props}) => <ol className="list-decimal list-inside space-y-1.5 my-2 rtl:text-right ltr:text-left" style={{ paddingInlineStart: '0.5rem' }} {...props} />,
                      li: ({node, ...props}) => <li className="mb-1 leading-relaxed text-[var(--app-ink)] font-semibold" {...props} />,
                      p: ({node, ...props}) => <p className="mb-2 last:mb-0 leading-relaxed text-[var(--app-ink)] font-semibold" {...props} />,
                      strong: ({node, ...props}) => <strong className="text-cyber-cyan font-black text-[11px] bg-cyber-cyan/15 border border-cyber-cyan/35 px-1.5 py-0.5 rounded mx-0.5 inline-block shrink-0" style={{ direction: 'ltr', unicodeBidi: 'embed' }} {...props} />,
                    }}
                  >
                    {m.text}
                  </Markdown>
                </div>
              )}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-obsidian/60 border border-midnight-teal text-cyber-cyan p-3 rounded-2xl rounded-tl-none italic text-[10px] animate-pulse">
              {language === 'ar' ? 'جاري تجهيز الإجابة وبحث البيانات...' : 'AI is thinking and searching database...'}
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-2 items-center bg-slate-teal p-2.5 rounded-[25px] shadow-2xl border border-midnight-teal">
        <input 
          aria-label={language === 'ar' ? 'سؤال للمساعد الذكي' : 'Ask the AI assistant'}
          className="flex-1 p-3 text-xs outline-none bg-transparent font-bold text-[var(--app-ink)] placeholder-gray-green rtl:text-right ltr:text-left"
          placeholder={language === 'ar' ? "اسأل المساعد الذكي عن توافق الشاشات والقطع..." : "Ask AI about screen & parts compatibility..."}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
        />
        <button 
          type="button"
          aria-label={language === 'ar' ? 'إرسال الرسالة' : 'Send message'}
          onClick={handleSend}
          className="bg-gradient-to-r from-cyber-cyan to-cyan-500 text-[var(--app-on-accent)] p-3 rounded-full shadow-lg active:scale-90 transition-all cursor-pointer font-bold"
        >
          <Search size={18} />
        </button>
      </div>
    </motion.div>
  );
}
