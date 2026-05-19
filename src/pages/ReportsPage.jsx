import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area
} from 'recharts';
import { useDeliverableStore } from '@/store/deliverableStore';
import { useCampaignStore } from '@/store/campaignStore';
import { CURRENCY_FORMATTER, CHANNEL_CONFIG, STATUS_CONFIG } from '@/lib/constants';
import { Button } from '@/components/ui/Button';
import { Download, FileDown, TrendingUp, Calendar as CalendarIcon, CheckCircle, Clock, PieChart as PieIcon, Trash2 } from 'lucide-react';
import { exportToExcel, exportToCSV } from '@/lib/exportUtils';
import toast from 'react-hot-toast';

export default function ReportsPage() {
  const { deliverables } = useDeliverableStore();
  const { campaigns } = useCampaignStore();

  const totalCampaigns = campaigns.filter(c => !c.deleted).length;
  const activeDeliverables = deliverables.filter(d => !d.deleted);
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

    const campaignDetails = campaigns.filter(c => !c.deleted).map(c => ({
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
    <div className="space-y-10 font-sans">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-4 border-b border-slate-100 mb-2">
        <motion.div 
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-1"
        >
          <div className="flex items-center gap-4">
            <div className="w-1.5 h-8 bg-indigo-600 rounded-full" />
            <div>
              <h1 className="text-5xl font-medium text-slate-900 tracking-tighter italic font-display uppercase leading-none">Diagnostic Center</h1>
              <div className="flex items-center gap-3 mt-3">
                <div className="px-3 py-1 bg-indigo-50 text-indigo-600 text-[8px] font-black uppercase tracking-widest rounded leading-none border border-indigo-100">Analytics & Reports</div>
              </div>
            </div>
          </div>
          <p className="text-slate-400 text-[11px] font-medium tracking-tight uppercase max-w-xl mt-3">Campaign analytics and execution insights.</p>
        </motion.div>
        <div className="flex gap-2">
          <button onClick={() => window.print()} className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-slate-50 transition-all">
            <Download size={14} /> PDF
          </button>
          <button onClick={handleExportExcel} className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-black transition-all shadow-xl shadow-slate-900/10">
            <FileDown size={14} /> Excel
          </button>
        </div>
      </header>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Campaigns', value: totalCampaigns, icon: CalendarIcon, color: 'text-indigo-600' },
          { label: 'Deliverables', value: totalDeliverables, icon: CheckCircle, color: 'text-emerald-600' },
          { label: 'Completion', value: `${completionRate}%`, icon: TrendingUp, color: 'text-emerald-600' },
          { label: 'Upcoming', value: upcomingDeadlines, icon: Clock, color: 'text-amber-600' },
          { label: 'Overdue', value: overdueItems, icon: Trash2, color: 'text-rose-600' },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:border-indigo-200 transition-colors">
            <kpi.icon size={14} className={`${kpi.color} mb-2`} />
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{kpi.label}</p>
            <h3 className="text-xl font-black text-slate-900 mt-0.5">{kpi.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Deliverables By Channel */}
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm h-[400px] flex flex-col">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-tight mb-6">Deliverables by Channel</h3>
          <div className="flex-1">
             <ResponsiveContainer width="100%" height="100%">
                <BarChart data={deliverablesByChannel} layout="vertical" margin={{ left: 40, right: 20 }}>
                   <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                   <XAxis type="number" hide />
                   <YAxis 
                    dataKey="name" 
                    type="category" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 11, fontWeight: 600, fill: '#64748b' }}
                   />
                   <Tooltip 
                    cursor={{ fill: '#f8fafc' }}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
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
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm h-[400px] flex flex-col">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-tight mb-6">Status Breakdown</h3>
          <div className="flex-1">
             <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                   <Pie
                    data={statusData}
                    innerRadius={80}
                    outerRadius={120}
                    paddingAngle={5}
                    dataKey="value"
                   >
                     {statusData.map((entry, index) => (
                       <Cell key={`cell-${index}`} fill={entry.color} />
                     ))}
                   </Pie>
                   <Tooltip />
                </PieChart>
             </ResponsiveContainer>
             <div className="grid grid-cols-2 gap-y-2 gap-x-4 mt-4">
                {statusData.map(s => (
                  <div key={s.name} className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: s.color }} />
                    <span className="text-xs font-semibold text-slate-600">{s.name}</span>
                    <span className="text-xs font-bold text-slate-900 ml-auto">{s.value}</span>
                  </div>
                ))}
             </div>
          </div>
        </div>
      </div>

      {/* Progress Chart */}
      <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm h-[400px]">
         <h3 className="text-sm font-bold text-slate-900 uppercase tracking-tight mb-8">Asset Delivery Progress (%)</h3>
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
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0}/>
                  </linearGradient>
               </defs>
               <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
               <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 10, fill: '#64748b' }}
               />
               <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 10, fill: '#64748b' }}
                domain={[0, 100]}
               />
               <Tooltip />
               <Area type="monotone" dataKey="progress" stroke="#6366F1" fillOpacity={1} fill="url(#colorProgress)" strokeWidth={2} />
            </AreaChart>
         </ResponsiveContainer>
      </div>
    </div>
  );
}
