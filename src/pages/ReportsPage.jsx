import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { useDeliverableStore } from '@/store/deliverableStore';
import { useCampaignStore } from '@/store/campaignStore';
import { useUIStore } from '@/store/uiStore';
import { CURRENCY_FORMATTER, CHANNEL_CONFIG, STATUS_CONFIG } from '@/lib/constants';
import { Download, FileDown, TrendingUp, Calendar as CalendarIcon, CheckCircle, Clock, Trash2, ShieldAlert } from 'lucide-react';
import { exportToExcel } from '@/lib/exportUtils';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import toast from 'react-hot-toast';
import { filterDeleted } from '@/lib/filterUtils';

export default function ReportsPage() {
  const { deliverables } = useDeliverableStore();
  const { campaigns } = useCampaignStore();
  const { isDarkMode } = useUIStore();

  const totalCampaigns = filterDeleted(campaigns).length;
  const activeDeliverables = filterDeleted(deliverables);
  const totalDeliverables = activeDeliverables.length;
  const completedDeliverables = activeDeliverables.filter(d => d.status === 'completed').length;
  const completionRate = totalDeliverables > 0 ? Math.round((completedDeliverables / totalDeliverables) * 100) : 0;
  
  const upcomingDeadlines = activeDeliverables.filter(d => d.status !== 'completed' && new Date(d.dueDate) > new Date()).length;
  const overdueItems = activeDeliverables.filter(d => d.status !== 'completed' && new Date(d.dueDate) < new Date()).length;

  const deliverablesByChannel = Object.entries(activeDeliverables.reduce((acc, d) => {
    acc[d.channel] = (acc[d.channel] || 0) + 1;
    return acc;
  }, {})).map(([channel, count]) => ({
    name: CHANNEL_CONFIG[channel]?.label || channel,
    count,
    color: CHANNEL_CONFIG[channel]?.color || '#6366F1'
  })).sort((a, b) => b.count - a.count);

  const statusData = Object.entries(activeDeliverables.reduce((acc, d) => {
    acc[d.status] = (acc[d.status] || 0) + 1;
    return acc;
  }, {})).map(([status, value]) => ({
    name: STATUS_CONFIG[status]?.label || status,
    value,
    color: status === 'completed' ? '#10B981' : status === 'live' ? '#22C55E' : status === 'in_progress' ? '#3B82F6' : '#94A3B8'
  }));

  const handleExportExcel = () => {
    const summary = [
      { Metric: 'Total Campaigns', Value: totalCampaigns },
      { Metric: 'Total Deliverables', Value: totalDeliverables },
      { Metric: 'Completion Rate', Value: `${completionRate}%` },
      { Metric: 'Upcoming Deadlines', Value: upcomingDeadlines },
    ];

    const campaignDetails = filterDeleted(campaigns).map(c => ({
      Name: c.name,
      Client: c.client,
      Status: c.status,
      Objective: c.objective,
      Start: c.startDate,
      End: c.endDate
    }));

    exportToExcel({
      'Summary': summary,
      'By Campaign': campaignDetails,
      'Deliverables': activeDeliverables.map(d => ({ 
         Title: d.title, 
         Channel: d.channel, 
         Status: d.status, 
         Due: d.dueDate 
      }))
    }, `brandtom-report-${new Date().toISOString().split('T')[0]}`);
    toast.success('Excel report generated');
  };

  return (
    <div className="space-y-10 font-sans pb-20">
      <header className={cn("flex flex-col md:flex-row md:items-center justify-between gap-4 py-6 border-b mb-2", isDarkMode ? "border-white/5" : "border-slate-200/50")}>
        <motion.div 
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-1"
        >
          <div className="flex items-center gap-4">
            <div className="w-1.5 h-8 bg-indigo-500 rounded-full shadow-[0_0_15px_rgba(99,102,241,0.5)]" />
            <div>
              <h1 className={cn("text-3xl md:text-4xl font-black tracking-tighter italic font-display uppercase leading-none", isDarkMode ? "text-white" : "text-slate-900")}>
                Diagnostic Center
              </h1>
              <div className="flex items-center gap-3 mt-3">
                <span className={cn("px-2.5 py-0.5 text-[8px] font-black uppercase tracking-widest rounded border", isDarkMode ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/20" : "bg-indigo-50 text-indigo-700 border-indigo-100")}>
                  Analytics & Reports
                </span>
                <span className={cn("px-2.5 py-0.5 text-[8px] font-black uppercase tracking-widest rounded border flex items-center gap-1", isDarkMode ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-emerald-50 text-emerald-700 border-emerald-100")}>
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> SYSTEM_DESCR_OK
                </span>
              </div>
            </div>
          </div>
          <p className="text-app-muted text-xs font-semibold uppercase max-w-xl mt-3">Campaign execution metrics & investment diagnostics.</p>
        </motion.div>
        
        <div className="flex gap-2">
          <button 
            onClick={() => window.print()} 
            className={cn("flex items-center gap-2 px-4 py-2 border rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition-all shadow-sm", 
              isDarkMode ? "bg-white/5 border-white/5 text-white hover:bg-white/10" : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50")}
          >
            <Download size={14} /> PDF
          </button>
          <button 
            onClick={handleExportExcel} 
            className="flex items-center gap-2 px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-xl shadow-indigo-500/10"
          >
            <FileDown size={14} /> Excel
          </button>
        </div>
      </header>

      {/* KPI Row (Styled like a luxury tracking screen) */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Campaigns', value: totalCampaigns, icon: CalendarIcon, color: 'text-indigo-500', bg: 'bg-indigo-500/10' },
          { label: 'Deliverables', value: totalDeliverables, icon: CheckCircle, color: 'text-emerald-500', bg: 'bg-emerald-505/10' },
          { label: 'Completion', value: `${completionRate}%`, icon: TrendingUp, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
          { label: 'Upcoming', value: upcomingDeadlines, icon: Clock, color: 'text-amber-500', bg: 'bg-amber-500/10' },
          { label: 'Overdue', value: overdueItems, icon: ShieldAlert, color: 'text-rose-500', bg: 'bg-rose-500/10' },
        ].map((kpi) => (
          <div 
            key={kpi.label} 
            className={cn("p-5 rounded-2xl border transition-all duration-300 shadow-sm flex flex-col justify-between", 
              isDarkMode ? "bg-white/[0.02] border-white/5 hover:border-white/10" : "bg-white border-slate-200/60 hover:border-slate-300")}
          >
            <div className={cn("p-1.5 rounded-lg w-fit mb-3", isDarkMode ? "bg-white/5" : "bg-slate-50")}>
              <kpi.icon size={16} className={kpi.color} strokeWidth={2.5} />
            </div>
            <div>
              <p className="text-[9px] font-black text-app-muted uppercase tracking-widest mb-0.5">{kpi.label}</p>
              <h3 className={cn("text-2.5xl font-black tracking-tight", isDarkMode ? "text-white" : "text-slate-900")}>{kpi.value}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Deliverables By Channel */}
        <div className={cn("p-6 lg:p-8 rounded-2xl border shadow-sm h-[400px] flex flex-col justify-between", 
          isDarkMode ? "bg-white/[0.02] border-white/5" : "bg-white border-slate-200/60")}>
          <h3 className={cn("text-xs font-black uppercase tracking-widest mb-6", isDarkMode ? "text-slate-300" : "text-slate-900")}>
            Deliverables by Channel
          </h3>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deliverablesByChannel} layout="vertical" margin={{ left: 10, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={isDarkMode ? 'rgba(255,255,255,0.04)' : '#f1f5f9'} />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 700, fill: isDarkMode ? '#a1a1aa' : '#64748b' }}
                  width={90}
                />
                <Tooltip 
                  cursor={{ fill: isDarkMode ? 'rgba(255,255,255,0.02)' : '#f8fafc' }}
                  contentStyle={{ 
                    borderRadius: '12px', 
                    border: isDarkMode ? '1px solid rgba(255,255,255,0.1)' : 'none', 
                    boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)',
                    background: isDarkMode ? '#1e293b' : '#ffffff',
                    color: isDarkMode ? '#ffffff' : '#000000',
                  }}
                />
                <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                  {deliverablesByChannel.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status Breakdown */}
        <div className={cn("p-6 lg:p-8 rounded-2xl border shadow-sm h-[400px] flex flex-col justify-between", 
          isDarkMode ? "bg-white/[0.02] border-white/5" : "bg-white border-slate-200/60")}>
          <h3 className={cn("text-xs font-black uppercase tracking-widest mb-6", isDarkMode ? "text-slate-300" : "text-slate-900")}>
            Status Breakdown
          </h3>
          <div className="flex-1 min-h-0 flex flex-col sm:flex-row items-center justify-around gap-4">
            <div className="w-full sm:w-1/2 h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      borderRadius: '12px', 
                      background: isDarkMode ? '#1e293b' : '#ffffff',
                      border: isDarkMode ? '1px solid rgba(255,255,255,0.1)' : 'none' 
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            <div className="space-y-2 w-full sm:w-1/2">
              {statusData.map(s => (
                <div key={s.name} className={cn("flex items-center gap-2.5 p-2 rounded-lg border", isDarkMode ? "bg-black/20 border-white/5" : "bg-slate-50 border-slate-100")}>
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                  <span className="text-xs font-bold text-app-muted truncate">{s.name}</span>
                  <span className={cn("text-xs font-mono font-bold ml-auto tabular-nums", isDarkMode ? "text-white" : "text-slate-900")}>
                    {s.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Progress Chart */}
      <div className={cn("p-6 lg:p-8 rounded-2xl border shadow-sm h-[400px] flex flex-col justify-between", 
        isDarkMode ? "bg-white/[0.02] border-white/5" : "bg-white border-slate-200/60")}>
        <h3 className={cn("text-xs font-black uppercase tracking-widest mb-8", isDarkMode ? "text-slate-300" : "text-slate-900")}>
          Asset Delivery Progress (%)
        </h3>
        <div className="flex-1 min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={campaigns.filter(c => !c.deleted).slice(-10).map(c => {
              const cDeliverables = deliverables.filter(d => d.campaignId === c.id && !d.deleted);
              const cCompleted = cDeliverables.filter(d => d.status === 'completed').length;
              return {
                name: c.name,
                progress: cDeliverables.length > 0 ? Math.round((cCompleted / cDeliverables.length) * 100) : 0
              };
            })}>
              <defs>
                <linearGradient id="colorProgress" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366F1" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#6366F1" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? 'rgba(255,255,255,0.04)' : '#f1f5f9'} />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 9, fontWeight: 600, fill: '#64748b' }}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 9, fontWeight: 600, fill: '#64748b' }}
                domain={[0, 100]}
              />
              <Tooltip 
                contentStyle={{ 
                  borderRadius: '12px', 
                  background: isDarkMode ? '#1e293b' : '#ffffff',
                  border: isDarkMode ? '1px solid rgba(255,255,255,0.1)' : 'none' 
                }}
              />
              <Area type="monotone" dataKey="progress" stroke="#6366F1" fillOpacity={1} fill="url(#colorProgress)" strokeWidth={2.5} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
