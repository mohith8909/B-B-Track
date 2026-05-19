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
  { id: 'profile', label: 'Identity', icon: User },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'notifications', label: 'Signals', icon: Bell },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'workspace', label: 'Workspace', icon: HardDrive }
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

  const { isDarkMode, setDarkMode, compactView, toggleCompactView } = useUIStore();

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
    <div className="max-w-6xl mx-auto py-10 px-6 sm:px-10 space-y-12">
      {/* Page Header */}
      <header className={cn("flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b", isDarkMode ? "border-white/5" : "border-slate-200/60")}>
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 mb-1">
             <span className="text-[10px] font-medium text-indigo-500 uppercase tracking-[0.2em]">System Preferences</span>
             <div className={cn("w-1 h-1 rounded-full", isDarkMode ? "bg-white/20" : "bg-slate-300")} />
             <span className="text-[10px] font-bold text-app-muted uppercase tracking-[0.2em]">Build 2024.11.2</span>
          </div>
          <h2 className={cn("text-4xl font-black tracking-tight uppercase font-display italic", isDarkMode ? "text-white" : "text-slate-900")}>
            Account <span className="opacity-40 font-medium italic">Settings</span>
          </h2>
          <p className="text-app-muted text-sm font-medium">Manage your personal identity and workspace configurations.</p>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={handleSave} 
            disabled={isSaving}
            className={cn(
              "flex items-center gap-2 px-8 py-3 rounded-2xl text-[13px] font-black uppercase tracking-widest transition-all shadow-xl group min-w-[200px]",
              isDarkMode 
                ? "bg-white text-black shadow-white/5 hover:bg-slate-100" 
                : "bg-slate-900 text-white shadow-slate-900/10 hover:bg-slate-800"
            )}
          >
            {isSaving ? (
              <div className={cn("w-4 h-4 border-2 rounded-full animate-spin", isDarkMode ? "border-black/30 border-t-black" : "border-white/30 border-t-white")} />
            ) : (
              <Save size={16} className="group-hover:scale-110 transition-transform" />
            )}
            {isSaving ? 'Processing...' : 'Save Configuration'}
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 relative">
        {/* Navigation Sidebar */}
        <div className="lg:col-span-3 space-y-8">
          <nav className="flex flex-col gap-1.5">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "w-full flex items-center gap-4 px-5 py-3.5 rounded-2xl transition-all group relative text-left border",
                  activeTab === tab.id 
                    ? (isDarkMode 
                        ? "bg-white/10 border-white/20 text-white shadow-xl shadow-black/40" 
                        : "bg-white border-slate-200 text-slate-900 shadow-xl shadow-slate-200/40")
                    : "text-app-muted border-transparent hover:text-app-text hover:bg-app-text/5"
                )}
              >
                <div className={cn(
                  "p-2 rounded-xl transition-all",
                  activeTab === tab.id 
                    ? (isDarkMode ? "bg-white text-black" : "bg-slate-900 text-white")
                    : (isDarkMode ? "bg-white/5" : "bg-slate-100")
                )}>
                  <tab.icon size={16} strokeWidth={2.5} />
                </div>
                <span className="text-[13px] font-bold uppercase tracking-widest">{tab.label}</span>
                {activeTab === tab.id && (
                  <motion.div 
                    layoutId="activeTabGlow"
                    className="absolute -left-1 w-1 h-6 bg-accent rounded-full shadow-[0_0_12px_rgba(99,102,241,0.6)]"
                  />
                )}
              </button>
            ))}
          </nav>
          
          <div className={cn("p-6 rounded-3xl border transition-all", isDarkMode ? "bg-rose-500/[0.03] border-rose-500/20" : "bg-rose-50 border-rose-100")}>
             <div className="flex items-center gap-3 mb-3">
                <Shield size={16} className="text-rose-500" />
                <p className="text-[11px] font-black text-rose-500 uppercase tracking-widest">Danger Zone</p>
             </div>
             <p className="text-[11px] text-app-muted leading-relaxed mb-6 italic font-medium">Deleting your account is irreversible. All operational data will be purged from active clusters.</p>
             <button className={cn(
               "w-full py-3 rounded-xl text-[11px] font-black uppercase tracking-[0.2em] transition-all",
               isDarkMode 
                ? "bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white" 
                : "bg-white text-rose-500 border border-rose-200 hover:bg-rose-500 hover:text-white hover:border-rose-500 shadow-sm"
             )}>
                Terminate Identity
             </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="lg:col-span-9">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial="hidden"
              animate="visible"
              exit="hidden"
              variants={containerVariants}
              className="card-premium p-10 min-h-[650px] shadow-2xl relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                 {TABS.find(t => t.id === activeTab)?.icon && (
                   <div className="scale-[5] rotate-12">
                     {(() => {
                       const Icon = TABS.find(t => t.id === activeTab).icon;
                       return <Icon size={48} />;
                     })()}
                   </div>
                 )}
              </div>
              {activeTab === 'profile' && (
                <div className="space-y-12">
                   <motion.div variants={itemVariants} className="flex flex-col md:flex-row items-center gap-10">
                    <div className="relative group">
                       <Avatar 
                         fullName={profileData.fullName} 
                         initials={user?.initials} 
                         size={120} 
                         className={cn("ring-4 shadow-xl relative z-10 transition-transform duration-500 group-hover:scale-105", isDarkMode ? "ring-white/5 shadow-white/5" : "ring-white shadow-slate-200/50")} 
                       />
                       <button className={cn(
                         "absolute bottom-0 right-0 w-10 h-10 rounded-2xl flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-all ring-4 z-20",
                         isDarkMode ? "bg-white text-black ring-app-card" : "bg-black text-white ring-white"
                       )}>
                         <Camera size={16} />
                       </button>
                    </div>
                    <div className="flex-1 space-y-4 text-center md:text-left">
                       <div>
                         <h3 className={cn("text-2xl font-black tracking-tight mb-2 uppercase font-display italic", isDarkMode ? "text-white" : "text-slate-900")}>Public Identity</h3>
                         <p className="text-sm text-app-muted font-medium italic opacity-80 leading-relaxed">Your identity node is broadcasted across the Strategic Management Network.</p>
                       </div>
                       <div className="flex flex-wrap justify-center md:justify-start gap-3">
                          <div className={cn("flex items-center gap-2 px-3 py-1.5 rounded-full border", isDarkMode ? "bg-emerald-500/10 border-emerald-500/20" : "bg-emerald-50 border-emerald-100")}>
                             <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                             <span className={cn("text-[10px] font-black uppercase tracking-widest leading-none", isDarkMode ? "text-emerald-400" : "text-emerald-600")}>Protocol Verified</span>
                          </div>
                          <div className={cn("flex items-center gap-2 px-3 py-1.5 rounded-full border", isDarkMode ? "bg-white/5 border-white/10" : "bg-slate-50 border-slate-200")}>
                             <span className="text-[10px] font-black text-app-muted uppercase tracking-widest leading-none">Admin Nexus Authority</span>
                          </div>
                       </div>
                    </div>
                  </motion.div>

                  <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                       <label className="text-[11px] font-bold text-app-muted uppercase tracking-widest ml-1">Universal Alias</label>
                       <Input 
                         value={profileData.fullName} 
                         onChange={e => setProfileData({...profileData, fullName: e.target.value})}
                         className={cn("h-14 rounded-2xl font-bold tracking-tight px-6 border-0 transition-all focus:ring-2 focus:ring-accent/20", isDarkMode ? "bg-white/5 text-white" : "bg-slate-50 text-slate-900 shadow-inner")}
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[11px] font-bold text-app-muted uppercase tracking-widest ml-1">Registry Email</label>
                       <Input 
                         value={profileData.email} 
                         disabled
                         className={cn("h-14 rounded-2xl opacity-40 font-bold tracking-tight px-6 border-0 cursor-not-allowed", isDarkMode ? "bg-white/5 text-white" : "bg-slate-50 text-slate-900")}
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[11px] font-bold text-app-muted uppercase tracking-widest ml-1">Operational Designation</label>
                       <Input 
                         value={profileData.jobTitle} 
                         onChange={e => setProfileData({...profileData, jobTitle: e.target.value})}
                         className={cn("h-14 rounded-2xl font-bold tracking-tight px-6 border-0 transition-all focus:ring-2 focus:ring-accent/20", isDarkMode ? "bg-white/5 text-white" : "bg-slate-50 text-slate-900 shadow-inner")}
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[11px] font-bold text-app-muted uppercase tracking-widest ml-1">Deployment Location</label>
                       <Input 
                         value={profileData.location} 
                         onChange={e => setProfileData({...profileData, location: e.target.value})}
                         className={cn("h-14 rounded-2xl font-bold tracking-tight px-6 border-0 transition-all focus:ring-2 focus:ring-accent/20", isDarkMode ? "bg-white/5 text-white" : "bg-slate-50 text-slate-900 shadow-inner")}
                       />
                    </div>
                    <div className="md:col-span-2 space-y-2">
                       <label className="text-[11px] font-bold text-app-muted uppercase tracking-widest ml-1">Mission Directive Archive</label>
                       <textarea 
                         rows={4}
                         className={cn("w-full rounded-3xl p-6 font-bold tracking-tight border-0 transition-all focus:ring-2 focus:ring-accent/20 leading-relaxed text-sm", isDarkMode ? "bg-white/5 text-white" : "bg-slate-50 text-slate-900 shadow-inner")}
                         value={profileData.bio}
                         onChange={e => setProfileData({...profileData, bio: e.target.value})}
                       />
                    </div>
                  </motion.div>
                </div>
              )}

               {activeTab === 'security' && (
                <div className="space-y-10">
                   <motion.div variants={itemVariants} className="space-y-2">
                      <h3 className={cn("text-2xl font-black uppercase font-display italic tracking-tight", isDarkMode ? "text-white" : "text-slate-900")}>Access Protocols</h3>
                      <p className="text-sm text-app-muted font-medium italic opacity-80 leading-relaxed">Configure biometric shielding and encrypted handshake protocols.</p>
                   </motion.div>

                   <motion.div variants={itemVariants} className="space-y-6">
                      <div className={cn("p-8 border rounded-3xl flex items-center justify-between group transition-all", isDarkMode ? "bg-white/[0.02] border-white/5 hover:bg-white/5" : "bg-slate-50/50 border-slate-100 hover:bg-white hover:shadow-xl hover:shadow-slate-200/40")}>
                         <div className="flex items-center gap-6">
                            <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center transition-colors shadow-lg", isDarkMode ? "bg-white/5 text-white" : "bg-white text-slate-900")}>
                               <Lock size={24} />
                            </div>
                            <div>
                               <p className={cn("text-base font-black tracking-tight mb-0.5 uppercase", isDarkMode ? "text-white" : "text-slate-900")}>Authorization Matrix</p>
                               <p className="text-[11px] font-bold text-app-muted uppercase tracking-widest opacity-60">Last updated 14 cycles ago</p>
                            </div>
                         </div>
                         <Button variant="outline" className={cn("rounded-xl px-6 h-11 text-[11px] font-black tracking-widest uppercase", isDarkMode ? "border-white/10 text-white hover:bg-white/10" : "border-slate-200 text-slate-900 hover:bg-slate-50")}>Shift Layer</Button>
                      </div>
                      
                      <div className={cn("p-8 border rounded-3xl flex items-center justify-between group transition-all", isDarkMode ? "bg-white/[0.02] border-white/5 hover:bg-white/5" : "bg-slate-50/50 border-slate-100 hover:bg-white hover:shadow-xl hover:shadow-slate-200/40")}>
                         <div className="flex items-center gap-6">
                            <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center transition-colors shadow-lg", isDarkMode ? "bg-white/5 text-white" : "bg-white text-slate-900")}>
                               <SmartphoneIcon size={24} />
                            </div>
                            <div>
                               <p className={cn("text-base font-black tracking-tight mb-0.5 uppercase", isDarkMode ? "text-white" : "text-slate-900")}>Hardware Verification</p>
                               <div className="flex items-center gap-1.5">
                                 <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-glow shadow-emerald-500/40 animate-pulse" />
                                 <p className="text-[11px] font-bold text-emerald-500 uppercase tracking-widest">Active Device Protection</p>
                               </div>
                            </div>
                         </div>
                         <Button variant="outline" className={cn("rounded-xl px-6 h-11 text-[11px] font-black tracking-widest uppercase", isDarkMode ? "border-white/10 text-white hover:bg-white/10" : "border-slate-200 text-slate-900 hover:bg-slate-50")}>Audit Nodes</Button>
                      </div>
                   </motion.div>
                </div>
              )}

              {activeTab === 'appearance' && (
                <div className="space-y-12">
                   <motion.div variants={itemVariants} className="space-y-2">
                       <h3 className={cn("text-2xl font-black uppercase font-display italic tracking-tight", isDarkMode ? "text-white" : "text-slate-900")}>Interface Visuals</h3>
                       <p className="text-sm text-app-muted font-medium italic opacity-80 leading-relaxed">Architect the aesthetic trajectory of your operational console.</p>
                   </motion.div>

                   <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <button 
                        onClick={() => setDarkMode(false)}
                        className={cn(
                          "p-8 border-2 rounded-[2rem] flex flex-col gap-6 relative overflow-hidden group transition-all duration-700",
                          !isDarkMode 
                            ? "bg-white border-indigo-500 shadow-2xl shadow-indigo-500/10 scale-[1.02]" 
                            : "bg-white/5 border-white/5 opacity-60 hover:opacity-100"
                        )}
                      >
                         {!isDarkMode && (
                           <div className="absolute top-4 right-4 text-indigo-500">
                             <ShieldCheck size={20} />
                           </div>
                         )}
                         <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center transition-all shadow-lg", !isDarkMode ? "bg-amber-100 text-amber-600 scale-110" : "bg-white/10 text-app-muted")}>
                            <Sun size={28} />
                         </div>
                         <div className="text-left">
                            <p className={cn("text-lg font-black tracking-tight mb-0.5 uppercase", !isDarkMode ? "text-slate-900" : "text-app-muted")}>Luminescence</p>
                            <p className="text-[10px] font-black text-app-muted uppercase tracking-widest">Standard Dynamic Range</p>
                         </div>
                      </button>

                      <button 
                        onClick={() => setDarkMode(true)}
                        className={cn(
                          "p-8 border-2 rounded-[2rem] flex flex-col gap-6 relative overflow-hidden group transition-all duration-700",
                          isDarkMode 
                            ? "bg-black border-white shadow-2xl shadow-white/5 scale-[1.02]" 
                            : "bg-slate-50 border-slate-100 opacity-60 hover:opacity-100"
                        )}
                      >
                         {isDarkMode && (
                           <div className="absolute top-4 right-4 text-white">
                             <ShieldCheck size={20} />
                           </div>
                         )}
                         <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center transition-all shadow-lg", isDarkMode ? "bg-white text-black scale-110" : "bg-slate-200 text-app-muted")}>
                            <Moon size={28} />
                         </div>
                         <div className="text-left">
                            <p className={cn("text-lg font-black tracking-tight mb-0.5 uppercase", isDarkMode ? "text-white" : "text-app-muted")}>Obsidian Rift</p>
                            <p className="text-[10px] font-black text-app-muted uppercase tracking-widest">Photonic Suppression</p>
                         </div>
                      </button>
                   </motion.div>

                   <motion.div variants={itemVariants} className={cn("p-8 border rounded-[2rem] flex items-center justify-between group transition-all", isDarkMode ? "bg-white/[0.02] border-white/5 hover:bg-white/5" : "bg-slate-50/50 border-slate-100 hover:bg-white hover:shadow-xl hover:shadow-slate-200/40")}>
                      <div className="space-y-1">
                         <h4 className={cn("text-base font-black uppercase tracking-tight", isDarkMode ? "text-white" : "text-slate-900")}>High-Density Layout</h4>
                         <p className="text-[11px] font-bold text-app-muted uppercase tracking-widest opacity-60 italic">Optimize workspace for multi-telemetry visualization.</p>
                      </div>
                      <button 
                        onClick={toggleCompactView}
                        className={cn(
                          "w-12 h-6 rounded-full relative transition-all duration-500",
                          compactView ? "bg-accent shadow-[0_0_12px_rgba(99,102,241,0.4)]" : (isDarkMode ? "bg-white/10" : "bg-slate-300")
                        )}
                      >
                         <div className={cn(
                           "absolute top-1 w-4 h-4 rounded-full transition-all duration-500",
                           compactView ? "right-1 bg-white" : (isDarkMode ? "left-1 bg-white/40" : "left-1 bg-white shadow-sm")
                         )} />
                      </button>
                   </motion.div>
                </div>
              )}

               {activeTab === 'notifications' && (
                <div className="space-y-10">
                   <motion.div variants={itemVariants} className="space-y-2">
                       <h3 className={cn("text-2xl font-black uppercase font-display italic tracking-tight", isDarkMode ? "text-white" : "text-slate-900")}>Signal Modulation</h3>
                       <p className="text-sm text-app-muted font-medium italic opacity-80 leading-relaxed">Calibrate the frequency and priority of operational telemetry.</p>
                   </motion.div>

                   <motion.div variants={itemVariants} className="space-y-3">
                      {[
                        { title: 'Operational Alerts', desc: 'Sync signals for campaign shifts.', active: true },
                        { title: 'Strategic Inbound', desc: 'Approval requests from peer nodes.', active: true },
                        { title: 'Registry Sync', desc: 'Background maintenance updates.', active: false },
                        { title: 'Security Heartbeat', desc: 'Encrypted device pings.', active: true }
                      ].map((item, idx) => (
                        <div key={idx} className={cn("p-6 border rounded-2xl flex items-center justify-between group transition-all", isDarkMode ? "bg-white/[0.02] border-white/5 hover:bg-white/5" : "bg-white border-slate-100 hover:shadow-lg hover:shadow-slate-200/40")}>
                           <div className="space-y-1">
                              <p className={cn("text-[13px] font-black tracking-tight uppercase", isDarkMode ? "text-white" : "text-slate-900")}>{item.title}</p>
                              <p className="text-[11px] font-bold text-app-muted uppercase tracking-widest opacity-60 italic">{item.desc}</p>
                           </div>
                           <button className={cn(
                             "w-10 h-5 rounded-full relative transition-all duration-500",
                             item.active ? "bg-accent shadow-[0_0_8px_rgba(99,102,241,0.3)]" : (isDarkMode ? "bg-white/10" : "bg-slate-200")
                           )}>
                              <div className={cn(
                                "absolute top-0.75 w-3.5 h-3.5 rounded-full transition-all duration-500",
                                item.active ? "right-0.75 bg-white" : (isDarkMode ? "left-0.75 bg-white/40" : "left-0.75 bg-white shadow-sm")
                              )} />
                           </button>
                        </div>
                      ))}
                   </motion.div>
                </div>
              )}

              {activeTab === 'workspace' && (
                <div className="space-y-10">
                   <motion.div variants={itemVariants} className="space-y-2">
                      <h3 className={cn("text-2xl font-black uppercase font-display italic tracking-tight", isDarkMode ? "text-white" : "text-slate-900")}>Network Nexus</h3>
                      <p className="text-sm text-app-muted font-medium italic opacity-80 leading-relaxed">Global hub management and distributed integration relay.</p>
                   </motion.div>

                   <motion.div variants={itemVariants} className="grid grid-cols-1 gap-6">
                      <div className={cn("p-8 border rounded-3xl flex items-center justify-between group transition-all", isDarkMode ? "bg-white/[0.02] border-white/5 hover:bg-white/5" : "bg-slate-50/50 border-slate-100 hover:bg-white hover:shadow-xl hover:shadow-slate-200/40")}>
                         <div className="flex items-center gap-6">
                            <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center transition-colors shadow-lg", isDarkMode ? "bg-white/5 text-white" : "bg-white text-slate-900")}>
                               <Globe size={24} />
                            </div>
                            <div>
                               <p className={cn("text-base font-black tracking-tight mb-0.5 uppercase", isDarkMode ? "text-white" : "text-slate-900")}>Domain Synchronization</p>
                               <p className="text-[11px] font-bold text-app-muted uppercase tracking-widest opacity-60 italic">relay.nexus-core.io</p>
                            </div>
                         </div>
                         <Button variant="outline" className={cn("rounded-xl px-6 h-11 text-[11px] font-black tracking-widest uppercase", isDarkMode ? "border-white/10 text-white hover:bg-white/10" : "border-slate-200 text-slate-900 hover:bg-slate-50")}>Sync Node</Button>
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

