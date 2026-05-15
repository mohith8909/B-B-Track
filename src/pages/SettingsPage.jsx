import { useState } from 'react';
import { 
  User, Bell, Shield, Palette, Save, 
  Mail, Phone, MapPin, Globe, Camera,
  Lock, Eye, Smartphone, HardDrive,
  Monitor, Moon, Sun, Smartphone as SmartphoneIcon,
  ChevronRight, ExternalLink, Trash2, CreditCard
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Avatar } from '@/components/ui/Avatar';
import { useUIStore } from '@/store/uiStore';
import { toast } from 'react-hot-toast';
import { cn } from '@/lib/utils';

const TABS = [
  { id: 'profile', label: 'Identity Matrix', icon: User, color: 'text-indigo-500', bg: 'bg-indigo-50' },
  { id: 'security', label: 'Security Guard', icon: Shield, color: 'text-amber-500', bg: 'bg-amber-50' },
  { id: 'notifications', label: 'Signal Center', icon: Bell, color: 'text-emerald-500', bg: 'bg-emerald-50' },
  { id: 'appearance', label: 'Visual Engine', icon: Palette, color: 'text-purple-500', bg: 'bg-purple-50' },
  { id: 'workspace', label: 'System Nexus', icon: HardDrive, color: 'text-rose-500', bg: 'bg-rose-50' }
];

