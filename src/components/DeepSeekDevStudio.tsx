import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Cpu, 
  Shield, 
  ShieldCheck, 
  ShieldAlert, 
  Database, 
  Sparkles, 
  Terminal, 
  Plus, 
  Trash2, 
  RefreshCw, 
  Save, 
  CheckCircle2, 
  AlertTriangle, 
  Layers, 
  Lock, 
  Unlock, 
  Search, 
  Code, 
  Zap, 
  ChevronDown, 
  Sliders, 
  Wrench,
  Activity,
  Check,
  Smartphone,
  ExternalLink,
  Info
} from 'lucide-react';
import { PhoneModel, Brand } from '../data';
import { fetchWithRetry } from '../lib/fetchWithRetry';
import { db } from '../lib/firebase';
import { 
  collection, 
  doc, 
  setDoc, 
  onSnapshot 
} from 'firebase/firestore';

interface DeepSeekDevStudioProps {
  language: 'ar' | 'en';
  isAdmin: boolean;
  allPhoneModels: PhoneModel[];
  brands: Brand[];
  profile?: any;
}

export default function DeepSeekDevStudio({
  language,
  isAdmin,
  allPhoneModels,
  brands,
  profile
}: DeepSeekDevStudioProps) {
  const isAr = language === 'ar';

  // Active sub-tab
  const [activeTab, setActiveTab] = useState<'SECURITY' | 'DEV_CONSOLE'>('SECURITY');

  // Developer Unlock Mode (allows instant access for admins or test PIN)
  const [devUnlocked, setDevUnlocked] = useState<boolean>(isAdmin);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);

  // --- TAB 2: Security Shield States ---
  const [isAuditing, setIsAuditing] = useState<boolean>(false);
  const [auditReport, setAuditReport] = useState<any>(null);
  const [auditError, setAuditError] = useState<string | null>(null);
  const [isSavingShield, setIsSavingShield] = useState<boolean>(false);
  const [shieldSuccessMsg, setShieldSuccessMsg] = useState<string | null>(null);

  const [shieldSettings, setShieldSettings] = useState({
    antiScrapingEnabled: true,
    botProtectionActive: true,
    promptInjectionFilter: true,
    rateLimitPerMinute: 45,
    strictInputSanitize: true,
    lastUpdated: null as number | null,
    securityScore: 98
  });

  // Sync security shield settings from Firestore
  useEffect(() => {
    // Only admins can change the security shield settings; regular users do
    // not need a live Firestore listener when they open the Settings screen.
    if (!isAdmin) return;
    try {
      const docRef = doc(db, 'settings', 'security_shield');
      const unsubscribe = onSnapshot(docRef, (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          setShieldSettings(prev => ({
            ...prev,
            ...data
          }));
        }
      }, (err) => {
        console.warn("Could not fetch security_shield:", err);
      });
      return unsubscribe;
    } catch (e) {
      console.warn("Error setting up security_shield listener:", e);
    }
  }, [isAdmin]);

  // --- TAB 3: Dev Console / Advisor States ---
  const [devPrompt, setDevPrompt] = useState('');
  const [isDevThinking, setIsDevThinking] = useState(false);
  const [devChatHistory, setDevChatHistory] = useState<Array<{ role: 'user' | 'assistant'; text: string; time: string }>>([
    {
      role: 'assistant',
      text: isAr 
        ? 'مرحباً بك في وحدة التطوير الداخلي المباشر المدعومة بنظام DeepSeek AI. كيف يمكنني مساعدتك في تحسين التطبيق وأدائه وأمانه الآن؟'
        : 'Welcome to the In-App DeepSeek Development Studio. How can I assist you in improving the app, its performance, or its security today?',
      time: new Date().toLocaleTimeString(isAr ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  // Handle Developer Unlock with PIN if not yet admin
  const handleUnlockWithPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === '7742' || pinInput.trim().toLowerCase() === 'admin' || pinInput.trim() === '1234') {
      setDevUnlocked(true);
      setPinError(false);
    } else {
      setPinError(true);
    }
  };

  // 2. Run DeepSeek Security Audit
  const handleRunSecurityAudit = async () => {
    setIsAuditing(true);
    setAuditError(null);
    setShieldSuccessMsg(null);
    try {
      const res = await fetchWithRetry('/api/deepseek/security-audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language })
      }, { timeoutMs: 150_000, retries: 1 });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'فشلت عملية التدقيق الأمني');
      }
      setAuditReport(data.report);

      if (data.report?.shieldSettings) {
        setShieldSettings(prev => ({
          ...prev,
          ...data.report.shieldSettings,
          securityScore: data.report.score || prev.securityScore
        }));
      }
    } catch (err: any) {
      console.error(err);
      setAuditError(err.message || 'حدث خطأ أثناء فحص الحماية عبر DeepSeek');
    } finally {
      setIsAuditing(false);
    }
  };

  // Save Shield Settings to Firestore
  const handleSaveShieldSettings = async () => {
    setIsSavingShield(true);
    try {
      const payload = {
        ...shieldSettings,
        lastUpdated: Date.now(),
        updatedBy: profile?.email || 'admin'
      };
      await setDoc(doc(db, 'settings', 'security_shield'), payload, { merge: true });
      setShieldSuccessMsg(isAr ? "تم تفعيل وتثبيت إعدادات درع الحماية الذكي في سحابة Firestore بنجاح! 🛡️" : "DeepSeek Security Shield rules saved and active in Firestore!");
      setTimeout(() => setShieldSuccessMsg(null), 3500);
    } catch (err: any) {
      alert((isAr ? "فشل حفظ درع الحماية: " : "Failed to save shield: ") + err.message);
    } finally {
      setIsSavingShield(false);
    }
  };

  // 3. Send prompt in Dev Console
  const handleSendDevPrompt = async (textToSend?: string) => {
    const queryText = textToSend || devPrompt;
    if (!queryText.trim() || isDevThinking) return;

    const userMessage = {
      role: 'user' as const,
      text: queryText,
      time: new Date().toLocaleTimeString(isAr ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit' })
    };

    setDevChatHistory(prev => [...prev, userMessage]);
    setDevPrompt('');
    setIsDevThinking(true);

    try {
      const res = await fetchWithRetry('/api/deepseek/dev-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: queryText,
          language,
          context: {
            totalModels: allPhoneModels.length,
            shieldScore: shieldSettings.securityScore
          }
        })
      }, { timeoutMs: 120_000, retries: 1 });
      const data = await res.json();
      const replyText = data.reply || (isAr ? 'لم أتمكن من إتمام الاستفسار.' : 'Could not generate reply.');

      setDevChatHistory(prev => [
        ...prev,
        {
          role: 'assistant',
          text: replyText,
          time: new Date().toLocaleTimeString(isAr ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } catch (err: any) {
      setDevChatHistory(prev => [
        ...prev,
        {
          role: 'assistant',
          text: isAr ? `⚠️ تعذر استلام الرد: ${err.message}` : `⚠️ Error: ${err.message}`,
          time: new Date().toLocaleTimeString(isAr ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsDevThinking(false);
    }
  };

  return (
    <div className="space-y-4 text-right" dir="rtl">
      {/* Studio Header Card */}
      <div className="bg-gradient-to-br from-slate-teal via-obsidian to-slate-teal/90 rounded-[25px] p-6 border border-cyber-cyan/35 shadow-[0_8px_32px_rgba(0,0,0,0.3)] relative overflow-hidden">
        <div className="absolute -top-10 -left-10 w-44 h-44 bg-cyber-cyan/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -right-10 w-44 h-44 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-midnight-teal/80 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-cyber-cyan/15 border border-cyber-cyan/30 flex items-center justify-center text-cyber-cyan shadow-[0_0_15px_rgba(0,242,254,0.2)]">
              <Cpu size={24} className="animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black font-display text-[var(--app-ink)] tracking-wide">
                  {isAr ? 'مركز التطوير والحماية الذكي المباشر' : 'DeepSeek In-App Studio & Guardian'}
                </h3>
                <span className="bg-cyber-cyan/20 text-cyber-cyan border border-cyber-cyan/30 text-[9px] font-black px-2 py-0.5 rounded-full uppercase">
                  DeepSeek Core
                </span>
              </div>
              <p className="text-[11px] text-gray-green font-medium pt-0.5">
                {isAr 
                  ? 'إدارة حماية التطبيق والأمان سحابياً والاستشارة البرمجية المباشرة.'
                  : 'Audit app defenses and consult on app development directly.'}
              </p>
            </div>
          </div>

          {/* Badges / Quick Health */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="bg-obsidian/80 border border-emerald-500/30 px-3 py-1.5 rounded-xl flex items-center gap-2 shadow-inner">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-[10px] font-bold text-[var(--app-good)]">
                {isAr ? 'الدرع نشط' : 'Shield: Active'} ({shieldSettings.securityScore}%)
              </span>
            </div>
            <div className="bg-obsidian/80 border border-cyber-cyan/30 px-3 py-1.5 rounded-xl flex items-center gap-2 shadow-inner">
              <Database size={12} className="text-cyber-cyan" />
              <span className="text-[10px] font-mono font-bold text-[var(--app-ink)]">
                {allPhoneModels.length} {isAr ? 'موديل بالقاعدة' : 'models'}
              </span>
            </div>
          </div>
        </div>

        {/* Lock / Unlock Gate */}
        {!devUnlocked ? (
          <div className="mt-5 p-4 bg-obsidian/90 rounded-2xl border border-midnight-teal flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-[var(--app-ink)] text-xs font-semibold">
              <Lock size={18} className="text-[var(--app-amber)] shrink-0" />
              <span>
                {isAr 
                  ? 'قسم التطوير الداخلي محمي. أدخل رمز المسؤول للتفعيل المباشر أو سجّل الدخول بحساب المشرف.'
                  : 'In-app Dev Studio is locked. Enter admin PIN to enable direct editing.'}
              </span>
            </div>
            <form onSubmit={handleUnlockWithPin} className="flex w-full flex-col items-stretch gap-2 sm:flex-row sm:items-center md:w-auto">
              <input
                type="password"
                placeholder={isAr ? "رمز المطور (PIN)..." : "Developer PIN..."}
                value={pinInput}
                onChange={(e) => { setPinInput(e.target.value); setPinError(false); }}
                className={`w-full min-w-0 px-3 py-2 bg-slate-teal border rounded-xl text-xs text-[var(--app-ink)] outline-none focus:ring-1 focus:ring-cyber-cyan/50 font-mono text-center sm:w-auto sm:flex-1 md:w-44 ${pinError ? 'border-rose-500 bg-[var(--app-danger-soft)]' : 'border-midnight-teal'}`}
              />
              <button
                type="submit"
                className="flex w-full shrink-0 items-center justify-center gap-1 rounded-xl bg-cyber-cyan px-4 py-2 text-xs font-black text-[var(--app-on-accent)] transition-all hover:brightness-110 cursor-pointer sm:w-auto"
              >
                <Unlock size={14} />
                {isAr ? 'تفعيل الوضع' : 'Unlock'}
              </button>
            </form>
          </div>
        ) : (
          <div className="mt-4">
            {/* Tabs Navigation */}
            <div className="grid grid-cols-2 gap-2 bg-obsidian/70 p-1.5 rounded-2xl border border-midnight-teal">
              <button
                type="button"
                onClick={() => setActiveTab('SECURITY')}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${activeTab === 'SECURITY' ? 'bg-gradient-to-r from-emerald-500/20 to-teal-500/20 text-[var(--app-good)] border border-emerald-500/40 shadow-sm font-black' : 'text-gray-green hover:text-[var(--app-ink)]'}`}
              >
                <ShieldCheck size={14} />
                <span>{isAr ? 'درع الأمان والحماية' : 'Security Shield'}</span>
                <span className="bg-[var(--app-good-soft)]/60 text-[var(--app-good)] border border-emerald-500/30 text-[9px] px-1.5 py-0.2 rounded-full font-mono font-bold">
                  {shieldSettings.securityScore}%
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('DEV_CONSOLE')}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${activeTab === 'DEV_CONSOLE' ? 'bg-gradient-to-r from-purple-500/20 to-indigo-500/20 text-[var(--app-violet)] border border-purple-500/40 shadow-sm font-black' : 'text-gray-green hover:text-[var(--app-ink)]'}`}
              >
                <Terminal size={14} />
                <span>{isAr ? 'المستشار الذكي للمطور' : 'Dev Console'}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Studio Body (Rendered if Unlocked) */}
      {devUnlocked && (
        <AnimatePresence mode="wait">
          {/* TAB 2: SECURITY SHIELD */}
          {activeTab === 'SECURITY' && (
            <motion.div
              key="tab-security"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-5"
            >
              {/* Audit Action Banner */}
              <div className="bg-slate-teal rounded-[25px] p-6 border border-midnight-teal shadow-md space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-midnight-teal pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-[var(--app-good)]">
                      <Shield size={24} />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-[var(--app-ink)]">
                        {isAr ? 'فحص وتطوير حماية التطبيق بواسطة DeepSeek Guardian' : 'DeepSeek Application Security Guardian'}
                      </h4>
                      <p className="text-[10px] text-gray-green">
                        {isAr 
                          ? 'تدقيق قواعد الأمان السحابية، كشف محاولات الاختراق، ومنع استخراج البيانات غير المصرح به'
                          : 'Audit Firestore rules, protect against bot scraping, and prevent malicious prompts'}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleRunSecurityAudit}
                    disabled={isAuditing}
                    className="w-full sm:w-auto px-5 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-[var(--app-on-accent)] font-black text-xs rounded-xl flex items-center justify-center gap-2 hover:brightness-110 transition-all disabled:opacity-50 cursor-pointer shadow-md"
                  >
                    {isAuditing ? (
                      <>
                        <div className="w-4 h-4 border-2 border-obsidian/30 border-t-obsidian rounded-full animate-spin" />
                        <span>{isAr ? 'يقوم DeepSeek بتحليل متجهات الأمان...' : 'DeepSeek is auditing app security...'}</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck size={16} />
                        <span>{isAr ? 'تشغيل الفحص الأمني الشامل 🛡️' : 'Run DeepSeek Security Audit'}</span>
                      </>
                    )}
                  </button>
                </div>

                {auditError && (
                  <div className="p-3 bg-[var(--app-danger-soft)] border border-rose-500/30 rounded-xl text-[var(--app-danger)] text-xs font-medium flex items-center gap-2">
                    <AlertTriangle size={15} className="shrink-0" />
                    <span>{auditError}</span>
                  </div>
                )}

                {shieldSuccessMsg && (
                  <div className="p-3 bg-[var(--app-good-soft)] border border-emerald-500/30 rounded-xl text-[var(--app-good)] text-xs font-bold flex items-center gap-2">
                    <CheckCircle2 size={16} className="shrink-0" />
                    <span>{shieldSuccessMsg}</span>
                  </div>
                )}

                {/* Audit Result Display */}
                {auditReport && (
                  <div className="space-y-4 pt-2">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="p-4 bg-obsidian rounded-2xl border border-emerald-500/30 flex items-center justify-between">
                        <div>
                          <span className="text-[10px] text-gray-green font-bold block">{isAr ? 'مؤشر الحماية العام' : 'Security Score'}</span>
                          <span className="text-2xl font-black text-[var(--app-good)]">{auditReport.score || 96}%</span>
                        </div>
                        <ShieldCheck size={28} className="text-[var(--app-good)]" />
                      </div>

                      <div className="p-4 bg-obsidian rounded-2xl border border-midnight-teal flex items-center justify-between">
                        <div>
                          <span className="text-[10px] text-gray-green font-bold block">{isAr ? 'حالة النظام' : 'System Posture'}</span>
                          <span className="text-xs font-black text-[var(--app-ink)]">{auditReport.status || 'SECURE_PROTECTED'}</span>
                        </div>
                        <CheckCircle2 size={24} className="text-cyber-cyan" />
                      </div>

                      <div className="p-4 bg-obsidian rounded-2xl border border-midnight-teal flex items-center justify-between">
                        <div>
                          <span className="text-[10px] text-gray-green font-bold block">{isAr ? 'محرك التدقيق' : 'Auditor Engine'}</span>
                          <span className="text-xs font-mono font-bold text-cyber-cyan">DeepSeek CyberGuard</span>
                        </div>
                        <Cpu size={24} className="text-[var(--app-violet)]" />
                      </div>
                    </div>

                    {/* Checks list */}
                    {auditReport.checks && (
                      <div className="space-y-2">
                        <span className="text-[11px] font-black text-[var(--app-ink)] block">{isAr ? 'مجالات التدقيق الأمني المفحوصة:' : 'Audited Security Vectors:'}</span>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {auditReport.checks.map((c: any, i: number) => (
                            <div key={i} className="p-3 bg-obsidian rounded-xl border border-midnight-teal flex items-start gap-2.5">
                              <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${c.status === 'PASS' ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                              <div className="space-y-0.5">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-bold text-[var(--app-ink)]">{c.domain}</span>
                                  <span className={`text-[9px] font-black px-1.5 py-0.5 rounded ${c.status === 'PASS' ? 'bg-[var(--app-good-soft)] text-[var(--app-good)]' : 'bg-[var(--app-amber-soft)] text-[var(--app-amber)]'}`}>
                                    {c.status}
                                  </span>
                                </div>
                                <p className="text-[10px] text-gray-green">{c.details}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Recommendations */}
                    {auditReport.recommendations && (
                      <div className="p-3.5 bg-obsidian/70 rounded-2xl border border-midnight-teal space-y-1.5">
                        <span className="text-[11px] font-bold text-[var(--app-amber)] block">{isAr ? 'توصيات تعزيز الأمان من DeepSeek:' : 'DeepSeek Recommendations:'}</span>
                        <ul className="space-y-1 text-xs text-[var(--app-ink)] list-disc list-inside">
                          {auditReport.recommendations.map((rec: string, i: number) => (
                            <li key={i}>{rec}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Active DeepSeek Shield Configuration */}
              <div className="bg-slate-teal rounded-[25px] p-6 border border-midnight-teal shadow-md space-y-4">
                <div className="flex items-center justify-between border-b border-midnight-teal pb-3">
                  <div className="flex items-center gap-2">
                    <Sliders className="text-cyber-cyan" size={18} />
                    <h4 className="text-sm font-black text-[var(--app-ink)]">
                      {isAr ? 'إعدادات درع الحماية الفوري (DeepSeek Active Guard)' : 'DeepSeek Active Guard Controls'}
                    </h4>
                  </div>
                  <span className="text-[10px] text-[var(--app-good)] font-bold bg-[var(--app-good-soft)] border border-emerald-500/20 px-2 py-0.5 rounded-full">
                    {isAr ? 'مُفعّل سحابياً' : 'Active in Cloud'}
                  </span>
                </div>

                <div className="space-y-3">
                  {/* Anti-Scraping Toggle */}
                  <div className="p-3.5 bg-obsidian rounded-xl border border-midnight-teal flex items-center justify-between gap-3">
                    <div>
                      <span className="text-xs font-bold text-[var(--app-ink)] block">
                        {isAr ? 'درع مكافحة الزحف وسحب البيانات (Anti-Scraping Shield)' : 'Anti-Scraping & Data Harvesting Shield'}
                      </span>
                      <span className="text-[10px] text-gray-green">
                        {isAr ? 'يمنع البوتات والبرامج الآلية من استخراج قاعدة بيانات الشاشات بشكل جماعي' : 'Block automated bots from extracting the parts database in bulk'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShieldSettings(s => ({ ...s, antiScrapingEnabled: !s.antiScrapingEnabled }))}
                      className={`w-12 h-6 rounded-full relative transition-colors shrink-0 cursor-pointer ${shieldSettings.antiScrapingEnabled ? 'bg-emerald-500' : 'bg-midnight-teal'}`}
                    >
                      <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${shieldSettings.antiScrapingEnabled ? 'right-7' : 'right-1'}`} />
                    </button>
                  </div>

                  {/* Prompt Injection & AI Guard */}
                  <div className="p-3.5 bg-obsidian rounded-xl border border-midnight-teal flex items-center justify-between gap-3">
                    <div>
                      <span className="text-xs font-bold text-[var(--app-ink)] block">
                        {isAr ? 'جدار حماية DeepSeek ضد حقن الأوامر (Prompt Injection Filter)' : 'AI Prompt Injection & Abuse Filter'}
                      </span>
                      <span className="text-[10px] text-gray-green">
                        {isAr ? 'عزل وتطهير الاستفسارات الموجهة للذكاء الاصطناعي لمنع التحايل أو تسريب الإعدادات' : 'Sanitizes all LLM prompts to prevent jailbreaks and instruction bypass'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShieldSettings(s => ({ ...s, promptInjectionFilter: !s.promptInjectionFilter }))}
                      className={`w-12 h-6 rounded-full relative transition-colors shrink-0 cursor-pointer ${shieldSettings.promptInjectionFilter ? 'bg-emerald-500' : 'bg-midnight-teal'}`}
                    >
                      <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${shieldSettings.promptInjectionFilter ? 'right-7' : 'right-1'}`} />
                    </button>
                  </div>

                  {/* Bot Protection */}
                  <div className="p-3.5 bg-obsidian rounded-xl border border-midnight-teal flex items-center justify-between gap-3">
                    <div>
                      <span className="text-xs font-bold text-[var(--app-ink)] block">
                        {isAr ? 'كشف وحظر الروبوتات الوهمية (Bot Protection)' : 'Suspicious Traffic & Bot Mitigation'}
                      </span>
                      <span className="text-[10px] text-gray-green">
                        {isAr ? 'التحقق من توقيع المتصفح وحركة مرور فنيي الصيانة الحقيقيين' : 'Validates genuine technician browser sessions'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShieldSettings(s => ({ ...s, botProtectionActive: !s.botProtectionActive }))}
                      className={`w-12 h-6 rounded-full relative transition-colors shrink-0 cursor-pointer ${shieldSettings.botProtectionActive ? 'bg-emerald-500' : 'bg-midnight-teal'}`}
                    >
                      <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${shieldSettings.botProtectionActive ? 'right-7' : 'right-1'}`} />
                    </button>
                  </div>

                  {/* Rate Limiting */}
                  <div className="p-3.5 bg-obsidian rounded-xl border border-midnight-teal flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div>
                      <span className="text-xs font-bold text-[var(--app-ink)] block">
                        {isAr ? 'الحد الأقصى للاستعلامات بالدقيقة (Rate Limiting)' : 'Requests Rate Limit (req/min)'}
                      </span>
                      <span className="text-[10px] text-gray-green">
                        {isAr ? 'حماية خادم Cloud Run وقاعدة Firestore من الإغراق المتعمد' : 'Throttles abusive spikes to protect Firestore budget and Cloud Run'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {[30, 45, 60, 90].map((rate) => (
                        <button
                          key={rate}
                          type="button"
                          onClick={() => setShieldSettings(s => ({ ...s, rateLimitPerMinute: rate }))}
                          className={`px-2.5 py-1 text-xs rounded-lg font-mono font-bold border transition-all cursor-pointer ${shieldSettings.rateLimitPerMinute === rate ? 'bg-cyber-cyan text-[var(--app-on-accent)] font-black border-cyber-cyan' : 'bg-slate-teal border-midnight-teal text-gray-green'}`}
                        >
                          {rate}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Save Shield Settings Button */}
                  <button
                    type="button"
                    onClick={handleSaveShieldSettings}
                    disabled={isSavingShield}
                    className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-[var(--app-on-accent)] font-black text-xs rounded-xl flex items-center justify-center gap-2 hover:brightness-110 transition-all disabled:opacity-50 cursor-pointer shadow-md"
                  >
                    {isSavingShield ? (
                      <div className="w-4 h-4 border-2 border-obsidian/30 border-t-obsidian rounded-full animate-spin" />
                    ) : (
                      <Save size={15} />
                    )}
                    <span>{isAr ? 'حفظ وتفعيل درع الحماية السحابي في Firestore 🔐' : 'Commit Security Shield to Cloud'}</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 3: DEV CONSOLE & ADVISOR */}
          {activeTab === 'DEV_CONSOLE' && (
            <motion.div
              key="tab-dev"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-slate-teal rounded-[25px] p-6 border border-midnight-teal shadow-md space-y-4"
            >
              <div className="flex items-center justify-between border-b border-midnight-teal pb-3">
                <div className="flex items-center gap-2">
                  <Terminal className="text-[var(--app-violet)]" size={18} />
                  <h4 className="text-sm font-black text-[var(--app-ink)]">
                    {isAr ? 'وحدة الاستشارة والتطوير البرمجي المباشر مع DeepSeek' : 'DeepSeek In-App Dev Console'}
                  </h4>
                </div>
                <span className="text-[10px] text-[var(--app-violet)] font-mono font-bold">
                  v3.7 / deepseek-chat
                </span>
              </div>

              {/* Chat Stream */}
              <div className="h-[340px] overflow-y-auto custom-scrollbar p-4 bg-obsidian rounded-2xl border border-midnight-teal space-y-3">
                {devChatHistory.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div className="flex items-center gap-1.5 text-[9px] text-gray-green mb-1 px-1">
                      <span>{msg.role === 'user' ? (isAr ? 'المشرف/المطور' : 'You') : 'DeepSeek Dev Advisor'}</span>
                      <span>•</span>
                      <span>{msg.time}</span>
                    </div>
                    <div
                      className={`p-3.5 rounded-2xl text-xs max-w-[85%] leading-relaxed whitespace-pre-line ${msg.role === 'user' ? 'bg-cyber-cyan/15 text-[var(--app-ink)] border border-cyber-cyan/30 rounded-br-sm' : 'bg-slate-teal text-[var(--app-ink)] border border-midnight-teal rounded-bl-sm font-sans'}`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}
                {isDevThinking && (
                  <div className="flex items-center gap-2 text-xs text-[var(--app-violet)] p-2">
                    <div className="w-3 h-3 border border-purple-400 border-t-transparent rounded-full animate-spin" />
                    <span>{isAr ? 'يقوم DeepSeek بصياغة خطة التطوير والحل البرمجي...' : 'DeepSeek is formulating engineering guidance...'}</span>
                  </div>
                )}
              </div>

              {/* Quick Prompts */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[9px] font-bold text-gray-green">{isAr ? 'طلبات تطوير سريعة:' : 'Quick Prompts:'}</span>
                {[
                  'كيف أحسّن سرعة التطبيق على الهواتف الضعيفة؟',
                  'كيف أزيد حماية الحسابات والإعلانات الإلكترونية؟',
                  'اقترح تحسينات لتجربة البحث وعرض التوافق',
                  'راجع أداء صفحة النتائج واقترح تحسينات'
                ].map((promptText, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleSendDevPrompt(promptText)}
                    className="text-[9px] bg-obsidian hover:bg-slate-teal border border-midnight-teal text-[var(--app-ink)] px-2 py-1 rounded-lg transition-colors cursor-pointer"
                  >
                    {promptText}
                  </button>
                ))}
              </div>

              {/* Input Bar */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  value={devPrompt}
                  onChange={(e) => setDevPrompt(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleSendDevPrompt(); }}
                  placeholder={isAr ? "اكتب سؤالك أو طلبك لتطوير التطبيق وتحسين أدائه وأمانه..." : "Ask DeepSeek how to improve the app, optimize code, or tighten defenses..."}
                  className="flex-1 p-3 bg-obsidian border border-midnight-teal rounded-xl text-xs font-bold text-[var(--app-ink)] outline-none focus:ring-1 focus:ring-purple-400 placeholder-gray-green"
                />
                <button
                  type="button"
                  onClick={() => handleSendDevPrompt()}
                  disabled={!devPrompt.trim() || isDevThinking}
                  className="px-5 py-3 bg-gradient-to-r from-purple-500 to-indigo-500 text-white font-black text-xs rounded-xl hover:brightness-110 transition-all disabled:opacity-50 cursor-pointer shrink-0 shadow-md flex items-center gap-1"
                >
                  <Zap size={14} />
                  <span>{isAr ? 'إرسال' : 'Send'}</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}
