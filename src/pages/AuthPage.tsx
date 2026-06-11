import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  updateProfile,
  signInWithPopup,
  GoogleAuthProvider,
  sendPasswordResetEmail
} from 'firebase/auth';
import { setDoc, doc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import Navbar from '../components/Navbar';
import { useThemeSettings } from '../context/ThemeSettingsContext';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Mail, 
  Lock, 
  User, 
  Github, 
  Chrome, 
  ArrowRight, 
  Sparkles, 
  Eye, 
  EyeOff, 
  Check, 
  AlertCircle, 
  X, 
  ChevronLeft,
  Loader2
} from 'lucide-react';

interface ToastState {
  message: string;
  type: 'success' | 'error';
}

export const AuthPage: React.FC = () => {
  const { theme, colors } = useThemeSettings();
  const navigate = useNavigate();

  // Basic authentication tab views
  const [isLogin, setIsLogin] = useState(true);
  const [isForgotPassword, setIsForgotPassword] = useState(false);

  // Form Parameters
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Status logs
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  // Inline Validation Checks
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [nameError, setNameError] = useState('');

  // Load Saved Credentials on Mounted
  useEffect(() => {
    const savedEmail = localStorage.getItem('dealagent_remembered_email');
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }
  }, []);

  // Trigger Toast helper
  const triggerToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  };

  // Close toast handler
  const dismissToast = () => {
    setToast(null);
  };

  // Auto-dismiss Toast Timer
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 4500);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Real-time local input validators
  const validateEmail = (val: string) => {
    if (!val) {
      setEmailError('Please specify your registered email identifier.');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(val)) {
      setEmailError('Please specify a syntactically correct electronic mail address.');
      return false;
    }
    setEmailError('');
    return true;
  };

  const validatePassword = (val: string) => {
    if (!val) {
      setPasswordError('An access key credential is required.');
      return false;
    }
    if (!isLogin && val.length < 6) {
      setPasswordError('Your passcode must contain at least 6 characters.');
      return false;
    }
    setPasswordError('');
    return true;
  };

  const validateName = (val: string) => {
    if (!isLogin && !val.trim()) {
      setNameError('Account creation requires your full name profile marker.');
      return false;
    }
    setNameError('');
    return true;
  };

  // Core Submit Handler
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Clear dynamic logs
    setEmailError('');
    setPasswordError('');
    setNameError('');
    dismissToast();

    // Perform validation runs
    const isEmailValid = validateEmail(email);
    const isPassValid = validatePassword(password);
    const isNameValid = isLogin ? true : validateName(name);

    if (!isEmailValid || !isPassValid || !isNameValid) {
      triggerToast('Please correct the validation errors below before submitting.', 'error');
      return;
    }

    setLoading(true);
    
    try {
      if (isLogin) {
        // Authenticate User
        await signInWithEmailAndPassword(auth, email, password);
        
        // Apply Remember Me state
        if (rememberMe) {
          localStorage.setItem('dealagent_remembered_email', email);
        } else {
          localStorage.removeItem('dealagent_remembered_email');
        }

        triggerToast('Credential check certified! Relinking live account...', 'success');
        setTimeout(() => {
          navigate('/');
        }, 800);

      } else {
        // Create User Entity
        const res = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(res.user, { displayName: name });
        
        // Provision User Document safely on Firestore matching security gates
        await setDoc(doc(db, 'users', res.user.uid), {
          uid: res.user.uid,
          email: res.user.email,
          displayName: name,
          role: 'user',
          createdAt: new Date().toISOString()
        });

        triggerToast('Identity record created perfectly! Routing to deal stream...', 'success');
        setTimeout(() => {
          navigate('/');
        }, 1200);
      }
    } catch (err: any) {
      console.error("Authentication submission error:", err);
      let localizedMsg = err.message;
      if (err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found') {
        localizedMsg = 'Invalid authorization coordinates. Verify your credentials and try again.';
      } else if (err.code === 'auth/email-already-in-use') {
        localizedMsg = 'The email address specified is already cataloged within our system.';
      } else if (err.code === 'auth/invalid-credential') {
        localizedMsg = 'Invalid credentials specified. Please check your credentials or register a profile.';
      }
      triggerToast(localizedMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Google OAuth Authorization Flow
  const handleGoogleSignIn = async () => {
    dismissToast();
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const res = await signInWithPopup(auth, provider);
      
      // Update User details on Db
      await setDoc(doc(db, 'users', res.user.uid), {
        uid: res.user.uid,
        email: res.user.email,
        displayName: res.user.displayName,
        role: 'user',
        createdAt: new Date().toISOString()
      }, { merge: true });

      triggerToast('Google credentials validated! Linking deal deck...', 'success');
      setTimeout(() => {
        navigate('/');
      }, 700);
    } catch (err: any) {
      console.error("Google authentication error:", err);
      triggerToast(err.message || 'Third-party sign-in handshaking aborted.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Simulated GitHub login
  const handleGithubClick = () => {
    triggerToast('GitHub sign-in is presently available as part of enterprise integrations.', 'success');
  };

  // Password reset processor
  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError('');
    dismissToast();

    if (!validateEmail(email)) {
      triggerToast('Please provide a valid electronic mail identifier.', 'error');
      return;
    }

    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      triggerToast('Access renewal link dispatched to your inbox. Please check your spam folder.', 'success');
      setIsForgotPassword(false);
    } catch (err: any) {
      console.error("Password reset error:", err);
      let localizedMsg = err.message;
      if (err.code === 'auth/user-not-found') {
        localizedMsg = 'No registered profile matching this email address was located.';
      }
      triggerToast(localizedMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`min-h-screen flex flex-col ${theme.bgPage} text-slate-200 transition-colors duration-300 pb-16 relative`}>
      <Navbar />

      {/* Slide-in Action Toast Notification */}
      <div className="fixed top-20 right-6 z-50 pointer-events-none max-w-sm w-full">
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className={`p-4 rounded-2xl border flex items-start gap-3 pointer-events-auto shadow-xl ${
                toast.type === 'success'
                  ? 'bg-emerald-950/90 border-emerald-500/30 text-emerald-300' 
                  : 'bg-rose-950/90 border-rose-500/30 text-rose-300'
              }`}
            >
              {toast.type === 'success' ? (
                <Check className="mt-0.5 shrink-0 text-emerald-400" size={16} />
              ) : (
                <AlertCircle className="mt-0.5 shrink-0 text-rose-400" size={16} />
              )}
              <div className="flex-1 text-[11px] font-bold uppercase tracking-wider leading-snug">
                {toast.message}
              </div>
              <button 
                onClick={dismissToast} 
                className="text-slate-400 hover:text-white shrink-0 p-0.5 transition-colors"
                id="dismiss-toast-btn"
              >
                <X size={14} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <main className="flex-grow flex items-center justify-center p-6 relative z-10">
        
        {/* Responsive, modern centered container cards based on amazon/flipkart style structures */}
        <div className="w-full max-w-md my-8">
          
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className={`w-full p-8 sm:p-10 rounded-[32px] border ${theme.borderCard} ${theme.bgCard} ${theme.shadowCard} transition-colors duration-300 relative overflow-hidden`}
          >
            {/* Top decorative accent bar aligned with global color settings */}
            <div className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${colors.gradient}`} />

            {/* Logo space */}
            <div className="flex flex-col items-center text-center mt-3 mb-8">
              <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${colors.gradient} flex items-center justify-center text-white shadow-lg shadow-cyan-500/10 mb-4`}>
                <Sparkles size={22} className="animate-pulse" />
              </div>

              {/* DealAgent modern brand identity */}
              <h2 className={`text-2xl font-black uppercase tracking-widest ${theme.textPrimary}`}>
                DEAL<span className={colors.text}>AGENT</span>
              </h2>
              <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-widest mt-1">Autonomous Value Engine</span>
            </div>

            {/* Conditionally rendering standard login vs password reset options */}
            <AnimatePresence mode="wait">
              {isForgotPassword ? (
                <motion.div
                  key="forgot-password-card"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                >
                  <div className="text-left">
                    <button 
                      onClick={() => {
                        setIsForgotPassword(false);
                        setEmailError('');
                        dismissToast();
                      }}
                      className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-slate-500 hover:text-white mb-4 transition-colors"
                      id="back-to-login-btn"
                    >
                      <ChevronLeft size={14} /> Back to credential check
                    </button>
                    <h3 className={`text-xl font-black uppercase tracking-wide mb-1.5 ${theme.textPrimary}`}>Recover Keys</h3>
                    <p className={`text-[11px] font-semibold leading-relaxed ${theme.textSecondary}`}>
                      Input your registered identifier email. We will search the node index and transmit a secure access retrieval link.
                    </p>
                  </div>

                  <form onSubmit={handleForgotPasswordSubmit} className="space-y-4 text-left">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Email Identifier</label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (emailError) validateEmail(e.target.value);
                          }}
                          onBlur={() => validateEmail(email)}
                          className={`w-full ${theme.bgInput} ${theme.borderInput} border rounded-2xl py-3.5 pl-11 pr-4 text-xs font-bold ${theme.textPrimary} focus:outline-none focus:border-cyan-500/50 transition-all placeholder-slate-600`}
                          placeholder="agent@network.ai"
                          id="forgot-password-email-input"
                        />
                      </div>
                      {emailError && (
                        <p className="text-rose-400 text-[10px] font-bold uppercase mt-1 pl-1 flex items-center gap-1">
                          <AlertCircle size={10} /> {emailError}
                        </p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full bg-cyan-700 hover:bg-cyan-600 text-white rounded-2xl py-4 font-black uppercase text-xs tracking-widest transition-all flex items-center justify-center gap-2 mt-6 cursor-pointer disabled:opacity-50"
                      id="send-reset-link-btn"
                    >
                      {loading ? (
                        <>
                          <Loader2 size={14} className="animate-spin text-white" />
                          TRANSMITTING KEY CODE...
                        </>
                      ) : (
                        <>
                          TRANSMIT ACCESS MAIL
                          <ArrowRight size={14} />
                        </>
                      )}
                    </button>
                  </form>
                </motion.div>
              ) : (
                <motion.div
                  key="auth-login-signup-card"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="text-center mb-6">
                    <h3 className={`text-xl font-black uppercase tracking-wide mb-1 ${theme.textPrimary}`}>
                      {isLogin ? 'Welcome Back' : 'Create unique identity'}
                    </h3>
                    <p className={`text-[10px] font-extrabold uppercase tracking-widest ${theme.textSecondary}`}>
                      {isLogin ? 'Secure gateway login module' : 'Initialize your agent keys'}
                    </p>
                  </div>

                  <form onSubmit={handleAuthSubmit} className="space-y-4 text-left">
                    {/* Full Name input for registration */}
                    <AnimatePresence mode="wait">
                      {!isLogin && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="space-y-1.5"
                        >
                          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Identity Marker</label>
                          <div className="relative">
                            <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                            <input
                              type="text"
                              required
                              value={name}
                              onChange={(e) => {
                                setName(e.target.value);
                                if (nameError) validateName(e.target.value);
                              }}
                              onBlur={() => validateName(name)}
                              className={`w-full ${theme.bgInput} ${theme.borderInput} border rounded-2xl py-3.5 pl-11 pr-4 text-xs font-bold ${theme.textPrimary} focus:outline-none focus:border-cyan-500/50 transition-all placeholder-slate-600`}
                              placeholder="e.g. Satoshi Nakamoto"
                              id="register-name-input"
                            />
                          </div>
                          {nameError && (
                            <p className="text-rose-400 text-[10px] font-bold uppercase mt-1 pl-1 flex items-center gap-1">
                              <AlertCircle size={10} /> {nameError}
                            </p>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Email Input */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Email Coordinates</label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (emailError) validateEmail(e.target.value);
                          }}
                          onBlur={() => validateEmail(email)}
                          className={`w-full ${theme.bgInput} ${theme.borderInput} border rounded-2xl py-3.5 pl-11 pr-4 text-xs font-bold ${theme.textPrimary} focus:outline-none focus:border-cyan-500/50 transition-all placeholder-slate-600`}
                          placeholder="agent@network.ai"
                          id="auth-email-input"
                        />
                      </div>
                      {emailError && (
                        <p className="text-rose-400 text-[10px] font-bold uppercase mt-1 pl-1 flex items-center gap-1">
                          <AlertCircle size={10} /> {emailError}
                        </p>
                      )}
                    </div>

                    {/* Password Input */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between mx-1">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Access Key Word</label>
                        {isLogin && (
                          <button
                            type="button"
                            onClick={() => {
                              setIsForgotPassword(true);
                              dismissToast();
                            }}
                            className="text-[9px] font-black uppercase text-cyan-400 hover:underline cursor-pointer"
                            id="forgot-password-trigger-btn"
                          >
                            Reset Password?
                          </button>
                        )}
                      </div>
                      <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            if (passwordError) validatePassword(e.target.value);
                          }}
                          onBlur={() => validatePassword(password)}
                          className={`w-full ${theme.bgInput} ${theme.borderInput} border rounded-2xl py-3.5 pl-11 pr-11 text-xs font-bold ${theme.textPrimary} focus:outline-none focus:border-cyan-500/50 transition-all placeholder-slate-600`}
                          placeholder="••••••••"
                          id="auth-password-input"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white p-1 transition-colors cursor-pointer"
                          id="password-toggle-btn"
                        >
                          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                      {passwordError && (
                        <p className="text-rose-400 text-[10px] font-bold uppercase mt-1 pl-1 flex items-center gap-1">
                          <AlertCircle size={10} /> {passwordError}
                        </p>
                      )}
                    </div>

                    {/* Remember Me Toggle */}
                    {isLogin && (
                      <div className="flex items-center justify-between py-1.5 mx-1">
                        <label className="flex items-center gap-2 cursor-pointer select-none">
                          <div className="relative flex items-center">
                            <input
                              type="checkbox"
                              checked={rememberMe}
                              onChange={(e) => setRememberMe(e.target.checked)}
                              className="sr-only"
                              id="remember-me-checkbox"
                            />
                            <div className={`w-5 h-5 rounded-md border transition-all flex items-center justify-center ${
                              rememberMe 
                                ? 'bg-cyan-500/10 border-cyan-500' 
                                : `${theme.bgInput} ${theme.borderInput}`
                            }`}>
                              {rememberMe && <Check size={12} className="text-cyan-400" />}
                            </div>
                          </div>
                          <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Remember profile</span>
                        </label>
                      </div>
                    )}

                    {/* Action Authorization Button */}
                    <button
                      type="submit"
                      disabled={loading}
                      className={`w-full mt-3 bg-gradient-to-r ${colors.gradient} hover:opacity-95 text-white rounded-2xl py-4 font-black uppercase text-xs tracking-widest transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2 relative overflow-hidden`}
                      id="auth-submit-btn"
                    >
                      {loading ? (
                        <>
                          <Loader2 size={14} className="animate-spin text-white" />
                          AUTHORIZING PROTOCOLS...
                        </>
                      ) : (
                        <>
                          {isLogin ? 'FINALIZE PROTOCOL AUTHORIZATION' : 'PROVISION UNIQUE PROFILE'}
                          <ArrowRight size={14} />
                        </>
                      )}
                    </button>
                  </form>

                  {/* Third-Party Authentication Options */}
                  <div className="relative flex items-center justify-center my-8">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-white/5"></div>
                    </div>
                    <span className="relative bg-transparent px-4 text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] leading-normal">
                      Secure Channels
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <button 
                      onClick={handleGoogleSignIn}
                      disabled={loading}
                      className={`flex items-center justify-center gap-2.5 p-3.5 border ${theme.borderCard} ${theme.bgInput} rounded-2xl hover:border-slate-500/20 hover:bg-slate-500/[0.03] transition-all font-black text-[10px] uppercase tracking-widest ${theme.textPrimary} cursor-pointer disabled:opacity-40`}
                      id="google-oauth-btn"
                    >
                      <Chrome size={16} className="text-slate-400" /> Google
                    </button>
                    
                    <button 
                      onClick={handleGithubClick}
                      disabled={loading}
                      className={`flex items-center justify-center gap-2.5 p-3.5 border ${theme.borderCard} ${theme.bgInput} rounded-2xl hover:border-slate-500/20 hover:bg-slate-500/[0.03] transition-all font-black text-[10px] uppercase tracking-widest ${theme.textPrimary} cursor-pointer disabled:opacity-40`}
                      id="github-oauth-btn"
                    >
                      <Github size={16} className="text-slate-400" /> GitHub
                    </button>
                  </div>

                  {/* Switch Auth mode link */}
                  <p className="text-center text-[10px] text-slate-500 font-extrabold uppercase tracking-widest mt-6">
                    {isLogin ? "No agent credentials registered?" : "Identity module already registered?"}{' '}
                    <button 
                      onClick={() => {
                        setIsLogin(!isLogin);
                        setNameError('');
                        setEmailError('');
                        setPasswordError('');
                        dismissToast();
                      }}
                      className="text-cyan-400 font-bold hover:underline underline-offset-4 cursor-pointer"
                      id="toggle-auth-view-btn"
                    >
                      {isLogin ? 'Enroll profile' : 'Sign in gateway'}
                    </button>
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

          </motion.div>

        </div>

      </main>

    </div>
  );
};
