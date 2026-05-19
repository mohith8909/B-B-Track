import { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, Mail, Shield, Building, Search, Filter, 
  ArrowRight, MoreHorizontal, Plus, MessageSquare, 
  ExternalLink, Globe, Layout, UserCircle, X, Check, 
  ChevronDown, Settings2, Briefcase, Activity, 
  TrendingUp, Clock, RefreshCcw, Smartphone
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useDeliverableStore } from '../store/deliverableStore';
import { Avatar, ChannelIcon } from '../components/ui/Avatar';
import { cn } from '../lib/utils';
import { STATUS_CONFIG, DEPARTMENTS, ROLES } from '../lib/constants';

const UI_ROLES = Object.values(ROLES);
const UI_DEPARTMENTS = DEPARTMENTS;

export default function TeamPage() {
  const { users, user, getAllUsers, updateUser } = useAuthStore();
  const { deliverables, init: initDeliverables } = useDeliverableStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [selectedRole, setSelectedRole] = useState('All');
  const [sortBy, setSortBy] = useState('name'); // 'name', 'workload', 'dept'
  const [editingUser, setEditingUser] = useState(null);
  const [viewingProfile, setViewingProfile] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);

  useEffect(() => {
    getAllUsers();
    initDeliverables();
  }, [getAllUsers, initDeliverables]);

  const departmentsList = useMemo(() => {
    return ['All', ...UI_DEPARTMENTS];
  }, []);

  const rolesList = useMemo(() => {
    return ['All', ...UI_ROLES];
  }, []);

  const teamStats = useMemo(() => {
    const totalAssignments = deliverables.filter(d => !d.deleted && d.status !== 'completed').length;
    return {
      total: users.length,
      admins: users.filter(u => u.role === ROLES.ADMIN || u.role === ROLES.MASTER_ADMIN).length,
      activeTasks: totalAssignments,
      averageWorkload: users.length > 0 ? (totalAssignments / users.length).toFixed(1) : 0,
      deptBreakdown: UI_DEPARTMENTS.reduce((acc, dept) => {
        acc[dept] = users.filter(u => u.department === dept).length;
        return acc;
      }, {})
    };
  }, [users, deliverables]);

  const filteredUsers = useMemo(() => {
    let result = users.filter(u => {
      const matchesSearch = u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           u.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesDept = selectedDept === 'All' || u.department === selectedDept;
      const matchesRole = selectedRole === 'All' || u.role === selectedRole;
      return matchesSearch && matchesDept && matchesRole;
    });

    // Sorting
    result.sort((a, b) => {
      if (sortBy === 'name') return a.fullName.localeCompare(b.fullName);
      if (sortBy === 'dept') return (a.department || '').localeCompare(b.department || '');
      if (sortBy === 'workload') {
        const workloadA = deliverables.filter(d => d.assignedTo === a.id && !d.deleted && d.status !== 'completed').length;
        const workloadB = deliverables.filter(d => d.assignedTo === b.id && !d.deleted && d.status !== 'completed').length;
        return workloadB - workloadA;
      }
      return 0;
    });

    return result;
  }, [users, searchTerm, selectedDept, selectedRole, sortBy, deliverables]);

  const getUserWorkload = (userId) => {
    return deliverables.filter(d => d.assignedTo === userId && !d.deleted && d.status !== 'completed').length;
  };

  const getUserDeliverables = (userId) => {
    return deliverables.filter(d => d.assignedTo === userId && !d.deleted).sort((a, b) => new Date(b.dueDate) - new Date(a.dueDate));
  };

  const isAdmin = user?.role === ROLES.ADMIN || user?.role === ROLES.MASTER_ADMIN || user?.email === 'mohith9363@gmail.com';

  const handleUpdateMember = async (userId, updates) => {
    setIsUpdating(true);
    try {
      await updateUser(userId, updates);
      toast.success('Member permissions updated');
      setEditingUser(null);
    } catch (error) {
      toast.error('Failed to update member');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="font-sans pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-4 border-b border-slate-100 mb-6 px-6 max-w-7xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-1"
        >
          <div className="flex items-center gap-4">
            <div className="w-1.5 h-8 bg-indigo-600 rounded-full" />
            <div>
              <h1 className="text-5xl font-medium text-slate-900 tracking-tighter italic font-display uppercase leading-none">Command Nexus</h1>
              <div className="flex items-center gap-3 mt-3">
                <div className="px-3 py-1 bg-indigo-50 text-indigo-600 text-[8px] font-black uppercase tracking-widest rounded leading-none border border-indigo-100">Live Roster v4.2</div>
              </div>
            </div>
          </div>
          <p className="text-slate-400 text-[11px] font-medium tracking-tight uppercase max-w-xl mt-3">Operational Intelligence & Personal Management</p>
        </motion.div>
        <button 
          onClick={() => setShowInviteModal(true)}
          className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-black transition-all shadow-xl shadow-slate-900/10 active:scale-95"
        >
          <Plus size={16} strokeWidth={3} />
          Invite Node
        </button>
      </header>

      {/* Invite Member Modal */}
      <AnimatePresence>
        {showInviteModal && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowInviteModal(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-xl bg-white rounded-[3rem] shadow-2xl overflow-hidden"
            >
              <div className="p-12">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-3xl font-black tracking-tight text-slate-900">Invite Collaborator</h2>
                    <p className="text-slate-400 font-medium mt-1">Scale your creative engine</p>
                  </div>
                  <button onClick={() => setShowInviteModal(false)} className="w-12 h-12 flex items-center justify-center bg-slate-50 hover:bg-slate-100 rounded-2xl transition-colors">
                    <X size={20} className="text-slate-400" />
                  </button>
                </div>

                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block pl-1">Email Address</label>
                    <input 
                      type="email" 
                      placeholder="colleague@brandtom.ai"
                      className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold focus:outline-none focus:ring-4 focus:ring-indigo-50/50 focus:border-indigo-200 transition-all"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block pl-1">Level of Access</label>
                      <select className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold appearance-none cursor-pointer">
                        {UI_ROLES.map(r => <option key={r} value={r}>{r.replace('_', ' ').toUpperCase()}</option>)}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block pl-1">Operational Dept</label>
                      <select className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold appearance-none cursor-pointer">
                        {UI_DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="p-6 bg-indigo-50/50 rounded-3xl border border-indigo-100/50">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shrink-0 mt-1">
                        <Smartphone size={20} />
                      </div>
                      <div>
                        <p className="text-xs font-black text-indigo-900 uppercase tracking-tight mb-1">Seamless Onboarding</p>
                        <p className="text-[11px] text-indigo-600 font-medium leading-relaxed">
                          They will receive a secure magic link to integrate with your workspace via Google Auth.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-10 flex gap-4">
                  <button 
                    onClick={() => setShowInviteModal(false)}
                    className="flex-1 px-8 py-4 text-slate-500 font-black text-[11px] uppercase tracking-widest hover:text-slate-900 transition-colors"
                  >
                    Discard
                  </button>
                  <button 
                    onClick={() => {
                      toast.success('Invitation sent successfully');
                      setShowInviteModal(false);
                    }}
                    className="flex-[2] bg-indigo-600 text-white px-8 py-5 rounded-[1.5rem] font-black text-[11px] uppercase tracking-[0.2em] shadow-xl shadow-indigo-100 hover:scale-[1.02] active:scale-[0.98] transition-all"
                  >
                    Send Invitation
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Access Control Modal */}
      <AnimatePresence>
        {editingUser && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingUser(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-[3rem] shadow-2xl overflow-hidden"
            >
              <div className="p-10">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-2xl font-black tracking-tight">Manage Access</h2>
                  <button onClick={() => setEditingUser(null)} className="p-2 hover:bg-slate-50 rounded-full transition-colors">
                    <X size={20} className="text-slate-400" />
                  </button>
                </div>

                  <div className="flex items-center gap-6 mb-10 pb-10 border-b border-slate-50">
                    <Avatar initials={editingUser.initials} size={64} className="ring-4 ring-slate-50 shadow-lg" />
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 leading-tight">{editingUser.fullName}</h3>
                      <p className="text-xs font-medium text-slate-400">{editingUser.email}</p>
                      <div className="flex gap-1.5 mt-2">
                        <span className="px-2 py-0.5 bg-slate-100 text-[8px] font-black uppercase tracking-widest text-slate-500 rounded">
                          Current: {editingUser.department}
                        </span>
                        <span className="px-2 py-0.5 bg-indigo-50 text-[8px] font-black uppercase tracking-widest text-indigo-600 rounded">
                          Role: {editingUser.role?.replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                  </div>

                <div className="space-y-8">
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 block">System Role</label>
                    <div className="grid grid-cols-2 gap-3">
                      {UI_ROLES.map((r) => (
                        <button
                          key={r}
                          onClick={() => setEditingUser({ ...editingUser, role: r })}
                          className={cn(
                            "py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all",
                            editingUser.role === r 
                              ? "bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-100" 
                              : "bg-slate-50 border-slate-100 text-slate-400 hover:border-slate-300"
                          )}
                        >
                          {r.replace('_', ' ')}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 block">Department</label>
                    <div className="relative group">
                      <select 
                        value={editingUser.department || 'Operations Officer'}
                        onChange={(e) => setEditingUser({ ...editingUser, department: e.target.value })}
                        className="w-full pl-5 pr-12 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-700 appearance-none focus:outline-none focus:ring-4 focus:ring-indigo-50/50 focus:border-indigo-100 transition-all cursor-pointer"
                      >
                        {UI_DEPARTMENTS.map(d => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                      <ChevronDown size={18} className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none group-focus-within:text-indigo-600" />
                    </div>
                  </div>
                </div>

                <div className="mt-12 flex gap-3">
                  <button 
                    onClick={() => setEditingUser(null)}
                    className="flex-1 px-6 py-4 bg-slate-50 text-slate-500 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={() => handleUpdateMember(editingUser.id, { role: editingUser.role, department: editingUser.department })}
                    disabled={isUpdating}
                    className="flex-[2] px-6 py-4 bg-[#1D1D1F] text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center shadow-xl shadow-slate-200"
                  >
                    {isUpdating ? <RefreshCcw size={18} className="animate-spin" /> : 'Apply Permissions'}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Member Profile Slideover */}
      <AnimatePresence>
        {viewingProfile && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setViewingProfile(null)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[105]"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-xl bg-white shadow-2xl z-[106] overflow-hidden flex flex-col"
            >
              <div className="relative p-10 pb-0 shrink-0">
                <button 
                  onClick={() => setViewingProfile(null)}
                  className="absolute right-10 top-10 w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 hover:text-slate-900 transition-colors"
                >
                  <X size={20} />
                </button>

                <div className="flex items-center gap-8 mb-12">
                   <Avatar initials={viewingProfile.initials} size={100} className="ring-8 ring-slate-50 shadow-2xl" />
                   <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h2 className="text-3xl font-black tracking-tight text-slate-900">{viewingProfile.fullName}</h2>
                        {viewingProfile.role === 'admin' && <Shield size={20} className="text-indigo-600" />}
                      </div>
                      <p className="text-slate-400 font-bold mb-4">{viewingProfile.email}</p>
                      <div className="flex gap-2">
                        <span className="px-3 py-1 bg-slate-50 text-[10px] font-black uppercase tracking-widest text-slate-500 rounded-lg border border-slate-100">
                          {viewingProfile.department}
                        </span>
                        <span className="px-3 py-1 bg-indigo-50 text-[10px] font-black uppercase tracking-widest text-indigo-600 rounded-lg border border-indigo-100">
                          {viewingProfile.role?.replace('_', ' ')}
                        </span>
                      </div>
                   </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-10">
                   <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Active Workload</p>
                      <p className="text-3xl font-black text-slate-900">{getUserWorkload(viewingProfile.id)} <span className="text-sm font-medium text-slate-400">Tasks</span></p>
                   </div>
                   <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Member Since</p>
                      <p className="text-lg font-black text-slate-900">May 2024</p>
                   </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto px-10 pb-10 space-y-10 scrollbar-hide no-scrollbar">
                <div>
                   <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] mb-6 flex items-center gap-3">
                      <Activity size={16} className="text-indigo-500" /> Currently Handling
                   </h3>
                   <div className="space-y-4">
                      {getUserDeliverables(viewingProfile.id).length > 0 ? (
                        getUserDeliverables(viewingProfile.id).map(del => (
                          <div key={del.id} className="p-5 bg-white border border-slate-100 rounded-2xl shadow-sm hover:border-indigo-100 transition-all group">
                             <div className="flex items-start justify-between gap-4">
                                <div className="min-w-0">
                                   <div className="flex items-center gap-2 mb-1">
                                      <ChannelIcon channel={del.channel} size={14} />
                                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{del.channel}</span>
                                   </div>
                                   <h4 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors truncate">{del.title}</h4>
                                </div>
                                <div className={cn("px-2 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest shrink-0", STATUS_CONFIG[del.status]?.bgColor, STATUS_CONFIG[del.status]?.color)}>
                                   {del.status.replace('_', ' ')}
                                </div>
                             </div>
                          </div>
                        ))
                      ) : (
                        <div className="py-12 text-center bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                           <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">No assigned deliverables</p>
                        </div>
                      )}
                   </div>
                </div>

                <div className="pt-8 border-t border-slate-100">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em]">Quick Actions</h3>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <button className="flex items-center justify-center gap-3 p-4 bg-slate-50 hover:bg-slate-100 rounded-2xl text-xs font-black uppercase tracking-widest transition-all">
                       <Mail size={16} /> Email
                    </button>
                    <button className="flex items-center justify-center gap-3 p-4 bg-slate-50 hover:bg-slate-100 rounded-2xl text-xs font-black uppercase tracking-widest transition-all">
                       <MessageSquare size={16} /> Direct
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Team Info Cards */}
      <section className="pb-12 px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
           <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between"
           >
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Global Force Capacity</p>
              <div className="flex items-end justify-between mt-2">
                <p className="text-3xl font-black text-slate-900 tabular-nums">{teamStats.total}</p>
                <div className="flex items-center gap-1 text-[9px] font-black text-emerald-500 uppercase">
                  <TrendingUp size={10} /> Active Delta
                </div>
              </div>
           </motion.div>
           <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between"
           >
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Operations</p>
              <div className="flex items-end justify-between mt-2">
                <p className="text-3xl font-black text-indigo-600 tabular-nums">{teamStats.activeTasks}</p>
                <div className="flex items-center gap-1 text-[9px] font-black text-slate-400 uppercase">
                  Task Matrix
                </div>
              </div>
           </motion.div>
           <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between"
           >
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Avg Grid Workload</p>
              <div className="flex items-end justify-between mt-2">
                <p className="text-3xl font-black text-slate-900 tabular-nums">{teamStats.averageWorkload}</p>
                <div className="flex items-center gap-1 text-[9px] font-black text-indigo-400 uppercase">
                  Tasks / Node
                </div>
              </div>
           </motion.div>
           <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-slate-900 p-4 rounded-xl shadow-lg flex flex-col justify-between"
           >
              <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">System Health</p>
              <div className="flex items-end justify-between mt-2">
                <p className="text-3xl font-black text-white italic">PRO</p>
                <div className="flex items-center gap-1.5">
                   <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                   <span className="text-[9px] font-black text-white/40">Verified</span>
                </div>
              </div>
           </motion.div>
        </div>
      </section>

      {/* Controls */}
      <section className="sticky top-0 z-40 bg-[#FBFBFD]/80 backdrop-blur-xl border-b border-slate-100 mb-12">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col gap-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide no-scrollbar">
              {departmentsList.map((dept) => (
                <button
                  key={dept}
                  onClick={() => setSelectedDept(dept)}
                  className={cn(
                    "px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-300",
                    selectedDept === dept 
                      ? "bg-[#1D1D1F] text-white shadow-xl shadow-slate-200" 
                      : "bg-white text-slate-500 hover:bg-slate-50 border border-slate-100"
                  )}
                >
                  {dept}
                </button>
              ))}
            </div>

            <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={16} />
              <input 
                type="text" 
                placeholder="Search team..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-12 pr-6 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-medium w-full md:w-80 shadow-sm focus:outline-none focus:ring-4 focus:ring-indigo-50/50 focus:border-indigo-100 transition-all"
              />
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center gap-6 border-t border-slate-50 pt-3">
             <div className="flex items-center gap-3">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Filter Role:</span>
                <div className="flex items-center gap-1.5">
                   {rolesList.map(r => (
                     <button 
                       key={r}
                       onClick={() => setSelectedRole(r)}
                       className={cn(
                         "px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all",
                         selectedRole === r ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-400 hover:bg-slate-200"
                       )}
                     >
                       {r.replace('_', ' ')}
                     </button>
                   ))}
                </div>
             </div>

             <div className="flex items-center gap-3 md:ml-auto">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sort By:</span>
                <div className="flex items-center gap-1.5">
                   {[
                     { label: 'Name', value: 'name' },
                     { label: 'Workload', value: 'workload' },
                     { label: 'Dept', value: 'dept' }
                   ].map(s => (
                     <button 
                       key={s.value}
                       onClick={() => setSortBy(s.value)}
                       className={cn(
                         "px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all",
                         sortBy === s.value ? "bg-slate-900 text-white" : "bg-white text-slate-400 border border-slate-100"
                       )}
                     >
                       {s.label}
                     </button>
                   ))}
                </div>
             </div>
          </div>
        </div>
      </section>

      {/* Team Grid */}
      <section className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          <AnimatePresence mode="popLayout">
            {filteredUsers.map((member, index) => {
              const workload = getUserWorkload(member.id);
              return (
              <motion.div
                key={member.id}
                layout
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.5, delay: index * 0.05 }}
                className="group relative bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] hover:shadow-2xl hover:shadow-indigo-100/30 transition-all duration-500 hover:-translate-y-3 overflow-hidden"
              >
                {/* Visual Accent */}
                <div className="absolute top-0 right-0 w-40 h-40 bg-slate-50 rounded-full blur-3xl -mr-20 -mt-20 group-hover:bg-indigo-100/40 transition-colors duration-700" />
                
                {/* Top Bar Actions */}
                <div className="absolute top-6 right-6 z-20 flex gap-2">
                  {isAdmin && member.id !== user?.id && (
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingUser(member);
                      }}
                      className="p-2.5 bg-white/80 backdrop-blur-md shadow-lg rounded-xl border border-slate-100 text-slate-400 hover:text-indigo-600 hover:border-indigo-100 transition-all opacity-0 group-hover:opacity-100"
                    >
                      <Settings2 size={16} />
                    </button>
                  )}
                  <button 
                    onClick={() => setViewingProfile(member)}
                    className="p-2.5 bg-white/80 backdrop-blur-md shadow-lg rounded-xl border border-slate-100 text-slate-400 hover:text-indigo-600 hover:border-indigo-100 transition-all opacity-0 group-hover:opacity-100"
                  >
                    <ExternalLink size={16} />
                  </button>
                </div>

                <div className="relative z-10 flex flex-col cursor-pointer" onClick={() => setViewingProfile(member)}>
                  <div className="mb-8 relative self-center">
                     <div className="absolute inset-0 bg-indigo-100/50 rounded-full blur-2xl scale-0 group-hover:scale-150 transition-transform duration-700" />
                     <Avatar 
                        initials={member.initials || '??'} 
                        fullName={member.fullName} 
                        size={112}
                        className={cn(
                          "ring-8 ring-white shadow-2xl group-hover:scale-105 transition-transform duration-500",
                          member.id === user?.id && "ring-indigo-100" // Highlight current user
                        )}
                     />
                     {(member.role === 'admin' || member.role === 'master_admin') && (
                       <div className="absolute -bottom-1 -right-1 w-9 h-9 bg-indigo-600 rounded-2xl flex items-center justify-center text-white border-4 border-white shadow-xl rotate-12">
                         <Shield size={16} fill="currentColor" />
                       </div>
                     )}
                     {member.id === user?.id && (
                        <div className="absolute top-0 -left-2 px-2 py-1 bg-slate-900 text-white text-[8px] font-black uppercase tracking-widest rounded shadow-lg -rotate-12 border border-slate-700">
                          You
                        </div>
                     )}
                  </div>

                  <h3 className="text-xl font-black tracking-tight text-slate-900 group-hover:text-indigo-600 transition-colors text-center">
                    {member.fullName}
                  </h3>
                  
                  <div className="flex items-center justify-center gap-2 mt-2 mb-6">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">{member.department || 'Operations Officer'}</span>
                    <div className="w-1 h-1 rounded-full bg-slate-200" />
                    <span className="text-[9px] font-black text-indigo-500 uppercase tracking-[0.2em]">{member.role?.replace('_', ' ')}</span>
                  </div>

                  {/* Operational Metrics - High Fidelity */}
                  <div className="grid grid-cols-2 gap-2 mb-6">
                     <div className="p-3 bg-slate-50 rounded-xl border border-slate-100/50 group-hover:bg-white group-hover:border-indigo-100 transition-all">
                        <p className="text-[7px] font-black text-slate-400 uppercase tracking-widest mb-1">Utilization</p>
                        <p className="text-sm font-black text-slate-900">{Math.min(100, Math.round((workload / 6) * 100))}%</p>
                     </div>
                     <div className="p-3 bg-slate-50 rounded-xl border border-slate-100/50 group-hover:bg-white group-hover:border-indigo-100 transition-all">
                        <p className="text-[7px] font-black text-slate-400 uppercase tracking-widest mb-1">Queue</p>
                        <p className="text-sm font-black text-slate-900">{workload} Active</p>
                     </div>
                  </div>

                  <div className="flex items-center justify-center gap-2">
                    <button className="flex-[2] h-10 bg-slate-900 text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-black transition-all shadow-lg active:scale-95">
                       Sync Protocol
                    </button>
                    <button className="flex-1 h-10 flex items-center justify-center bg-slate-50 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-900 transition-all border border-slate-100 active:scale-95">
                       <Mail size={14} />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
            })}
          </AnimatePresence>

          {/* Invite Card - Only for Admins */}
          {isAdmin && (
            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ scale: 1.02, y: -8 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowInviteModal(true)}
              className="group relative p-10 rounded-[2.5rem] border-2 border-dashed border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/10 flex flex-col items-center justify-center text-center transition-all duration-300 min-h-[440px]"
            >
              <div className="w-20 h-20 bg-slate-50 rounded-[2rem] flex items-center justify-center mb-6 group-hover:bg-indigo-100 transition-all shadow-inner group-hover:rotate-12">
                <Plus size={40} className="text-slate-300 group-hover:text-indigo-600" />
              </div>
              <h3 className="text-xl font-black text-slate-900 tracking-tight">Deploy New Talent</h3>
              <p className="text-[10px] text-slate-400 font-bold mt-2 uppercase tracking-[0.2em] max-w-[200px] leading-relaxed">Expand your creative production capacity</p>
            </motion.button>
          )}
        </div>

        {filteredUsers.length === 0 && (
          <div className="py-24 text-center">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Users size={32} className="text-slate-300" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 uppercase tracking-tight">No members found</h3>
            <p className="text-slate-400 text-sm mt-1 uppercase font-black tracking-widest">Adjust your search or filter terms</p>
          </div>
        )}
      </section>

      {/* Footer Info */}
      <section className="max-w-7xl mx-auto px-6 mt-32">
        <div className="p-12 bg-[#F5F5F7] rounded-[3rem] flex flex-col md:flex-row items-center justify-between gap-12">
          <div className="space-y-4 text-center md:text-left">
            <h2 className="text-3xl font-bold tracking-tight">Work with the best.</h2>
            <p className="text-slate-500 max-w-md font-medium leading-relaxed">
              We're always looking for talented individuals to join our mission in transforming how marketing happens.
            </p>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-4">
              <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-full border border-slate-200 text-[10px] font-black uppercase tracking-widest text-slate-600">
                <Globe size={14} /> Global Remote
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-full border border-slate-200 text-[10px] font-black uppercase tracking-widest text-slate-600">
                <Layout size={14} /> Creative First
              </div>
            </div>
          </div>
          <button className="px-10 py-5 bg-[#1D1D1F] text-white rounded-full font-bold text-lg hover:scale-105 active:scale-95 transition-all shadow-2xl shadow-slate-300">
            View Careers
          </button>
        </div>
      </section>
    </div>
  );
}
