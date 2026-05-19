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
    <div className="min-h-screen flex font-sans bg-slate-950">
      {/* Left Panel: Visual Storytelling */}
      <div className="hidden lg:flex w-7/12 bg-black flex-col justify-between p-20 text-white overflow-hidden relative">
        <div className="absolute inset-0 z-0">
          <div className="absolute top-[-10%] right-[-10%] w-[70%] h-[70%] bg-indigo-600/10 blur-[150px] rounded-full animate-pulse" />
          <div className="absolute bottom-[-10%] left-[-10%] w-[60%] h-[60%] bg-indigo-500/5 blur-[120px] rounded-full animate-pulse" style={{ animationDelay: '2s' }} />
          <div className="absolute top-0 left-0 w-full h-full opacity-[0.05]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 1px)', backgroundSize: '50px 50px' }} />
        </div>
        
        <div className="z-10 relative">
          <Link to="/" className="flex items-center gap-6 mb-24 group">
            <div className="w-20 h-20 bg-white rounded-[2.5rem] flex items-center justify-center text-black font-medium text-3xl group-hover:rotate-[15deg] transition-all duration-700 shadow-[0_20px_60px_-15px_rgba(255,255,255,0.3)] ring-1 ring-white/10">
              <Zap size={40} fill="currentColor" strokeWidth={0} />
            </div>
            <div className="flex flex-col">
              <span className="text-white text-5xl font-black tracking-tighter block leading-none font-display italic">BRANDTOM.</span>
              <span className="text-[12px] font-black text-slate-500 uppercase tracking-[0.6em] mt-3">BRANDTER INDIA</span>
            </div>
          </Link>
          
          <div className="max-w-xl space-y-12">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1, ease: "easeOut" }}
            >
              <h1 className="text-8xl font-black leading-[0.85] tracking-tighter mb-10 font-display italic uppercase">
                Media <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-white to-slate-400">Orchestration.</span>
              </h1>
              <p className="text-slate-500 text-2xl font-bold font-display leading-[1.3] max-w-sm uppercase tracking-tight">
                Deploy with surgical precision. <br/>Precision-engineered for <br/>Elite performance.
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="grid grid-cols-2 gap-12 pt-16 border-t border-white/5"
            >
              <div>
                <p className="text-5xl font-black text-white italic font-display">$2.4B+</p>
                <p className="text-[11px] font-black text-slate-600 uppercase tracking-[0.4em] mt-3">Registry Nodes</p>
              </div>
              <div>
                <p className="text-5xl font-black text-white italic font-display">99.99</p>
                <p className="text-[11px] font-black text-slate-600 uppercase tracking-[0.4em] mt-3">Uptime Matrix</p>
              </div>
            </motion.div>
          </div>
        </div>

        <div className="z-10 relative flex items-center justify-between py-10 border-t border-white/5">
          <div className="flex items-center gap-6">
            <div className="flex -space-x-4">
              {[1,2,3,4].map(i => (
                <div key={i} className="w-12 h-12 rounded-full border-4 border-black bg-slate-800 flex items-center justify-center overflow-hidden shadow-2xl">
                  <img src={`https://i.pravatar.cc/100?img=${i+20}`} alt="Operative" className="w-full h-full object-cover grayscale brightness-75 hover:grayscale-0 transition-all duration-500" />
                </div>
              ))}
            </div>
            <p className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-600 italic">
              Trusted by Apex Enterprises
            </p>
          </div>
          <div className="flex items-center gap-3 px-4 py-2 bg-white/5 border border-white/10 rounded-2xl shadow-inner">
             <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)] animate-pulse" />
             <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Node Secure: GLOBAL-PRIME-01</span>
          </div>
        </div>
      </div>

      {/* Right Panel: Auth Portal */}
      <div className="flex-1 flex items-center justify-center p-12 bg-slate-950 relative">
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-600 opacity-5 blur-[120px] rounded-full translate-x-1/2 -translate-y-1/2" />
        </div>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="w-full max-w-sm relative z-10"
        >
          <motion.div variants={itemVariants} className="mb-14">
            <h2 className="text-6xl font-black text-white tracking-[0.05em] uppercase italic font-display leading-[0.8]">Portal <br/><span className="text-indigo-500">Access.</span></h2>
            <p className="text-slate-600 text-[11px] font-black uppercase tracking-[0.4em] mt-6 italic">Strategic Operations Control</p>
          </motion.div>

          <form 
            onSubmit={handleSubmit(onSubmit)} 
            className="space-y-8"
            aria-label="Secure login protocol"
          >
            {loginError && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-5 bg-rose-500/10 border border-rose-500/20 rounded-[2rem] flex items-center gap-4 text-rose-400 text-[13px] font-black uppercase tracking-tight shadow-2xl"
              >
                <div className="w-10 h-10 rounded-2xl bg-black flex items-center justify-center shrink-0 border border-rose-500/30">
                  <AlertCircle size={20} />
                </div>
                {loginError}
              </motion.div>
            )}

            <motion.div variants={itemVariants} className="space-y-2">
              <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.5em] ml-2 italic">Authentication ID</label>
              <Input 
                type="email"
                placeholder="OPERATIVE-ID@BRANDTOM.COM"
                className="h-16 bg-black border-white/10 rounded-[1.5rem] focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all hover:border-white/20 font-black text-[13px] tracking-tight text-white px-6 uppercase shadow-inner"
                {...register('email')}
                error={errors.email}
              />
            </motion.div>
            
            <motion.div variants={itemVariants} className="space-y-2 relative">
              <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.5em] ml-2 italic">Cipher Lock</label>
              <Input 
                type={showPassword ? "text" : "password"}
                placeholder="••••••••••••"
                className="h-16 bg-black border-white/10 rounded-[1.5rem] focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all hover:border-white/20 pr-16 font-black text-lg tracking-[0.3em] text-white px-6 shadow-inner"
                {...register('password')}
                error={errors.password}
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute top-[50px] right-5 text-slate-600 hover:text-white p-2 transition-colors"
                title={showPassword ? "Mask Cipher" : "Reveal Cipher"}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </motion.div>

            <motion.div variants={itemVariants} className="flex items-center justify-between py-2 px-1">
              <label className="flex items-center gap-3 cursor-pointer group">
                <input 
                  type="checkbox" 
                  className="w-6 h-6 rounded-lg border-white/10 bg-black text-indigo-500 focus:ring-indigo-500 transition-all"
                  {...register('rememberMe')}
                />
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-600 group-hover:text-white transition-colors italic">Trust Matrix</span>
              </label>
              
              <Link to="/forgot-password" virtual="true" className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-500 hover:text-indigo-400 transition-all">
                Registry Recovery
              </Link>
            </motion.div>

            <motion.div variants={itemVariants}>
              <Button 
                type="submit" 
                className="w-full h-16 rounded-[1.75rem] bg-white hover:bg-slate-200 text-black shadow-[0_20px_50px_-15px_rgba(255,255,255,0.15)] font-black uppercase tracking-[0.4em] text-[12px] transition-all hover:-translate-y-2 active:translate-y-0" 
                loading={isSubmitting}
              >
                Initiate Uplink
              </Button>
            </motion.div>
          </form>

          <motion.p variants={itemVariants} className="mt-14 text-center text-[10px] font-black uppercase tracking-[0.5em] text-slate-600 italic">
            First Deployment?{' '}
            <Link to="/register" className="text-white hover:text-indigo-400 transition-all border-b-2 border-white/10 hover:border-indigo-400">
              Request Entry
            </Link>
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
}
