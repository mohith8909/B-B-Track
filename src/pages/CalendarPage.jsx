import { useState, useMemo, useEffect } from 'react';
import { 
  format, 
  addMonths, 
  subMonths, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  isToday,
  parseISO,
  isWithinInterval,
  isSameDay,
  addDays,
  differenceInDays,
  startOfDay,
  eachWeekOfInterval,
  getYear,
  setMonth,
  setYear
} from 'date-fns';
import { useCampaignStore } from '@/store/campaignStore';
import { useDeliverableStore } from '@/store/deliverableStore';
import { useAuthStore } from '@/store/authStore';
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Search, 
  Filter, 
  Calendar as CalendarIcon, 
  List, 
  LayoutGrid, 
  Clock, 
  Users, 
  Target,
  Rocket,
  Star,
  AlertCircle,
  Eye,
  Share2,
  GitMerge,
  Layers,
  ArrowRight,
  TrendingUp,
  Activity,
  Box,
  Map,
  History,
  CalendarDays
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Avatar, ChannelIcon } from '@/components/ui/Avatar';
import { STATUS_CONFIG, CHANNEL_CONFIG, PRIORITY_CONFIG } from '@/lib/constants';
import { safeParseDate } from '@/lib/dateUtils';

const PRIORITY_COLORS = {
  low: 'bg-slate-100 text-slate-600 border-slate-200',
  medium: 'bg-blue-50 text-blue-600 border-blue-100',
  high: 'bg-orange-50 text-orange-600 border-orange-100',
  urgent: 'bg-rose-50 text-rose-600 border-rose-100',
};

const STATUS_COLORS = {
  active: 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]',
  draft: 'bg-slate-400 shadow-[0_0_8px_rgba(148,163,184,0.4)]',
  completed: 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.4)]',
  paused: 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.4)]',
  on_hold: 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.4)]',
};

const PHASE_COLORS = {
  research: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  creative: 'bg-pink-100 text-pink-700 border-pink-200',
  production: 'bg-amber-100 text-amber-700 border-amber-200',
  execution: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  optimization: 'bg-sky-100 text-sky-700 border-sky-200',
  default: 'bg-slate-100 text-slate-700 border-slate-200'
};

const MILESTONE_ICONS = {
  launch: <Rocket size={10} className="text-rose-500" />,
  review: <Eye size={10} className="text-blue-500" />,
  deadline: <AlertCircle size={10} className="text-amber-500" />,
  milestone: <Star size={10} className="text-yellow-500" />,
  event: <CalendarIcon size={10} className="text-purple-500" />,
};

