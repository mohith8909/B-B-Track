import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema } from '@/lib/validators';
import { useAuthStore } from '@/store/authStore';
import { Input, Select } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { DEPARTMENTS } from '@/lib/constants';
import toast from 'react-hot-toast';
import { CheckCircle2, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

export default function RegisterPage() {
  const navigate = useNavigate();
  const registerUser = useAuthStore(state => state.register);
  
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
      department: ''
    }
  });

  const password = watch('password', '');
  const getPasswordStrength = () => {
    if (!password) return null;
    if (password.length >= 8 && /[A-Z]/.test(password) && /[0-9]/.test(password)) return { label: 'Strong', color: 'bg-success' };
    if (password.length >= 6) return { label: 'Fair', color: 'bg-warning' };
    return { label: 'Weak', color: 'bg-danger' };
  };

  const onSubmit = async (data) => {
    try {
      const user = await registerUser(data);
      toast.success(`Welcome, ${user.fullName}!`);
      toast.success('Please check your email to verify your account.', { duration: 6000 });
      navigate('/dashboard');
    } catch (error) {
      if (error.code === 'auth/email-already-in-use') {
        toast.error('This email is already registered.');
      } else if (error.code === 'auth/weak-password') {
        toast.error('Password is too weak.');
      } else if (error.code === 'auth/operation-not-allowed') {
        toast.error('Email/Password provider is not enabled in Firebase Console.', { duration: 8000 });
      } else {
        console.error("Registration component error:", error);
        toast.error('Registration failed. Please try again.');
      }
    }
  };

  const strength = getPasswordStrength();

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

  return (
    <div className="min-h-screen flex font-sans bg-white">
      {/* Left Panel: Visual Storytelling */}
      <div className="hidden lg:flex w-1/2 bg-[#080B14] flex-col justify-between p-16 text-white overflow-hidden relative">
        <div className="absolute inset-0 z-0">
          <div className="absolute top-[-10%] left-[-10%] w-[70%] h-[70%] bg-indigo-600/20 blur-[120px] rounded-full animate-pulse" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-blue-500/10 blur-[100px] rounded-full animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle at center, #6366f1 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        </div>
        
        <div className="z-10 relative">
          <Link to="/" className="flex items-center gap-5 mb-24 group">
            <div className="w-16 h-16 bg-white rounded-3xl flex items-center justify-center text-black font-medium text-2xl group-hover:rotate-[15deg] transition-all duration-500 shadow-2xl shadow-indigo-600/20 ring-1 ring-white/10">
              <Zap size={32} fill="currentColor" />
            </div>
            <div className="flex flex-col">
              <span className="text-white text-4xl font-black tracking-tighter block leading-none">BRANDTOM.</span>
              <span className="text-[12px] font-black text-indigo-400 uppercase tracking-[0.3em] mt-3">BRANDTER INDIA</span>
            </div>
          </Link>
          
          <div className="max-w-xl space-y-12">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              <h1 className="text-7xl font-black leading-[1.05] tracking-tighter mb-10">
                Master your <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-blue-400 to-indigo-500">media cycles.</span>
              </h1>
            </motion.div>
            
            <div className="space-y-10">
              {[
                { title: "Unified Flow", desc: "Orchestrate social, print, and digital channels in one view." },
                { title: "Smart Guardrails", desc: "Automated checks for creative briefs and legal compliance." },
                { title: "Real-time Audits", desc: "Complete transparency across every status change." }
              ].map((item, i) => (
                <motion.div 
                  key={i} 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + (i * 0.1) }}
                  className="flex gap-6 items-start group"
                >
                  <div className="bg-indigo-600/20 p-3 rounded-2xl border border-indigo-500/20 shrink-0 group-hover:bg-indigo-600 group-hover:scale-110 transition-all duration-500">
                    <CheckCircle2 size={24} className="text-indigo-400 group-hover:text-white" />
                  </div>
                  <div>
                    <h4 className="font-black text-white text-md uppercase tracking-widest mb-2">{item.title}</h4>
                    <p className="text-slate-400 text-md font-medium leading-relaxed max-w-xs">{item.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        <div className="z-10 relative flex items-center justify-between py-8 border-t border-white/5">
           <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">
             V2.4.0 Stable Build // System Ready
           </p>
           <div className="flex items-center gap-2 px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg">
             <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
             <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Encrypted Path</span>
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
          <motion.div variants={itemVariants} className="mb-10">
            <h2 className="text-5xl font-black text-slate-900 tracking-tighter mb-4">Request Access</h2>
            <p className="text-slate-500 font-bold tracking-tight">Provision your workspace identity.</p>
          </motion.div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" aria-label="Registration form">
            <motion.div variants={itemVariants} className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Full Identity</label>
              <Input 
                placeholder="Manager Name"
                className="h-14 bg-white border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 transition-all hover:border-slate-300 font-bold px-5"
                {...register('fullName')}
                error={errors.fullName}
              />
            </motion.div>
            
            <motion.div variants={itemVariants} className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Universal Email</label>
              <Input 
                type="email"
                placeholder="name@agency.com"
                className="h-14 bg-white border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 transition-all hover:border-slate-300 font-bold px-5"
                {...register('email')}
                error={errors.email}
              />
            </motion.div>

            <motion.div variants={itemVariants} className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Secret Key</label>
                <Input 
                  type="password"
                  placeholder="••••••••"
                  className="h-14 bg-white border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 transition-all hover:border-slate-300 font-bold px-5"
                  {...register('password')}
                  error={errors.password}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Verification</label>
                <Input 
                  type="password"
                  placeholder="••••••••"
                  className="h-14 bg-white border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 transition-all hover:border-slate-300 font-bold px-5"
                  {...register('confirmPassword')}
                  error={errors.confirmPassword}
                />
              </div>
            </motion.div>

            {strength && (
               <motion.div variants={itemVariants}>
                <div className="px-4 py-3 bg-white rounded-2xl border border-slate-200 flex items-center justify-between">
                  <div className="flex gap-2">
                     {[1,2,3].map(i => (
                       <div key={i} className={cn(
                         "w-8 h-1.5 rounded-full transition-all duration-500",
                         i === 1 && strength.label ? strength.color :
                         i === 2 && ['Fair', 'Strong'].includes(strength.label) ? strength.color :
                         i === 3 && strength.label === 'Strong' ? strength.color : 'bg-slate-100'
                       )} />
                     ))}
                  </div>
                  <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">{strength.label} Level</span>
                </div>
              </motion.div>
            )}

            <motion.div variants={itemVariants} className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Strategic Department</label>
              <Select 
                options={DEPARTMENTS}
                className="h-14 bg-white border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 transition-all hover:border-slate-300 font-bold px-5"
                {...register('department')}
                error={errors.department}
              />
            </motion.div>

            <motion.div variants={itemVariants}>
              <Button 
                type="submit" 
                className="w-full h-14 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-2xl shadow-indigo-600/30 font-black uppercase tracking-[0.2em] text-[11px] transition-all hover:-translate-y-1 active:translate-y-0 mt-4" 
                loading={isSubmitting}
              >
                Create Credentials
              </Button>
            </motion.div>
          </form>

          <motion.p variants={itemVariants} className="mt-10 text-center text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
            Already verified?{' '}
            <Link to="/login" className="text-indigo-600 hover:text-indigo-800 transition-colors border-b-2 border-indigo-600/20 hover:border-indigo-600">
              Access Vault
            </Link>
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
}