export default function SettingsPage() {
  const { user, updateProfile } = useAuthStore();
  const [activeTab, setActiveTab] = useState('profile');
  const [isSaving, setIsSaving] = useState(false);

  // Form states
  const [profileData, setProfileData] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    jobTitle: user?.jobTitle || 'Strategic Operative',
    department: user?.department || 'Operations',
    location: user?.location || 'Global Hub 01',
    bio: user?.bio || 'Strategic lead for high-velocity campaign deployment and data synthesis.'
  });

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateProfile({
        fullName: profileData.fullName,
        jobTitle: profileData.jobTitle,
        department: profileData.department,
        location: profileData.location,
        bio: profileData.bio
      });
      toast.success('Core systems synchronized');
    } catch (error) {
      toast.error('Synchronization failed');
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-12 pb-24 relative">
      {/* Background Ambient Glows */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-emerald-500/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Page Header: Operations Center */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 px-4 sm:px-0 relative z-10">
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-1.5 h-8 bg-indigo-600 rounded-full" />
            <div>
              <h1 className="text-5xl font-black text-slate-900 tracking-tighter uppercase italic leading-none">
                System <span className="text-slate-400">Registry</span>
              </h1>
              <div className="flex items-center gap-3 mt-3">
                <div className="px-3 py-1 bg-slate-900 text-white rounded-md text-[8px] font-black uppercase tracking-[0.2em] leading-none">
                  Encrypted Protocol v3.0
                </div>
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest italic">Core Nexus Active</span>
              </div>
            </div>
          </div>
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.25em] max-w-xl leading-relaxed">
            Configure your digital fingerprint, security barricades, and deep-layer workspace heuristics.
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex flex-col text-right mr-4">
            <p className="text-[8px] font-black text-slate-300 uppercase tracking-[0.3em] mb-1">State: Synced</p>
            <p className="text-[10px] font-black text-slate-900 tabular-nums">14:08:22:93</p>
          </div>
          <Button 
            onClick={handleSave} 
            disabled={isSaving}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-10 h-16 rounded-[2rem] shadow-2xl shadow-indigo-200 uppercase tracking-[0.2em] text-[10px] font-black flex items-center gap-4 group transition-all hover:-translate-y-1 active:scale-95"
          >
            {isSaving ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Save size={18} className="group-hover:rotate-12 transition-transform" />
            )}
            {isSaving ? 'Synchronizing...' : 'Commit Core Update'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 relative z-10">
        {/* Navigation Sidebar: Technical Terminal */}
        <div className="lg:col-span-3 space-y-3">
          <div className="bg-white/40 backdrop-blur-xl border border-slate-100 rounded-[2.5rem] p-3 shadow-xl shadow-slate-200/40">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "w-full flex items-center gap-5 px-6 py-5 rounded-2xl transition-all duration-500 group relative overflow-hidden text-left mb-1 last:mb-0",
                  activeTab === tab.id 
                    ? "bg-slate-900 text-white shadow-2xl shadow-slate-900/20" 
                    : "hover:bg-slate-50 text-slate-400"
                )}
              >
                {activeTab === tab.id && (
                  <motion.div 
                    layoutId="activeTabIndicator"
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-indigo-500 rounded-full"
                  />
                )}
                <div className={cn(
                  "w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-500",
                  activeTab === tab.id ? "bg-white/10 text-white" : "bg-slate-100 text-slate-400 group-hover:scale-110"
                )}>
                  <tab.icon size={22} strokeWidth={activeTab === tab.id ? 2.5 : 2} />
                </div>
                <div className="flex flex-col">
                  <span className={cn(
                    "text-[11px] font-black uppercase tracking-[0.2em] transition-all",
                    activeTab === tab.id ? "text-white" : "text-slate-400 group-hover:text-slate-900"
                  )}>
                    {tab.label}
                  </span>
                  <span className="text-[7px] font-black uppercase tracking-widest opacity-40 mt-0.5">
                    Sector 0{TABS.findIndex(t => t.id === tab.id) + 1}
                  </span>
                </div>
                {activeTab === tab.id && (
                  <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
                )}
              </button>
            ))}
          </div>
          
          <div className="mt-8 px-6 py-8 bg-rose-50/30 rounded-[2.5rem] border border-rose-100/50">
             <div className="flex items-center gap-3 mb-4">
                <Shield size={14} className="text-rose-400" />
                <p className="text-[9px] font-black text-rose-400 uppercase tracking-[0.3em]">Identity Termination</p>
             </div>
             <p className="text-[10px] font-bold text-rose-900/40 uppercase tracking-widest leading-relaxed mb-6">Irreversible deletion of all registry data and biometric traces.</p>
             <button className="w-full h-12 bg-rose-500 text-white flex items-center justify-center gap-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.25em] shadow-lg shadow-rose-200 hover:bg-rose-600 transition-all active:scale-95 group">
                <Trash2 size={16} />
                Terminate Persona
             </button>
          </div>
        </div>

        {/* Content Area: Operations Console */}
        <div className="lg:col-span-9">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial="hidden"
              animate="visible"
              exit="hidden"
              variants={containerVariants}
              className="bg-white/60 backdrop-blur-3xl border border-white rounded-[3.5rem] p-12 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.08)] relative overflow-hidden min-h-[700px]"
            >
              <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-slate-50 rounded-full blur-[100px] pointer-events-none -translate-y-1/2 translate-x-1/2" />
              
              {activeTab === 'profile' && (
                <div className="space-y-16 relative z-10">
                  <motion.div variants={itemVariants} className="flex flex-col md:flex-row items-center gap-12">
                    <div className="relative group">
                       <div className="absolute -inset-4 bg-indigo-500/5 rounded-full blur-2xl group-hover:bg-indigo-500/10 transition-all duration-500" />
                       <Avatar 
                         fullName={profileData.fullName} 
                         initials={user?.initials} 
                         size={140} 
                         className="ring-[12px] ring-white shadow-[0_20px_50px_rgba(0,0,0,0.1)] relative z-10 transition-transform duration-700 group-hover:scale-105" 
                       />
                       <button className="absolute bottom-1 right-1 w-12 h-12 bg-slate-900 text-white rounded-[1.25rem] flex items-center justify-center shadow-xl hover:scale-110 active:scale-95 transition-all ring-[6px] ring-white z-20 group-hover:rotate-12">
                         <Camera size={20} />
                       </button>
                    </div>
                    <div className="flex-1 space-y-6 text-center md:text-left">
                       <div>
                         <h3 className="text-3xl font-black text-slate-900 tracking-tighter leading-none uppercase italic mb-3">Identity Matrix</h3>
                         <p className="text-[12px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-relaxed max-w-md">Your operational designation is broadcast across the verified network.</p>
                       </div>
                       <div className="flex flex-wrap justify-center md:justify-start gap-4">
                          <div className="flex items-center gap-3 px-4 py-2 bg-slate-900 rounded-xl shadow-lg shadow-slate-900/10">
                             <Shield size={14} className="text-indigo-400" />
                             <span className="text-[10px] font-black text-white uppercase tracking-widest">Clearance Level Blue</span>
                          </div>
                          <div className="flex items-center gap-3 px-4 py-2 bg-emerald-50 border border-emerald-100 rounded-xl">
                             <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                             <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest leading-none">Biometrics Synced</span>
                          </div>
                       </div>
                    </div>
                  </motion.div>

                  <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="space-y-3">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] ml-1">Asset Designator (Name)</label>
                       <Input 
                         value={profileData.fullName} 
                         onChange={e => setProfileData({...profileData, fullName: e.target.value})}
                         className="h-16 rounded-[1.5rem] bg-white border-slate-100 focus:border-indigo-600 font-bold uppercase tracking-tight text-lg shadow-sm"
                       />
                    </div>
                    <div className="space-y-3">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] ml-1">Communication Hub (Email)</label>
                       <Input 
                         value={profileData.email} 
                         disabled
                         className="h-16 rounded-[1.5rem] bg-slate-50 border-slate-100 font-bold text-slate-400 cursor-not-allowed uppercase tracking-tight text-lg"
                       />
                    </div>
                    <div className="space-y-3">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] ml-1">Operational Role</label>
                       <Input 
                         value={profileData.jobTitle} 
                         onChange={e => setProfileData({...profileData, jobTitle: e.target.value})}
                         className="h-16 rounded-[1.5rem] bg-white border-slate-100 focus:border-indigo-600 font-bold uppercase tracking-tight shadow-sm"
                       />
                    </div>
                    <div className="space-y-3">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] ml-1">Sector Origin (Location)</label>
                       <Input 
                         value={profileData.location} 
                         onChange={e => setProfileData({...profileData, location: e.target.value})}
                         className="h-16 rounded-[1.5rem] bg-white border-slate-100 focus:border-indigo-600 font-bold uppercase tracking-tight shadow-sm"
                       />
                    </div>
                    <div className="md:col-span-2 space-y-3">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] ml-1">Strategic Directive (Bio)</label>
                       <textarea 
                         rows={5}
                         className="w-full rounded-[2rem] bg-white border border-slate-100 p-8 font-bold text-slate-600 focus:outline-none focus:border-indigo-600 transition-all shadow-inner leading-relaxed text-[15px]"
                         value={profileData.bio}
                         onChange={e => setProfileData({...profileData, bio: e.target.value})}
                       />
                    </div>
                  </motion.div>
                </div>
              )}

              {activeTab === 'security' && (
                <div className="space-y-16 relative z-10">
                   <motion.div variants={itemVariants} className="space-y-4">
                      <h3 className="text-3xl font-black text-slate-900 uppercase italic tracking-tighter">Security Heuristics</h3>
                      <p className="text-[12px] font-bold text-slate-400 uppercase tracking-[0.2em]">Hardened protocol enforcement and credential shielding.</p>
                   </motion.div>

                   <motion.div variants={itemVariants} className="space-y-10">
                      <div className="p-10 bg-white border border-slate-100 rounded-[3rem] shadow-xl shadow-slate-200/40 space-y-10">
                         <div className="flex items-center justify-between gap-8">
                            <div className="flex items-center gap-6">
                               <div className="w-16 h-16 rounded-[1.5rem] bg-indigo-50 text-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-100">
                                  <Lock size={28} />
                               </div>
                               <div>
                                  <p className="text-[14px] font-black text-slate-900 uppercase tracking-[0.1em] leading-none mb-2">Access Key Rotation</p>
                                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Operational rotation suggested every 90 cycles.</p>
                               </div>
                            </div>
                            <Button variant="outline" className="h-12 rounded-2xl text-[10px] font-black uppercase tracking-widest px-8 italic border-slate-100 hover:bg-slate-50 transition-all">Initialize Shift</Button>
                         </div>
                         <div className="h-px bg-slate-50" />
                         <div className="flex items-center justify-between gap-8">
                            <div className="flex items-center gap-6">
                               <div className="w-16 h-16 rounded-[1.5rem] bg-emerald-50 text-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-100">
                                  <SmartphoneIcon size={28} />
                               </div>
                               <div>
                                  <p className="text-[14px] font-black text-slate-900 uppercase tracking-[0.1em] leading-none mb-2">Dual-Layer Biometrics</p>
                                  <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest mt-1 flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Signal Verified Active
                                  </p>
                               </div>
                            </div>
                            <Button variant="outline" className="h-12 rounded-2xl text-[10px] font-black uppercase tracking-widest px-8 border-slate-100 hover:bg-slate-50 transition-all">Audit Devices</Button>
                         </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                         <div className="p-10 bg-slate-900 rounded-[3rem] text-white flex flex-col justify-between shadow-2xl relative overflow-hidden group">
                             <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/20 rounded-full blur-3xl transform translate-x-12 -translate-y-12 transition-transform duration-1000 group-hover:scale-150" />
                             <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center mb-10 shadow-inner">
                                <Eye size={28} className="text-indigo-400" />
                             </div>
                             <div>
                                <h4 className="text-2xl font-black italic uppercase tracking-tighter mb-3">Live Access Log</h4>
                                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.15em] leading-relaxed">Continuous telemetry monitoring of every node connection and biometric handshake.</p>
                             </div>
                             <button className="mt-12 flex items-center gap-4 text-indigo-400 text-[10px] font-black uppercase tracking-[0.3em] hover:translate-x-4 transition-transform group/btn font-display">
                                DECRYPT LOGS <ChevronRight size={16} className="group-hover/btn:translate-x-2 transition-transform" />
                             </button>
                         </div>

                         <div className="p-10 bg-white border border-slate-100 rounded-[3rem] shadow-2xl shadow-slate-200/60 flex flex-col justify-between group">
                            <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center mb-10 shadow-sm transition-transform group-hover:rotate-6">
                               <SmartphoneIcon size={28} className="text-slate-400" />
                            </div>
                            <div>
                               <h4 className="text-2xl font-black italic uppercase tracking-tighter mb-3 text-slate-900">Trusted Hardare</h4>
                               <p className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.15em] leading-relaxed text-balance">The system has identified 3 verified hardware nodes within the current security perimeter.</p>
                            </div>
                            <button className="mt-12 flex items-center gap-4 text-slate-400 text-[10px] font-black uppercase tracking-[0.3em] hover:text-slate-900 transition-all font-display group/btn">
                               TERMINATE SESSIONS <ChevronRight size={16} className="group-hover/btn:translate-x-2 transition-transform" />
                            </button>
                         </div>
                      </div>
                   </motion.div>
                </div>
              )}

              {activeTab === 'notifications' && (
                <div className="space-y-16 relative z-10">
                   <motion.div variants={itemVariants} className="space-y-4">
                      <h3 className="text-3xl font-black text-slate-900 uppercase italic tracking-tighter">Signal Modulation</h3>
                      <p className="text-[12px] font-bold text-slate-400 uppercase tracking-[0.2em]">Calibrate the frequency and intensity of incoming operational signals.</p>
                   </motion.div>

                   <motion.div variants={itemVariants} className="space-y-4">
                      {[
                        { title: 'Deployment Pulse', desc: 'Alerts for synchronized campaign launches and local node shifts.', active: true },
                        { title: 'Lead Sign-offs', desc: 'Critical biometric approval requests for cross-sector assets.', active: true },
                        { title: 'Strategic Synthesis', desc: 'Weekly data compression and operational trajectory maps.', active: false },
                        { title: 'System Heartbeat', desc: 'Background maintenance and minor registry optimizations.', active: false },
                        { title: 'Network Mentions', desc: 'Encrypted peer communications and task assignation signals.', active: true }
                      ].map((item, idx) => (
                        <div key={idx} className="p-8 bg-white/60 border border-slate-100 rounded-[2.25rem] flex items-center justify-between group hover:bg-white hover:shadow-[0_20px_40px_rgba(0,0,0,0.04)] hover:-translate-y-1 transition-all duration-500">
                           <div className="space-y-2">
                              <p className="text-[15px] font-black text-slate-900 italic uppercase tracking-tight">{item.title}</p>
                              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">{item.desc}</p>
                           </div>
                           <button className={cn(
                             "w-14 h-7 rounded-full relative transition-all duration-500 shadow-inner",
                             item.active ? "bg-slate-900" : "bg-slate-200"
                           )}>
                              <div className={cn(
                                "absolute top-1 w-5 h-5 rounded-full bg-white transition-all duration-500 shadow-[0_2px_4px_rgba(0,0,0,0.2)]",
                                item.active ? "right-1" : "left-1"
                              )} />
                           </button>
                        </div>
                      ))}
                   </motion.div>
                </div>
              )}

              {activeTab === 'appearance' && (
                <div className="space-y-16 relative z-10">
                   <motion.div variants={itemVariants} className="space-y-4">
                      <h3 className="text-3xl font-black text-slate-900 uppercase italic tracking-tighter">Visual Heuristics</h3>
                      <p className="text-[12px] font-bold text-slate-400 uppercase tracking-[0.2em]">Architect the visual aesthetics of your command interface.</p>
                   </motion.div>

                   <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-8">
                      <button className="p-8 bg-white border-2 border-indigo-600 rounded-[2.5rem] space-y-6 shadow-2xl shadow-indigo-100/50 relative overflow-hidden group hover:scale-[1.02] transition-transform duration-500">
                         <div className="absolute top-4 right-4 flex items-center gap-2">
                            <span className="text-[8px] font-black text-indigo-600 uppercase tracking-widest">Active</span>
                            <div className="w-1.5 h-1.5 rounded-full bg-indigo-600 animate-pulse" />
                         </div>
                         <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 shadow-inner">
                            <Sun size={32} />
                         </div>
                         <div className="text-left">
                            <p className="text-[14px] font-black text-slate-900 uppercase tracking-[0.1em] mb-1">High Solaris</p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Maximum Semantic Clarity</p>
                         </div>
                      </button>

                      <button className="p-8 bg-slate-950 border-2 border-transparent rounded-[2.5rem] space-y-6 hover:border-slate-800 transition-all group hover:scale-[1.02] duration-500 shadow-2xl">
                         <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center text-indigo-400 shadow-inner">
                            <Moon size={32} />
                         </div>
                         <div className="text-left">
                            <p className="text-[14px] font-black text-white uppercase tracking-[0.1em] mb-1">Deep Obsidian</p>
                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Low-Light Optimization</p>
                         </div>
                      </button>

                      <button className="p-8 bg-slate-50 border-2 border-transparent rounded-[2.5rem] space-y-6 hover:border-slate-200 transition-all group hover:scale-[1.02] duration-500">
                         <div className={cn(
                           "w-16 h-16 rounded-2xl bg-white flex items-center justify-center text-emerald-500",
                           "shadow-sm ring-1 ring-slate-100"
                         )}>
                            <SmartphoneIcon size={32} />
                         </div>
                         <div className="text-left">
                            <p className="text-[14px] font-black text-slate-900 uppercase tracking-[0.1em] mb-1">OS Heuristics</p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Sync with Host Registry</p>
                         </div>
                      </button>
                   </motion.div>

                   <motion.div variants={itemVariants} className="p-10 bg-white/60 border border-slate-100 rounded-[3rem] flex items-center justify-between group hover:bg-white transition-all duration-700">
                      <div className="space-y-2">
                         <h4 className="text-[16px] font-black text-slate-900 italic uppercase tracking-tighter">Compact Command View</h4>
                         <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed max-w-sm">Aggressive information density for high-throughput monitoring.</p>
                      </div>
                      <button className="w-14 h-7 bg-slate-200 rounded-full relative transition-all duration-500">
                         <div className="absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow-md shadow-slate-400/50" />
                      </button>
                   </motion.div>
                </div>
              )}

              {activeTab === 'workspace' && (
                <div className="space-y-16 relative z-10">
                   <motion.div variants={itemVariants} className="space-y-4">
                      <h3 className="text-3xl font-black text-slate-900 uppercase italic tracking-tighter">Network Nexus</h3>
                      <p className="text-[12px] font-bold text-slate-400 uppercase tracking-[0.2em]">Global hub management and distributed integration relay.</p>
                   </motion.div>

                   <motion.div variants={itemVariants} className="grid grid-cols-1 gap-8">
                      <div className="p-10 bg-white border border-slate-100 rounded-[3rem] shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-700 flex flex-col md:flex-row md:items-center justify-between gap-8 group">
                         <div className="flex items-center gap-8">
                            <div className="w-20 h-20 rounded-[1.75rem] bg-indigo-50 flex items-center justify-center text-indigo-600 shadow-inner group-hover:scale-110 transition-transform duration-700">
                               <Globe size={36} />
                            </div>
                            <div>
                               <p className="text-xl font-black text-slate-900 italic uppercase tracking-tighter mb-1">Operational Domain Sync</p>
                               <p className="text-[12px] font-bold text-indigo-600 uppercase tracking-widest flex items-center gap-2 mt-2">
                                 relay.nexus-core.io <ExternalLink size={14} className="opacity-40" />
                               </p>
                            </div>
                         </div>
                         <Button variant="outline" className="h-14 rounded-2xl text-[11px] font-black uppercase tracking-[0.25em] px-10 border-slate-100 italic hover:bg-slate-50">Refresh Domain Sync</Button>
                      </div>

                      <div className="p-10 bg-slate-900 border border-slate-800 rounded-[3rem] shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-8 group relative overflow-hidden">
                         <div className="absolute -inset-10 bg-emerald-500/5 rounded-full blur-[80px] pointer-events-none group-hover:scale-150 transition-transform duration-1000" />
                         <div className="flex items-center gap-8 relative z-10">
                            <div className="w-20 h-20 rounded-[1.75rem] bg-white/5 flex items-center justify-center text-emerald-400 shadow-inner group-hover:scale-110 transition-transform duration-700">
                               <CreditCard size={36} />
                            </div>
                            <div>
                               <p className="text-xl font-black text-white italic uppercase tracking-tighter mb-1">Resource Allocation</p>
                               <div className="flex items-center gap-3 mt-2">
                                  <div className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded text-[9px] font-black text-emerald-400 uppercase tracking-widest leading-none">
                                    Enterprise Cluster Tier
                                  </div>
                               </div>
                            </div>
                         </div>
                         <Button className="h-14 rounded-2xl text-[11px] font-black uppercase tracking-[0.25em] px-10 bg-white text-slate-900 hover:bg-slate-50 font-display italic relative z-10 shadow-2xl">Refactor Node</Button>
                      </div>
                   </motion.div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