export default function CalendarPage() {
  const navigate = useNavigate();
  const { campaigns } = useCampaignStore();
  const { deliverables } = useDeliverableStore();
  const { users } = useAuthStore();
  
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState('month'); // month, timeline
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [searchQuery, setSearchQuery] = useState('');
  const [showYearPicker, setShowYearPicker] = useState(false);
  const [filterType, setFilterType] = useState('all'); // all, pending, live, completed

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const calendarDays = eachDayOfInterval({
    start: startDate,
    end: endDate,
  });

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const goToToday = () => {
    setCurrentDate(new Date());
    setSelectedDate(new Date());
  };

  const jumpToDate = (month, year) => {
    let newDate = setMonth(currentDate, month);
    newDate = setYear(newDate, year);
    setCurrentDate(newDate);
    setShowYearPicker(false);
  };

  const filteredDeliverables = useMemo(() => {
    return deliverables.filter(d => {
      if (d.deleted) return false;
      const matchesSearch = d.title.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = filterType === 'all' || d.status === filterType;
      return matchesSearch && matchesStatus;
    });
  }, [deliverables, searchQuery, filterType]);

  const itemsByDay = useMemo(() => {
    const map = {};
    filteredDeliverables.forEach(item => {
      // Use startDate if available, otherwise just dueDate
      const start = startOfDay(safeParseDate(item.startDate || item.dueDate));
      const end = startOfDay(safeParseDate(item.dueDate || item.startDate));
      
      if (!start || !end) return;

      // For the visible calendar range
      calendarDays.forEach(day => {
        const dayStart = startOfDay(day);
        const dateStr = format(dayStart, 'yyyy-MM-dd');

        // Check if day is within deliverable timeline
        const isWithinTimeline = isWithinInterval(dayStart, { start, end });
        
        if (isWithinTimeline) {
          if (!map[dateStr]) map[dateStr] = [];
          if (!map[dateStr].find(i => i.id === item.id)) {
            map[dateStr].push(item);
          }
        }
      });
    });
    return map;
  }, [filteredDeliverables, calendarDays]);

  const selectedDayItems = useMemo(() => {
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    return (itemsByDay[dateStr] || []).sort((a, b) => {
      const pMap = { urgent: 0, high: 1, medium: 2, low: 3 };
      return pMap[a.priority] - pMap[b.priority];
    });
  }, [selectedDate, itemsByDay]);

  const timelineWeeks = useMemo(() => {
    const weeks = eachWeekOfInterval({
      start: monthStart,
      end: monthEnd
    });
    return weeks.map(week => ({
      start: week,
      days: eachDayOfInterval({
        start: week,
        end: addDays(week, 6)
      })
    }));
  }, [monthStart, monthEnd]);

  return (
    <div className="font-sans pb-12">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-4 mb-6 px-6 max-w-[1600px] mx-auto border-b border-slate-200/60">
        <motion.div 
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-1"
        >
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-slate-900 tracking-tighter italic font-display uppercase">Schedule</h1>
            <div className="px-2 py-0.5 bg-indigo-50 text-indigo-600 text-[8px] font-black uppercase tracking-widest rounded leading-none">Global Sync</div>
          </div>
          <p className="text-slate-400 text-[11px] font-medium tracking-tight">Managing <span className="text-slate-900 font-bold">{deliverables.filter(d => !d.deleted).length}</span> upcoming execution nodes.</p>
        </motion.div>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-50 rounded-xl border border-slate-200 shadow-sm">
            {[
              { id: 'month', label: 'Month', icon: LayoutGrid },
              { id: 'timeline', label: 'Timeline', icon: List }
            ].map((mode) => (
              <button 
                key={mode.id}
                onClick={() => setViewMode(mode.id)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all",
                  viewMode === mode.id ? "bg-white text-slate-900 shadow-md border border-slate-100" : "text-slate-400 hover:text-slate-900"
                )}
              >
                <mode.icon size={12} strokeWidth={3} />
                {mode.label}
              </button>
            ))}
          </div>
          <button 
            onClick={() => navigate('/campaigns/new')}
            className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-black transition-all shadow-xl shadow-slate-900/10 active:scale-95"
          >
            <Plus size={16} strokeWidth={3} />
            New Op
          </button>
        </div>
      </header>

      <section className="bg-[#f5f5f4]/80 backdrop-blur-xl border-y border-slate-200/60 mb-8 sticky top-0 z-40">
        <div className="max-w-[1600px] mx-auto py-4 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3 relative">
              <button 
                onClick={() => setShowYearPicker(!showYearPicker)}
                className="flex items-center gap-3 px-3 py-2 hover:bg-slate-50 rounded-xl transition-all border border-transparent hover:border-slate-200"
              >
                <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-white">
                  <CalendarDays size={20} />
                </div>
                <h2 className="text-xl font-bold tracking-tight">
                  {format(currentDate, 'MMMM')} <span className="text-slate-400 font-medium">{format(currentDate, 'yyyy')}</span>
                </h2>
              </button>

              <div className="flex items-center gap-1 p-1 bg-white rounded-xl border border-slate-200">
                <button onClick={prevMonth} className="p-2 hover:bg-slate-50 rounded-lg text-slate-500 transition-all"><ChevronLeft size={18} /></button>
                <button onClick={goToToday} className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest hover:text-slate-900 transition-colors">Today</button>
                <button onClick={nextMonth} className="p-2 hover:bg-slate-50 rounded-lg text-slate-500 transition-all"><ChevronRight size={18} /></button>
              </div>

              {/* Year/Month Picker Dropdown */}
              <AnimatePresence>
                {showYearPicker && (
                  <motion.div 
                    initial={{ opacity: 0, y: 5, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 5, scale: 0.98 }}
                    className="absolute top-full left-0 mt-2 bg-white border border-slate-200 rounded-2xl shadow-xl p-6 z-50 w-[320px]"
                  >
                    <div className="space-y-6">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 block">Select Month</span>
                        <div className="grid grid-cols-3 gap-2">
                          {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m, idx) => (
                            <button
                              key={m}
                              onClick={() => jumpToDate(idx, getYear(currentDate))}
                              className={cn(
                                "py-2.5 rounded-lg text-[10px] font-bold uppercase transition-all",
                                currentDate.getMonth() === idx ? "bg-slate-900 text-white" : "hover:bg-slate-50 text-slate-500"
                              )}
                            >
                              {m}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 block">Select Year</span>
                        <div className="flex flex-wrap gap-2">
                          {[2024, 2025, 2026, 2027].map(year => (
                            <button
                              key={year}
                              onClick={() => jumpToDate(currentDate.getMonth(), year)}
                              className={cn(
                                "flex-1 py-2.5 rounded-lg text-[10px] font-bold uppercase transition-all",
                                getYear(currentDate) === year ? "bg-slate-900 text-white" : "hover:bg-slate-50 text-slate-500"
                              )}
                            >
                              {year}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="flex items-center gap-4 flex-1 max-w-4xl">
            <div className="flex items-center gap-1 p-1 bg-slate-50 rounded-xl border border-slate-200">
              {['all', 'pending', 'live', 'completed'].map(t => (
                <button
                  key={t}
                  onClick={() => setFilterType(t)}
                  className={cn(
                    "px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all",
                    filterType === t ? "bg-white text-slate-900 shadow-sm border border-slate-200" : "text-slate-500 hover:text-slate-800"
                  )}
                >
                  {t.replace('_', ' ')}
                </button>
              ))}
            </div>

            <div className="relative group flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
              <input 
                type="text" 
                placeholder="Search schedule..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-slate-100 focus:border-slate-300 transition-all placeholder:text-slate-400"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Primary Layout Grid */}
      <section className="max-w-[1600px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Main View Area */}
          <div className="lg:col-span-8 xl:col-span-9 bg-white rounded-3xl border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden min-h-[700px]">
            <div className="p-0">
              <AnimatePresence mode="wait">
                {viewMode === 'month' ? (
                  <motion.div 
                    key="month"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="grid grid-cols-7"
                  >
                    {/* Day Headers */}
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                      <div key={day} className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center border-b border-slate-100 bg-slate-50/50">
                        {day}
                      </div>
                    ))}

                    {/* Calendar Days */}
                    {calendarDays.map((day, idx) => {
                      const isSelected = isSameDay(day, selectedDate);
                      const dayItems = (itemsByDay[format(day, 'yyyy-MM-dd')] || []).sort((a, b) => {
                        const pMap = { urgent: 0, high: 1, medium: 2, low: 3 };
                        return pMap[a.priority] - pMap[b.priority];
                      });
                      const isCurrentMonth = isSameMonth(day, monthStart);

                      return (
                        <div 
                          key={idx}
                          onClick={() => setSelectedDate(day)}
                          className={cn(
                            "min-h-[140px] p-2 border-r border-b border-slate-100 transition-all flex flex-col cursor-pointer group/day",
                            !isCurrentMonth && "bg-slate-50/20 grayscale-[0.3]",
                            isSelected ? "bg-indigo-50/30" : "hover:bg-slate-50/40",
                            idx % 7 === 6 && "border-r-0"
                          )}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className={cn(
                              "w-7 h-7 flex items-center justify-center text-xs font-semibold rounded-lg transition-all",
                              isToday(day) ? "bg-indigo-600 text-white shadow-sm" : 
                              isSelected ? "bg-slate-900 text-white" : "text-slate-500 group-hover/day:text-slate-900"
                            )}>
                              {format(day, 'd')}
                            </span>
                            {dayItems.length > 0 && !isSelected && !isToday(day) && (
                                <div className="w-1.5 h-1.5 rounded-full bg-indigo-400/50" />
                            )}
                          </div>

                          <div className="flex-1 space-y-1 overflow-hidden">
                            {dayItems.slice(0, 3).map((item) => (
                                <div 
                                  key={item.id}
                                  className={cn(
                                    "px-2 py-1 rounded-md flex items-center gap-1.5 text-[9px] font-semibold truncate hover:ring-1 hover:ring-slate-300 transition-all",
                                    PRIORITY_CONFIG[item.priority]?.bgColor || 'bg-slate-100',
                                    PRIORITY_CONFIG[item.priority]?.color || 'text-slate-700',
                                  )}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    navigate(item.campaignId ? `/campaigns/${item.campaignId}` : '/deliverables');
                                  }}
                                >
                                  <ChannelIcon channel={item.channel} size={10} />
                                  <span className="truncate">{item.title}</span>
                                </div>
                            ))}
                            {dayItems.length > 3 && (
                              <div className="text-[8px] font-bold text-slate-400 text-center uppercase tracking-tight py-0.5">
                                +{dayItems.length - 3} more
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </motion.div>
                ) : (
                  <motion.div 
                    key="timeline"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="p-8 space-y-12"
                  >
                    {timelineWeeks.map((week, wIdx) => (
                      <div key={wIdx} className="space-y-6">
                        <div className="flex items-center gap-4">
                           <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest whitespace-nowrap">
                             Week of {format(week.start, 'MMMM d')}
                           </h3>
                           <div className="flex-1 h-px bg-slate-100" />
                        </div>
                        
                        <div className="space-y-4">
                          {week.days.map(day => {
                            const dayItems = itemsByDay[format(day, 'yyyy-MM-dd')] || [];
                            if (dayItems.length === 0) return null;

                            return (
                              <div key={day.toString()} className="flex gap-8 relative">
                                <div className="w-16 shrink-0 pt-2">
                                  <div className={cn(
                                    "w-16 h-16 rounded-2xl flex flex-col items-center justify-center border transition-all",
                                    isToday(day) 
                                      ? "bg-slate-900 text-white border-slate-900" 
                                      : "bg-white text-slate-900 border-slate-200"
                                  )}>
                                    <div className="text-xl font-bold tracking-tight leading-none mb-1">
                                      {format(day, 'dd')}
                                    </div>
                                    <div className={cn(
                                      "text-[9px] font-bold uppercase tracking-wider",
                                      isToday(day) ? "text-slate-400" : "text-slate-400"
                                    )}>
                                      {format(day, 'EEE')}
                                    </div>
                                  </div>
                                </div>

                                <div className="flex-1 space-y-3">
                                  {dayItems.map(item => {
                                    const campaign = campaigns.find(c => c.id === item.campaignId);
                                    
                                    return (
                                      <motion.div 
                                        key={item.id}
                                        onClick={() => navigate(item.campaignId ? `/campaigns/${item.campaignId}` : '/deliverables')}
                                        className="bg-white border border-slate-200 rounded-2xl p-6 hover:border-indigo-200 hover:shadow-md transition-all cursor-pointer group/card"
                                      >
                                        <div className="flex items-center justify-between gap-4">
                                           <div className="space-y-4 min-w-0">
                                              <div className="flex flex-wrap items-center gap-3">
                                                <div className="flex items-center gap-2 px-2.5 py-1 bg-slate-50 border border-slate-100 rounded-lg">
                                                   <ChannelIcon channel={item.channel} size={12} />
                                                   <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">{CHANNEL_CONFIG[item.channel]?.label}</span>
                                                </div>
                                                <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest truncate">
                                                   {campaign?.name}
                                                </span>
                                              </div>

                                              <h4 className="text-xl font-bold tracking-tight text-slate-900 truncate group-hover/card:text-indigo-600 transition-colors">
                                                 {item.title}
                                              </h4>

                                              <div className="flex items-center gap-4 text-slate-400 font-medium text-[10px] uppercase tracking-widest">
                                                 <div className="flex items-center gap-1.5">
                                                    <Clock size={12} />
                                                    <span>{format(safeParseDate(item.dueDate), 'MMM d, yyyy')}</span>
                                                 </div>
                                                 <div className="flex items-center gap-1.5">
                                                    <Target size={12} />
                                                    <span>{item.status.replace('_', ' ')}</span>
                                                 </div>
                                              </div>
                                           </div>

                                           <div className={cn(
                                              "px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest border shrink-0",
                                              PRIORITY_CONFIG[item.priority]?.bgColor,
                                              PRIORITY_CONFIG[item.priority]?.color,
                                              "border-transparent"
                                           )}>
                                              {item.priority}
                                           </div>
                                        </div>
                                      </motion.div>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Side Panel: Daily Detail */}
          <div className="lg:col-span-4 xl:col-span-3 flex flex-col gap-8">
            <div className="bg-[#0a0a0a] rounded-3xl p-8 text-white relative overflow-hidden shadow-[0_20px_40px_rgb(0,0,0,0.12)] border border-[#1a1a1a]">
              <div className="relative z-10">
                <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-3 block">Selection</span>
                <h3 className="text-3xl font-bold tracking-tight">
                  {format(selectedDate, 'EEEE')}
                </h3>
                <p className="text-lg font-medium text-slate-400">{format(selectedDate, 'MMMM d')}</p>
                
                <div className="mt-8 pt-8 border-t border-white/5 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Items</p>
                    <p className="text-2xl font-bold">{selectedDayItems.length}</p>
                  </div>
                  <button 
                    onClick={() => navigate('/deliverables')}
                    className="w-10 h-10 rounded-xl bg-white text-slate-900 flex items-center justify-center hover:bg-indigo-500 hover:text-white transition-all shadow-sm"
                  >
                    <Plus size={20} />
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex-1 flex flex-col overflow-hidden">
               <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                  <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Detail Registry</h4>
               </div>

               <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 scrollbar-hide no-scrollbar">
                  <AnimatePresence mode="popLayout" initial={false}>
                    {selectedDayItems.length > 0 ? (
                      selectedDayItems.map((item, cIdx) => {
                        return (
                        <motion.div 
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          transition={{ delay: cIdx * 0.03 }}
                          key={item.id}
                          onClick={() => navigate(item.campaignId ? `/campaigns/${item.campaignId}` : '/deliverables')}
                          className="group cursor-pointer p-4 rounded-xl border border-slate-100 hover:border-indigo-100 hover:bg-slate-50 transition-all flex flex-col gap-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                             <div className="min-w-0">
                                <h5 className="text-[13px] font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors truncate">
                                   {item.title}
                                </h5>
                                <div className="flex items-center gap-2 mt-1">
                                   <div className={cn("w-1.5 h-1.5 rounded-full", STATUS_CONFIG[item.status]?.iconColor || 'bg-slate-300')} />
                                   <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{item.status.replace('_', ' ')}</span>
                                </div>
                             </div>
                             <ChannelIcon channel={item.channel} size={14} className="text-slate-300 group-hover:text-indigo-400" />
                          </div>
                        </motion.div>
                      )})
                    ) : (
                      <div className="h-full flex flex-col items-center justify-center text-center py-12 px-6">
                        <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mb-6 border border-slate-100">
                           <CalendarIcon size={24} className="text-slate-200" />
                        </div>
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Quiet Period</p>
                        <p className="text-[10px] text-slate-400 mt-2 font-medium">No events scheduled.</p>
                      </div>
                    )}
                  </AnimatePresence>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dynamic Glossary Section */}
      <section className="max-w-[1600px] mx-auto mt-12 pb-12">
        <div className="p-8 bg-slate-50/50 rounded-2xl border border-slate-200/60 flex flex-wrap gap-x-12 gap-y-6">
           <div className="space-y-4">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Status Guide</span>
              <div className="flex flex-wrap gap-x-6 gap-y-2">
                 {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                   <div key={key} className="flex items-center gap-2">
                     <div className={cn("w-1.5 h-1.5 rounded-full", config.iconColor)} />
                     <span className="text-[11px] font-medium text-slate-500 capitalize">{key.replace('_', ' ')}</span>
                   </div>
                 ))}
              </div>
           </div>
        </div>
      </section>
    </div>
  );
}
