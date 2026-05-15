import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema } from '@/lib/validators';
import { useAuthStore } from '@/store/authStore';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import toast from 'react-hot-toast';
import { motion } from 'motion/react';
import { useState } from 'react';
import { Eye, EyeOff, AlertCircle, Zap } from 'lucide-react';

export default function LoginPage() {
  const navigate = useNavigate();
  const loginUser = useAuthStore(state => state.login);
  const [showPassword, setShowPassword] = useState(false);
  const [loginStatus, setLoginStatus] = useState('idle'); // 'idle', 'authenticating', 'success'
  const [loginError, setLoginError] = useState(null);
  
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', rememberMe: false }
  });

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 }
  };

  const onSubmit = async (data) => {
    setLoginError(null);
    setLoginStatus('authenticating');
    try {
      const success = await loginUser(data.email, data.password);
      if (success) {
        setLoginStatus('success');
        toast.success('Access granted');
        navigate('/dashboard');
      } else {
        setLoginError('Identity not found in database.');
        setLoginStatus('idle');
      }
    } catch (error) {
      setLoginStatus('idle');
      if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential' || error.code === 'auth/invalid-email') {
        setLoginError('Incorrect email or password.');
      } else if (error.code === 'auth/too-many-requests') {
        setLoginError('Security lockout. Please try again in 15 minutes.');
      } else if (error.code === 'auth/operation-not-allowed') {
        setLoginError('Email provider disabled.');
      } else if (error.message && error.message.includes('offline')) {
        setLoginError('Connection failed. Please check your network.');
      } else {
        console.error("Login component error:", error);
        setLoginError('Network error or server delay. Please retry.');
      }
    }
  };

  return (
    <div className="min-h-screen flex font-sans bg-white">
      {/* Left Panel: Visual Storytelling */}
      <div className="hidden lg:flex w-1/2 bg-[#080B14] flex-col justify-between p-16 text-white overflow-hidden relative">
        <div className="absolute inset-0 z-0">
          <div className="absolute top-[-10%] right-[-10%] w-[70%] h-[70%] bg-indigo-600/20 blur-[120px] rounded-full animate-pulse" />
          <div className="absolute bottom-[-10%] left-[-10%] w-[60%] h-[60%] bg-blue-500/10 blur-[100px] rounded-full animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle at center, #6366f1 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        </div>
        
        <div className="z-10 relative">
          <Link to="/" className="flex items-center gap-4 mb-24 group">
            <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center text-white font-black text-2xl group-hover:rotate-[15deg] transition-all duration-500 shadow-2xl shadow-indigo-600/40">
              <Zap size={32} fill="currentColor" />
            </div>
            <div className="flex flex-col">
              <span className="text-white text-3xl font-black tracking-tighter block leading-none">AdTrack.</span>
              <span className="text-[10px] font-black text-indigo-500/60 uppercase tracking-[0.2em] mt-2">Enterprise OS</span>
            </div>
          </Link>
          
          <div className="max-w-xl space-y-10">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              <h1 className="text-7xl font-black leading-[1.05] tracking-tighter mb-8">
                The Operating <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-blue-400 to-indigo-500">System for Media.</span>
              </h1>
              <p className="text-slate-400 text-xl font-medium leading-relaxed max-w-md">
                Deploy campaigns with surgical precision. The unified orchestration layer for high-performance marketing teams.
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="grid grid-cols-2 gap-8 pt-12 border-t border-white/5"
            >
              <div>
                <p className="text-3xl font-black text-white">$2.4B+</p>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Ad Spend Managed</p>
              </div>
              <div>
                <p className="text-3xl font-black text-white">99.99%</p>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Uptime SLA</p>
              </div>
            </motion.div>
          </div>
        </div>

        <div className="z-10 relative flex items-center justify-between py-8 border-t border-white/5">
          <div className="flex items-center gap-4">
            <div className="flex -space-x-3">
              {[1,2,3,4].map(i => (
                <div key={i} className="w-10 h-10 rounded-full border-2 border-[#080B14] bg-slate-800 flex items-center justify-center overflow-hidden ring-2 ring-indigo-500/20">
                  <img src={`https://i.pravatar.cc/100?img=${i+10}`} alt="User" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
              Trusted by Fortune 500 Leaders
            </p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg">
             <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
             <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Node: NY-01</span>
          </div>
        </div>
      </div>

      {/* Right Panel: Content */}
      <div className="flex-1 flex items-center justify-center p-12 bg-slate-50 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none opacity-20">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:32px_32px]" />
        </div>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="w-full max-w-sm relative z-10"
        >
          <motion.div variants={itemVariants} className="mb-12">
            <h2 className="text-5xl font-black text-slate-900 tracking-tighter mb-4">Sign In</h2>
            <p className="text-slate-500 font-bold tracking-tight">Access your command center.</p>
          </motion.div>

          <form 
            onSubmit={handleSubmit(onSubmit)} 
            className="space-y-6"
            aria-label="Login form"
          >
            {loginError && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-center gap-3 text-rose-600 text-[13px] font-bold"
              >
                <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center shrink-0 border border-rose-100">
                  <AlertCircle size={18} />
                </div>
                {loginError}
              </motion.div>
            )}

            <motion.div variants={itemVariants} className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Universal ID</label>
              <Input 
                type="email"
                placeholder="name@company.com"
                className="h-14 bg-white border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 transition-all hover:border-slate-300 font-bold px-5"
                {...register('email')}
                error={errors.email}
              />
            </motion.div>
            
            <motion.div variants={itemVariants} className="space-y-1 relative">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Secret Key</label>
              <Input 
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                className="h-14 bg-white border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 transition-all hover:border-slate-300 pr-14 font-bold px-5"
                {...register('password')}
                error={errors.password}
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute top-[42px] right-4 text-slate-300 hover:text-indigo-600 p-2 transition-colors"
                title={showPassword ? "Hide secret" : "Show secret"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </motion.div>

            <motion.div variants={itemVariants} className="flex items-center justify-between pb-2">
              <label className="flex items-center gap-3 cursor-pointer group">
                <input 
                  type="checkbox" 
                  className="w-5 h-5 rounded-lg border-slate-300 text-indigo-600 focus:ring-indigo-600 transition-all bg-white"
                  {...register('rememberMe')}
                />
                <span className="text-[11px] font-black uppercase tracking-widest text-slate-400 group-hover:text-slate-900 transition-colors">Trust Node</span>
              </label>
              
              <Link to="/forgot-password" virtual="true" className="text-[11px] font-black uppercase tracking-widest text-indigo-600 hover:text-indigo-800 transition-colors">
                Recover Auth
              </Link>
            </motion.div>

            <motion.div variants={itemVariants}>
              <Button 
                type="submit" 
                className="w-full h-14 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-2xl shadow-indigo-600/30 font-black uppercase tracking-[0.2em] text-[11px] transition-all hover:-translate-y-1 active:translate-y-0" 
                loading={isSubmitting}
              >
                Initiate Session
              </Button>
            </motion.div>
          </form>

          <motion.p variants={itemVariants} className="mt-12 text-center text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
            Permission Required?{' '}
            <Link to="/register" className="text-indigo-600 hover:text-indigo-800 transition-colors border-b-2 border-indigo-600/20 hover:border-indigo-600">
              Request Uplink
            </Link>
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
}
