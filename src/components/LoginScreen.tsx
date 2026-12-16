import React, { useState } from 'react';
import { Smartphone, AlertTriangle, User, Cpu, Save, Battery } from 'lucide-react';
import { translations } from '../lib/translations';
import { auth, signInWithGoogle, signInWithEmail, signUpWithEmail } from '../lib/firebase';

export function LoginScreen({ onGuestAccess, language, t, appBranding }: any) {
  const displayT = t || translations[language as 'ar' | 'en'] || translations['ar'];
  const loginTheme = (() => {
    try {
      return localStorage.getItem('app_theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  })();
  
  const [mode, setMode] = useState<'MAIN' | 'EMAIL_LOGIN' | 'EMAIL_REGISTER'>('MAIN');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const cleanInputs = () => {
    setEmail('');
    setPassword('');
    setName('');
    setError(null);
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      await signInWithGoogle();
    } catch (err: any) {
      console.error(err);
      const code = err.code || '';
      const message = err.message || '';
      
      if (code.includes('unauthorized-domain') || message.includes('unauthorized-domain') || message.includes('auth/unauthorized-domain')) {
        setError(
          language === 'ar'
            ? 'عذراً، هذا النطاق غير معتمد في لوحة تحكم Firebase حالياً. لحل المشكلة، يرجى إضافة هذا النطاق (Authorized Domain) في تبويب الإعدادات داخل Firebase Auth في لوحة التحكم الخاصة بك.'
            : 'Sorry, this domain is not authorized in your Firebase backend configuration. Please add this hostname to the Authorized Domains list in Firebase console -> Auth -> Settings.'
        );
      } else if (code.includes('popup-blocked') || message.includes('popup-blocked')) {
        setError(
          language === 'ar'
            ? 'تم حظر النافذة المنبثقة من قبل المتصفح. يرجى تفعيل النوافذ المنبثقة أو استخدام خيار الدخول بالبريد الإلكتروني أدناه.'
            : 'The Google Auth popup was blocked by your browser. Please enable popups or use the Email Login option below.'
        );
      } else {
        setError(
          language === 'ar'
            ? 'لم نتمكن من إكمال تسجيل الدخول عبر Google. هذا الخلل يحدث غالباً بسبب قيود ملفات تعريف الارتباط الخارجية (Iframe) في بيئة التطوير. يرجى تفعيل المتصفح لدعم الكوكيز الخارجية أو الدخول بالبريد الإلكتروني أدناه.'
            : 'Could not complete Google login. This error frequently happens in sandboxed iframes due to cookie blocking. Please enable third-party cookies or use the Email Login option below.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError(language === 'ar' ? 'يرجى ملء جميع الحقول' : 'Please fill all fields');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await signInWithEmail(email, password);
    } catch (err: any) {
      console.error(err);
      const msg = err.message || '';
      if (msg.includes('user-not-found') || msg.includes('wrong-password') || msg.includes('invalid-credential')) {
        setError(language === 'ar' ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' : 'Invalid email or password.');
      } else if (msg.includes('operation-not-allowed')) {
        setError(
          language === 'ar'
            ? 'تسجيل الدخول بالبريد غير مفعل في إعدادات Firebase. يرجى تفعيل "Email/Password" في صفحة Sign-in method في لوحة تحكم Firebase.'
            : 'Email/Password sign-in is disabled. Please enable "Email/Password" in Firebase console Authentication -> Sign-in providers.'
        );
      } else {
        setError(err.message || String(err));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !name) {
      setError(language === 'ar' ? 'يرجى ملء جميع الحقول المطلوبة' : 'Please fill all required fields');
      return;
    }
    if (password.length < 6) {
      setError(language === 'ar' ? 'يجب أن لا تقل كلمة السر عن 6 أحرف' : 'Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await signUpWithEmail(email, password, name);
    } catch (err: any) {
      console.error(err);
      const msg = err.message || '';
      if (msg.includes('email-already-in-use')) {
        setError(language === 'ar' ? 'هذا البريد الإلكتروني مستخدم بالفعل.' : 'This email is already in use.');
      } else if (msg.includes('operation-not-allowed')) {
        setError(
          language === 'ar'
            ? 'إنشاء الحساب بالبريد غير مفعل في إعدادات Firebase. يرجى تفعيل "Email/Password" في لوحة تحكم Firebase Auth.'
            : 'Email registration is disabled in your Firebase console. Please enable Email/Password provider in Firebase console Auth Settings.'
        );
      } else {
        setError(err.message || String(err));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div data-theme={loginTheme} style={{ background: 'var(--app-home-bg)' }} className="flex flex-col h-[100dvh] bg-obsidian overflow-y-auto max-w-[450px] mx-auto relative px-8 py-10 justify-between text-[var(--app-ink)] text-center font-sans border-x border-midnight-teal">
      <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-cyber-cyan/5 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-slate-teal/20 rounded-full blur-3xl pointer-events-none"></div>
      
      <div className="space-y-4 relative z-10 pt-4 shrink-0">
        <div className="w-20 h-20 bg-slate-teal rounded-[26px] border border-midnight-teal shadow-2xl mx-auto flex items-center justify-center overflow-hidden">
          {appBranding?.appIconUrl ? (
            <img src={appBranding.appIconUrl} alt="App Icon" className="w-full h-full object-contain p-2" />
          ) : (
            <Smartphone size={42} className="text-cyber-cyan" />
          )}
        </div>
        <div className="space-y-1">
          <h1 className="text-3xl font-black tracking-tight text-[var(--app-ink)] font-display">LCD DALULE</h1>
          <p className="text-cyber-cyan font-bold tracking-wide uppercase text-[10px] font-sans">
            {language === 'ar' ? 'مجتمع فنيي صيانة الهواتف الذكية' : 'The Ultimate Smartphone Technician Network'}
          </p>
        </div>
      </div>

      <div className="my-6 relative z-10 flex-1 flex flex-col justify-center">
        {/* Error notification */}
        {error && (
          <div className="mb-4 bg-[var(--app-danger-soft)] border border-rose-500/30 rounded-2xl p-3.5 text-xs text-[var(--app-danger)] text-right leading-relaxed animate-pulse">
            <div className="font-black mb-1 flex items-center gap-1.5 justify-end">
              <span>{language === 'ar' ? 'تنبيه الأمان والاتصال' : 'Security Alert'}</span>
              <AlertTriangle size={14} className="shrink-0 text-[var(--app-danger)]" />
            </div>
            <p className="font-bold">{error}</p>
          </div>
        )}

        {mode === 'MAIN' && (
          <div className="space-y-3">
            <button 
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full bg-slate-teal hover:bg-midnight-teal text-[var(--app-ink)] border border-midnight-teal py-3.5 rounded-[22px] font-extrabold flex items-center justify-center gap-4.5 shadow-xl hover:-translate-y-0.5 transition-all text-xs cursor-pointer"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-cyber-cyan/20 border-t-cyber-cyan rounded-full animate-spin"></div>
              ) : (
                <div className="bg-cyber-cyan rounded-full p-0.5 text-[var(--app-on-accent)] flex items-center justify-center shrink-0">
                  <User size={16} />
                </div>
              )}
              <span className="font-black">{displayT.signInWithGoogle || 'Login with Google'}</span>
            </button>

            <button 
              onClick={() => { cleanInputs(); setMode('EMAIL_LOGIN'); }}
              className="w-full bg-obsidian hover:bg-slate-teal/65 text-[var(--app-ink)] border border-midnight-teal/70 hover:border-cyber-cyan/40 py-3.5 rounded-[22px] font-bold flex items-center justify-center gap-2 shadow-sm transition-all text-xs cursor-pointer"
            >
              <Cpu size={15} className="text-cyber-cyan" />
              <span>{language === 'ar' ? 'الدخول كعضو بالبريد البسيط' : 'Standard Email Credentials LogIn'}</span>
            </button>

            {onGuestAccess && (
              <button
                onClick={onGuestAccess}
                className="w-full bg-slate-teal/30 hover:bg-slate-teal/60 text-gray-green hover:text-[var(--app-ink)] border border-midnight-teal/40 py-3 rounded-[22px] font-extrabold text-[10.5px] tracking-wide transition-all cursor-pointer"
              >
                {displayT.continueAsGuest || 'Continue as Guest'}
              </button>
            )}
          </div>
        )}

        {mode === 'EMAIL_LOGIN' && (
          <form onSubmit={handleEmailLogin} className="space-y-3 bg-slate-teal/60 p-5 rounded-3xl border border-midnight-teal text-right font-sans">
            <h3 className="text-sm font-black text-cyber-cyan text-center mb-1">
              {language === 'ar' ? 'تسجيل الدخول بالبريد' : 'Classic Credential Login'}
            </h3>
            
            <div className="space-y-1 text-right">
              <label className="text-[10px] uppercase font-bold text-gray-green px-1">
                {language === 'ar' ? 'البريد الإلكتروني' : 'Mail ID'}
              </label>
              <input 
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tech@dalule.com"
                className="w-full bg-obsidian text-[var(--app-ink)] placeholder-gray-green/60 text-xs px-4 py-3 rounded-xl border border-midnight-teal outline-none focus:ring-1 focus:ring-cyber-cyan/50 focus:border-cyber-cyan/60 font-sans"
                required
              />
            </div>

            <div className="space-y-1 text-right">
              <label className="text-[10px] uppercase font-bold text-gray-green px-1">
                {language === 'ar' ? 'رمز المرور (أكثر من 6 خانات)' : 'Secret Key (Min 6 chars)'}
              </label>
              <input 
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="w-full bg-obsidian text-[var(--app-ink)] placeholder-gray-green/60 text-xs px-4 py-3 rounded-xl border border-midnight-teal outline-none focus:ring-1 focus:ring-cyber-cyan/50 focus:border-cyber-cyan/60 font-sans"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-cyber-cyan to-cyan-500 text-[var(--app-on-accent)] py-3 rounded-xl font-black mt-3 text-xs shadow-lg hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-obsidian/20 border-t-obsidian rounded-full animate-spin"></div>
              ) : (
                <Save size={14} />
              )}
              <span>{language === 'ar' ? 'تسجيل الملف والتحقق' : 'Register & Sync'}</span>
            </button>

            <div className="flex items-center justify-between pt-2 border-t border-midnight-teal/50 mt-2 text-[10.5px]">
              <button 
                type="button" 
                onClick={() => { cleanInputs(); setMode('MAIN'); }} 
                className="text-gray-green hover:text-cyber-cyan transition-colors underline"
              >
                {language === 'ar' ? 'إلغاء والرجوع' : 'Cancel'}
              </button>
              
              <button 
                type="button" 
                onClick={() => { cleanInputs(); setMode('EMAIL_LOGIN'); }} 
                className="text-cyber-cyan hover:text-[var(--app-ink)] font-black transition-colors underline"
              >
                {language === 'ar' ? 'تسجيل الدخول للحساب' : 'Already registered'}
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="space-y-2 relative z-10 shrink-0">
        <p className="text-[9.5px] text-[var(--app-ink-2)] leading-relaxed uppercase tracking-tighter">
          {language === 'ar' 
            ? 'بتسجيل الدخول، فإنك توافق على شروط الخدمة وتوجيهات مجتمع الفنيين لدليل الشاشات.' 
            : 'By logging in you agree to our terms of service and technician community guidelines.'}
        </p>
        
        <div className="pt-2 flex justify-center gap-8 opacity-45">
          <Smartphone size={18} />
          <Cpu size={18} />
          <Battery size={18} />
        </div>
      </div>
    </div>
  );
}
