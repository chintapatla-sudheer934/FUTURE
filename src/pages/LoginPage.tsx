import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, Mail, Lock, Eye, EyeOff, ArrowRight, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import Spinner from '../components/Spinner';

export default function LoginPage() {
  const { signIn } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [submitError, setSubmitError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e: typeof errors = {};
    if (!email.trim()) e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Enter a valid email address';
    if (!password) e.password = 'Password is required';
    else if (password.length < 6) e.password = 'Password must be at least 6 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    setSubmitError('');
    if (!validate()) return;
    setLoading(true);
    const { error } = await signIn(email.trim(), password);
    setLoading(false);
    if (error) {
      setSubmitError('Invalid email or password. Please try again.');
      return;
    }
    showToast('Welcome back to LeadFlow CRM', 'success');
    navigate('/dashboard');
  };

  const fillDemo = () => {
    setEmail('admin@leadflow.com');
    setPassword('Admin@123');
    setErrors({});
    setSubmitError('');
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel — brand */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-brand-700 via-brand-600 to-brand-800 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 20% 30%, white 1px, transparent 1px), radial-gradient(circle at 80% 70%, white 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-32 -left-16 w-80 h-80 rounded-full bg-brand-400/20 blur-2xl" />

        <div className="relative z-10 flex flex-col justify-between p-12 text-white w-full">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/15 backdrop-blur flex items-center justify-center">
              <Zap className="w-6 h-6 text-white" fill="white" />
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight">LeadFlow</span>
              <span className="block text-xs font-semibold text-brand-200 uppercase tracking-widest -mt-0.5">CRM</span>
            </div>
          </div>

          <div className="max-w-md">
            <h1 className="text-4xl font-extrabold leading-tight">Manage your client leads with precision.</h1>
            <p className="mt-4 text-lg text-brand-100 leading-relaxed">
              Track, contact, and convert prospects — all in one professional dashboard built for modern sales teams.
            </p>
            <div className="mt-8 space-y-3">
              {['Full lead lifecycle tracking', 'Real-time analytics & conversion insights', 'Follow-up notes & activity timeline'].map((feat) => (
                <div key={feat} className="flex items-center gap-3 text-brand-50">
                  <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                    <ArrowRight className="w-3 h-3" />
                  </div>
                  <span className="text-sm font-medium">{feat}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="text-sm text-brand-200">© 2026 LeadFlow CRM. Built for portfolio demonstration.</p>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center p-6 bg-slate-50 dark:bg-slate-950">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center justify-center gap-2.5 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-600 to-brand-400 flex items-center justify-center shadow-sm">
              <Zap className="w-5 h-5 text-white" fill="white" />
            </div>
            <div>
              <span className="text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">LeadFlow</span>
              <span className="block text-[10px] font-semibold text-brand-600 dark:text-brand-400 uppercase tracking-wider -mt-0.5">CRM</span>
            </div>
          </div>

          <div className="animate-slide-up">
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Sign in to your account</h2>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">Enter your credentials to access the dashboard.</p>

            {submitError && (
              <div className="mt-5 flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900">
                <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                <p className="text-sm font-medium text-rose-700 dark:text-rose-300">{submitError}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div>
                <label className="label-text" htmlFor="email">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-slate-400" />
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setErrors((p) => ({ ...p, email: undefined })); setSubmitError(''); }}
                    placeholder="admin@leadflow.com"
                    className={`input-field pl-11 ${errors.email ? 'border-rose-400 focus:ring-rose-400/30 focus:border-rose-400' : ''}`}
                    autoComplete="email"
                  />
                </div>
                {errors.email && <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">{errors.email}</p>}
              </div>

              <div>
                <label className="label-text" htmlFor="password">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-slate-400" />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); setErrors((p) => ({ ...p, password: undefined })); setSubmitError(''); }}
                    placeholder="••••••••"
                    className={`input-field pl-11 pr-11 ${errors.password ? 'border-rose-400 focus:ring-rose-400/30 focus:border-rose-400' : ''}`}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-[18px] h-[18px]" /> : <Eye className="w-[18px] h-[18px]" />}
                  </button>
                </div>
                {errors.password && <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">{errors.password}</p>}
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base">
                {loading ? <><Spinner size={20} className="text-white" /> Signing in...</> : <>Sign In <ArrowRight className="w-4 h-4" /></>}
              </button>
            </form>

            <button
              onClick={fillDemo}
              className="mt-4 w-full text-center text-sm font-medium text-brand-600 dark:text-brand-400 hover:underline"
            >
              Use demo credentials
            </button>

            <p className="mt-6 text-center text-xs text-slate-400 dark:text-slate-500">
              Demo admin — <span className="font-semibold">admin@leadflow.com</span> / <span className="font-semibold">Admin@123</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
