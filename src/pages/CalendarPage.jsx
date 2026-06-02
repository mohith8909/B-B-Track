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
  subDays,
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
  CalendarDays,
  Layout,
  Columns,
  CheckCircle2,
  CircleDashed,
  MoreHorizontal
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Avatar, ChannelIcon } from '@/components/ui/Avatar';
import { STATUS_CONFIG, CHANNEL_CONFIG, PRIORITY_CONFIG } from '@/lib/constants';
import { safeParseDate } from '@/lib/dateUtils';
import { useUIStore } from '@/store/uiStore';
import { filterDeleted } from '@/lib/filterUtils';

export default function CalendarPage() {
  const navigate = useNavigate();
  const { isDarkMode } = useUIStore();
  const { campaigns } = useCampaignStore();
  const { deliverables } = useDeliverableStore();
  const { users } = useAuthStore();
  
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState('month'); // month, week, timeline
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

  const currentWeekStart = startOfWeek(selectedDate);
  const currentWeekDays = eachDayOfInterval({ start: currentWeekStart, end: addDays(currentWeekStart, 6) });


  const nextTimePeriod = () => {
     if (viewMode === 'week') setSelectedDate(addDays(selectedDate, 7));
     else {
        const nextM = addMonths(currentDate, 1);
        setCurrentDate(nextM);
        setSelectedDate(startOfMonth(nextM));
     }
  };

  const prevTimePeriod = () => {
     if (viewMode === 'week') setSelectedDate(subDays(selectedDate, 7));
     else {
        const prevM = subMonths(currentDate, 1);
        setCurrentDate(prevM);
        setSelectedDate(startOfMonth(prevM));
     }
  };

  const goToToday = () => {
    setCurrentDate(new Date());
    setSelectedDate(new Date());
  };

  const jumpToDate = (month, year) => {
    let newDate = setMonth(currentDate, month);
    newDate = setYear(newDate, year);
    setCurrentDate(newDate);
    setSelectedDate(startOfMonth(newDate));
    setShowYearPicker(false);
  };

  const filteredDeliverables = useMemo(() => {
    return filterDeleted(deliverables).filter(d => {
      const matchesSearch = d.title.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = filterType === 'all' || d.status === filterType;
      return matchesSearch && matchesStatus;
    });
  }, [deliverables, searchQuery, filterType]);

  const itemsByDay = useMemo(() => {
    const map = {};
    filteredDeliverables.forEach(item => {
      const start = startOfDay(safeParseDate(item.startDate || item.dueDate));
      const end = startOfDay(safeParseDate(item.dueDate || item.startDate));
      
      if (!start || !end) return;

      const rangeStart = viewMode === 'week' ? currentWeekStart : startDate;
      const rangeEnd = viewMode === 'week' ? addDays(currentWeekStart, 6) : endDate;
      const daysToCheck = eachDayOfInterval({ start: rangeStart, end: rangeEnd });

      daysToCheck.forEach(day => {
        const dayStart = startOfDay(day);
        const dateStr = format(dayStart, 'yyyy-MM-dd');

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
  }, [filteredDeliverables, startDate, endDate, viewMode, currentWeekStart]);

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

  const monthlyStats = useMemo(() => {
     const monthlyItems = filteredDeliverables.filter(item => {
        const dDate = safeParseDate(item.dueDate || item.startDate);
        return dDate && isSameMonth(dDate, currentDate);
     });
     const completed = monthlyItems.filter(i => i.status === 'completed' || i.status === 'approved').length;
     const total = monthlyItems.length;
     const inProgress = monthlyItems.filter(i => i.status === 'in_progress' || i.status === 'in_review').length;
     return {
        total,
        completed,
        inProgress,
        progress: total ? Math.round((completed / total) * 100) : 0
     };
  }, [filteredDeliverables, currentDate]);

  return (
    <div className={cn("font-sans pb-12 min-h-screen", isDarkMode ? "bg-[#09090b] text-slate-300" : "bg-[#fafafa]")}>
      <header className={cn("flex flex-col md:flex-row md:items-center justify-between gap-4 py-6 px-8 max-w-[1700px] mx-auto border-b", isDarkMode ? "border-white/5" : "border-slate-200/60")}>
        <motion.div 
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-1"
        >
          <div className="flex items-center gap-3">
            <h1 className={cn("text-3xl font-black text-slate-900 tracking-tighter italic font-display uppercase", isDarkMode ? "text-white" : "text-slate-900")}>Schedule</h1>
            <div className={cn("px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest rounded-lg leading-none border shadow-sm", isDarkMode ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/20" : "bg-indigo-50 text-indigo-600 border-indigo-100")}>Global Sync</div>
          </div>
          <p className={cn("text-[11px] font-medium tracking-tight", isDarkMode ? "text-slate-400" : "text-slate-500")}>
             Managing <span className={cn("font-bold", isDarkMode ? "text-white" : "text-slate-900")}>{deliverables.filter(d => !d.deleted).length}</span> active execution nodes across all channels.
          </p>
        </motion.div>
        
        <div className="flex items-center gap-3">
          <div className={cn("flex items-center gap-1 p-1 rounded-xl border shadow-sm", isDarkMode ? "bg-white/5 border-white/10" : "bg-slate-50 border-slate-200")}>
            {[
              { id: 'month', label: 'Month', icon: LayoutGrid },
              { id: 'week', label: 'Week', icon: Columns },
              { id: 'timeline', label: 'Timeline', icon: List }
            ].map((mode) => (
              <button 
                key={mode.id}
                onClick={() => setViewMode(mode.id)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all",
                  viewMode === mode.id 
                    ? (isDarkMode ? "bg-white/10 text-white shadow-md border border-white/10" : "bg-white text-slate-900 shadow-md border border-slate-100") 
                    : (isDarkMode ? "text-slate-400 hover:text-slate-200 hover:bg-white/5" : "text-slate-500 hover:text-slate-900 hover:bg-slate-100/50")
                )}
              >
                <mode.icon size={13} strokeWidth={2.5} />
                <span className="hidden sm:inline">{mode.label}</span>
              </button>
            ))}
          </div>
          <button 
            onClick={() => navigate('/deliverables/new')}
            className={cn("flex items-center gap-2 px-5 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all shadow-xl active:scale-95", isDarkMode ? "bg-white text-black hover:bg-slate-100 shadow-white/5" : "bg-slate-900 text-white hover:bg-black shadow-slate-900/10")}
          >
            <Plus size={16} strokeWidth={2.5} />
            <span className="hidden sm:inline">New Event</span>
          </button>
        </div>
      </header>

      <section className={cn("backdrop-blur-xl border-b mb-8 sticky top-0 z-40 transition-colors", isDarkMode ? "bg-[#09090b]/80 border-white/5" : "bg-[#fafafa]/80 border-slate-200/60")}>
        <div className="max-w-[1700px] mx-auto py-5 px-8 flex flex-col xl:flex-row xl:items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3 relative z-50">
              <button 
                onClick={() => setShowYearPicker(!showYearPicker)}
                className={cn("flex items-center gap-3 px-3 py-2 rounded-xl transition-all border border-transparent shadow-sm", isDarkMode ? "hover:bg-white/5 hover:border-white/10" : "bg-white hover:border-slate-200 border-slate-100 hover:shadow-md")}
              >
                <div className={cn("w-10 h-10 rounded-[10px] flex items-center justify-center shadow-inner text-white", isDarkMode ? "bg-indigo-500" : "bg-slate-900")}>
                  <CalendarDays size={20} />
                </div>
                <h2 className={cn("text-2xl font-black tracking-tight flex items-center gap-2", isDarkMode ? "text-white" : "text-slate-900")}>
                  {viewMode === 'week' ? (
                     <>Week of {format(currentWeekStart, 'MMM d')} <span className={cn("font-medium", isDarkMode ? "text-slate-500" : "text-slate-400")}>{format(currentWeekStart, 'yyyy')}</span></>
                  ) : (
                     <>{format(currentDate, 'MMMM')} <span className={cn("font-medium", isDarkMode ? "text-slate-500" : "text-slate-400")}>{format(currentDate, 'yyyy')}</span></>
                  )}
                </h2>
              </button>

              <div className={cn("flex items-center gap-1 p-1 rounded-xl border shadow-sm", isDarkMode ? "bg-black/40 border-white/10" : "bg-white border-slate-200")}>
                <button onClick={prevTimePeriod} className={cn("p-2 rounded-lg transition-all", isDarkMode ? "hover:bg-white/10 text-slate-400" : "hover:bg-slate-50 text-slate-500")}><ChevronLeft size={18} /></button>
                <button onClick={goToToday} className={cn("px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest transition-colors", isDarkMode ? "text-slate-300 hover:text-white" : "text-slate-500 hover:text-slate-900")}>Today</button>
                <button onClick={nextTimePeriod} className={cn("p-2 rounded-lg transition-all", isDarkMode ? "hover:bg-white/10 text-slate-400" : "hover:bg-slate-50 text-slate-500")}><ChevronRight size={18} /></button>
              </div>

              {/* Year/Month Picker Dropdown */}
              <AnimatePresence>
                {showYearPicker && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.98 }}
                    className={cn("absolute top-full left-0 mt-2 border rounded-2xl shadow-2xl p-6 z-50 w-[340px]", isDarkMode ? "bg-slate-900 border-white/10 shadow-black/50" : "bg-white border-slate-200 shadow-slate-200/50")}
                  >
                    <div className="space-y-6">
                      <div>
                        <div className="flex items-center gap-2 mb-3">
                           <CalendarIcon size={14} className={isDarkMode ? "text-indigo-400" : "text-indigo-600"} />
                           <span className={cn("text-[10px] font-bold uppercase tracking-widest", isDarkMode ? "text-slate-400" : "text-slate-500")}>Select Month</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m, idx) => {
                            const isCurrentM = viewMode === 'week' ? false : currentDate.getMonth() === idx;
                            return (
                            <button
                              key={m}
                              onClick={() => jumpToDate(idx, getYear(currentDate))}
                              className={cn(
                                "py-2.5 rounded-xl text-[11px] font-bold uppercase transition-all border",
                                isCurrentM 
                                  ? (isDarkMode ? "bg-indigo-500 border-indigo-400 text-white shadow-lg shadow-indigo-500/20" : "bg-slate-900 border-slate-800 text-white shadow-md") 
                                  : (isDarkMode ? "bg-white/5 border-transparent text-slate-400 hover:bg-white/10 hover:text-white" : "hover:bg-slate-50 text-slate-600 border-transparent hover:border-slate-200")
                              )}
                            >
                              {m}
                            </button>
                            )
                          })}
                        </div>
                      </div>
                      <div className={cn("pt-6 border-t", isDarkMode ? "border-white/10" : "border-slate-100")}>
                         <div className="flex items-center gap-2 mb-3">
                           <History size={14} className={isDarkMode ? "text-emerald-400" : "text-emerald-600"} />
                           <span className={cn("text-[10px] font-bold uppercase tracking-widest", isDarkMode ? "text-slate-400" : "text-slate-500")}>Select Year</span>
                         </div>
                        <div className="flex flex-wrap gap-2">
                          {[2024, 2025, 2026, 2027].map(year => {
                             const isCurrentY = getYear(currentDate) === year;
                             return (
                            <button
                              key={year}
                              onClick={() => jumpToDate(currentDate.getMonth(), year)}
                              className={cn(
                                "flex-1 py-2.5 rounded-xl text-[11px] font-bold uppercase transition-all border",
                                isCurrentY
                                  ? (isDarkMode ? "bg-indigo-500 border-indigo-400 text-white shadow-lg shadow-indigo-500/20" : "bg-slate-900 border-slate-800 text-white shadow-md") 
                                  : (isDarkMode ? "bg-white/5 border-transparent text-slate-400 hover:bg-white/10 hover:text-white" : "hover:bg-slate-50 text-slate-600 border-transparent hover:border-slate-200")
                              )}
                            >
                              {year}
                            </button>
                          )})}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4 flex-1 xl:max-w-4xl">
            <div className={cn("flex items-center gap-1 p-1 rounded-xl border shadow-sm shrink-0", isDarkMode ? "bg-black/40 border-white/10" : "bg-white border-slate-200")}>
              {['all', 'pending', 'live', 'completed'].map(t => (
                <button
                  key={t}
                  onClick={() => setFilterType(t)}
                  className={cn(
                    "px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all",
                    filterType === t 
                      ? (isDarkMode ? "bg-white/10 text-white shadow-sm border border-white/10" : "bg-slate-100 text-slate-900 shadow-sm border border-slate-200") 
                      : (isDarkMode ? "text-slate-500 hover:text-slate-300" : "text-slate-500 hover:text-slate-800")
                  )}
                >
                  {t.replace('_', ' ')}
                </button>
              ))}
            </div>

            <div className="relative group flex-1">
              <Search className={cn("absolute left-4 top-1/2 -translate-y-1/2", isDarkMode ? "text-slate-500" : "text-slate-400")} size={16} strokeWidth={2.5} />
              <input 
                type="text" 
                placeholder="Search schedule..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={cn(
                   "w-full pl-11 pr-4 py-3 border rounded-xl text-sm font-medium focus:outline-none focus:ring-2 transition-all shadow-sm",
                   isDarkMode 
                     ? "bg-white/5 border-white/10 text-white placeholder:text-slate-500 focus:border-indigo-500/50 focus:ring-indigo-500/20" 
                     : "bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-indigo-400 focus:ring-indigo-500/10"
                )}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Primary Layout Grid */}
      <section className="max-w-[1700px] mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          
          {/* Main View Area */}
          <div className={cn(
             "lg:col-span-8 xl:col-span-9 rounded-3xl border shadow-xl overflow-hidden min-h-[700px]", 
             isDarkMode ? "bg-slate-950 border-white/10 shadow-black/50" : "bg-white border-slate-200 shadow-slate-200/50"
          )}>
            <div className="p-0">
              <AnimatePresence mode="wait">
                {viewMode === 'month' && (
                  <motion.div 
                    key="month"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="grid grid-cols-7"
                  >
                    {/* Day Headers */}
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                      <div key={day} className={cn("px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-center border-b", isDarkMode ? "text-slate-400 border-white/10 bg-white/5" : "text-slate-500 border-slate-100 bg-slate-50/80")}>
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
                            "min-h-[160px] p-2.5 border-r border-b transition-all flex flex-col cursor-pointer group/day relative",
                            isDarkMode ? "border-white/5 hover:bg-white/[0.02]" : "border-slate-100 hover:bg-slate-50/50",
                            !isCurrentMonth && (isDarkMode ? "bg-black/20 opacity-50" : "bg-slate-50/50 grayscale-[0.5] opacity-60"),
                            isSelected && (isDarkMode ? "bg-indigo-500/10 ring-1 ring-inset ring-indigo-500/30" : "bg-indigo-50/40 ring-1 ring-inset ring-indigo-500/20"),
                            idx % 7 === 6 && "border-r-0"
                          )}
                        >
                          <div className="flex items-center justify-between mb-3">
                            <span className={cn(
                              "w-8 h-8 flex items-center justify-center text-[13px] font-bold rounded-full transition-all",
                              isToday(day) 
                                 ? (isDarkMode ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/30" : "bg-indigo-600 text-white shadow-md") 
                                 : isSelected 
                                    ? (isDarkMode ? "bg-white text-slate-900" : "bg-slate-900 text-white") 
                                    : (isDarkMode ? "text-slate-400 group-hover/day:text-slate-200" : "text-slate-600 group-hover/day:text-slate-900")
                            )}>
                              {format(day, 'd')}
                            </span>
                            {dayItems.length > 0 && !isSelected && !isToday(day) && (
                                <div className={cn("px-1.5 py-0.5 rounded text-[9px] font-bold", isDarkMode ? "bg-white/10 text-slate-300" : "bg-slate-100 text-slate-600")} title={`${dayItems.length} items`}>
                                   {dayItems.length}
                                </div>
                            )}
                          </div>

                          <div className="flex-1 space-y-1.5 overflow-hidden">
                            {dayItems.slice(0, 4).map((item) => {
                               const bgC = PRIORITY_CONFIG[item.priority]?.bgColor || 'bg-slate-100';
                               const txC = PRIORITY_CONFIG[item.priority]?.color || 'text-slate-700';
                               const isCompleted = item.status === 'completed' || item.status === 'approved';
                               return (
                                <motion.div 
                                  layoutId={`cdm-${item.id}`}
                                  key={item.id}
                                  className={cn(
                                    "px-2 py-1.5 rounded-[8px] flex items-center gap-2 text-[10px] font-semibold truncate hover:scale-[1.02] shadow-sm transition-all border group/item relative overflow-hidden",
                                    isDarkMode 
                                       ? isCompleted ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-white/10 text-slate-300 border-white/5 hover:border-white/20"
                                       : isCompleted ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:shadow-md"
                                  )}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    navigate(item.campaignId ? `/campaigns/${item.campaignId}` : '/deliverables');
                                  }}
                                  title={item.title}
                                >
                                  {isCompleted ? <CheckCircle2 size={12} className={isDarkMode ? "text-emerald-400" : "text-emerald-500"} /> : <CircleDashed size={12} className={isDarkMode ? "text-slate-400" : "text-slate-400"} />}
                                  <span className="truncate">{item.title}</span>
                                </motion.div>
                               )
                            })}
                            {dayItems.length > 4 && (
                              <div className={cn("text-[9px] font-bold text-center uppercase tracking-widest py-1 rounded-md", isDarkMode ? "text-slate-500 bg-white/5" : "text-slate-400 bg-slate-50")}>
                                +{dayItems.length - 4} more nodes
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </motion.div>
                )}

                {viewMode === 'week' && (
                  <motion.div 
                    key="week"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col h-full"
                  >
                     <div className={cn("grid grid-cols-7 border-b", isDarkMode ? "border-white/10" : "border-slate-100")}>
                        {currentWeekDays.map((day, idx) => (
                           <div key={idx} onClick={() => setSelectedDate(day)} className={cn(
                              "px-3 py-4 text-center cursor-pointer transition-colors flex flex-col gap-1 items-center border-r last:border-r-0",
                              isDarkMode ? "border-white/5 hover:bg-white/[0.02]" : "border-slate-100 hover:bg-slate-50",
                              isSameDay(day, selectedDate) && (isDarkMode ? "bg-white/5" : "bg-slate-50")
                           )}>
                              <span className={cn("text-[10px] font-bold uppercase tracking-widest", isDarkMode ? "text-slate-400" : "text-slate-500")}>{format(day, 'EEE')}</span>
                              <span className={cn("w-8 h-8 flex items-center justify-center text-lg font-black rounded-full mt-1", isToday(day) ? "bg-indigo-500 text-white" : (isSameDay(day,selectedDate) ? (isDarkMode ? "bg-white text-slate-900": "bg-slate-900 text-white") : (isDarkMode ? "text-slate-300" : "text-slate-900")))}>{format(day, 'dd')}</span>
                           </div>
                        ))}
                     </div>
                     <div className="grid grid-cols-7 flex-1 min-h-[600px] overflow-hidden">
                        {currentWeekDays.map((day, idx) => {
                           const dayItems = (itemsByDay[format(day, 'yyyy-MM-dd')] || []).sort();
                           return (
                              <div key={idx} className={cn("p-2 sm:p-4 border-r last:border-r-0 h-full overflow-y-auto space-y-3 scrollbar-hide", isDarkMode ? "border-white/5" : "border-slate-100", isSameDay(day, selectedDate) && (isDarkMode ? "bg-white/[0.02]" : "bg-slate-50/50"))}>
                                 {dayItems.map(item => {
                                    const camp = campaigns.find(c => c.id === item.campaignId);
                                    const isDone = item.status === 'completed' || item.status === 'approved';
                                    return (
                                       <div
                                          onClick={() => navigate(item.campaignId ? `/campaigns/${item.campaignId}` : '/deliverables')}
                                          key={item.id}
                                          className={cn("p-3 rounded-2xl border shadow-sm cursor-pointer hover:-translate-y-0.5 transition-all", isDarkMode ? "bg-white/5 border-white/10 hover:border-indigo-500/50" : "bg-white border-slate-200 hover:border-indigo-300 hover:shadow-md")}
                                       >
                                          <div className="flex items-center gap-2 mb-2">
                                             <ChannelIcon channel={item.channel} size={14} className={isDarkMode ? "text-slate-400" : "text-slate-500"} />
                                             <span className={cn("text-[9px] font-bold uppercase tracking-widest truncate", isDarkMode ? "text-indigo-400" : "text-indigo-600")}>{camp?.name || 'Isolated'}</span>
                                          </div>
                                          <p className={cn("text-xs font-bold leading-tight mb-3", isDarkMode ? "text-white" : "text-slate-900", isDone && "line-through opacity-50")}>{item.title}</p>
                                          <div className="flex items-center justify-between mt-auto">
                                             <span className={cn("text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-md", isDarkMode ? "bg-black/50 text-slate-400" : "bg-slate-100 text-slate-600")}>{item.priority.charAt(0)}</span>
                                          </div>
                                       </div>
                                    )
                                 })}
                              </div>
                           )
                        })}
                     </div>
                  </motion.div>
                )}

                {viewMode === 'timeline' && (
                  <motion.div 
                    key="timeline"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="p-8 space-y-12 max-h-[800px] overflow-y-auto w-full no-scrollbar"
                  >
                    {timelineWeeks.map((week, wIdx) => {
                       const weekHasItems = week.days.some(d => (itemsByDay[format(d, 'yyyy-MM-dd')] || []).length > 0);
                       if (!weekHasItems && filterType !== 'all') return null; // hide empty weeks if filtering

                       return (
                      <div key={wIdx} className="space-y-8">
                        <div className="flex items-center gap-4">
                           <h3 className={cn("text-[11px] font-black uppercase tracking-[0.2em] whitespace-nowrap", isDarkMode ? "text-slate-400" : "text-slate-500")}>
                              Week of {format(week.start, 'MMMM d')}
                           </h3>
                           <div className={cn("flex-1 h-px", isDarkMode ? "bg-white/10" : "bg-slate-200")} />
                        </div>
                        
                        <div className="space-y-6">
                          {week.days.map(day => {
                            const dayItems = itemsByDay[format(day, 'yyyy-MM-dd')] || [];
                            if (dayItems.length === 0) return null;

                            return (
                              <div key={day.toString()} className="flex gap-6 lg:gap-8 relative">
                                <div className="w-16 lg:w-24 shrink-0 pt-1">
                                  <div className={cn(
                                    "w-16 lg:w-full h-16 lg:h-20 rounded-2xl flex flex-col items-center justify-center transition-all bg-transparent",
                                    isToday(day) 
                                      ? (isDarkMode ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/20" : "bg-slate-900 text-white shadow-xl shadow-slate-900/10") 
                                      : (isDarkMode ? "text-slate-400 border border-white/10 bg-white/[0.02]" : "text-slate-900 border border-slate-200 bg-white")
                                  )}>
                                    <div className="text-2xl lg:text-3xl font-black tracking-tighter leading-none mb-1">
                                      {format(day, 'dd')}
                                    </div>
                                    <div className={cn(
                                      "text-[9px] lg:text-[10px] font-bold uppercase tracking-[0.2em]",
                                      isToday(day) ? "opacity-80" : (isDarkMode ? "text-slate-500" : "text-slate-400")
                                    )}>
                                      {format(day, 'EEE')}
                                    </div>
                                  </div>
                                </div>

                                <div className="flex-1 space-y-4">
                                  {dayItems.map(item => {
                                    const campaign = campaigns.find(c => c.id === item.campaignId);
                                    
                                    return (
                                      <motion.div 
                                        key={item.id}
                                        onClick={() => navigate(item.campaignId ? `/campaigns/${item.campaignId}` : '/deliverables')}
                                        className={cn("border rounded-3xl p-6 lg:p-8 hover:-translate-y-1 transition-all cursor-pointer group/card shadow-sm hover:shadow-xl", 
                                           isDarkMode ? "bg-white/5 border-white/10 hover:border-indigo-500/50 hover:bg-white/10" : "bg-white border-slate-200 hover:border-indigo-300")}
                                      >
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                                           <div className="space-y-4 min-w-0 flex-1">
                                              <div className="flex flex-wrap items-center gap-3">
                                                <div className={cn("flex items-center gap-2 px-3 py-1.5 border rounded-xl shadow-sm", isDarkMode ? "bg-black/40 border-white/10" : "bg-slate-50 border-slate-200")}>
                                                   <ChannelIcon channel={item.channel} size={14} className={isDarkMode ? "text-slate-300" : "text-slate-600"} />
                                                   <span className={cn("text-[10px] font-bold uppercase tracking-widest", isDarkMode ? "text-slate-300" : "text-slate-600")}>{CHANNEL_CONFIG[item.channel]?.label}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                   <Layers size={14} className={isDarkMode ? "text-indigo-400" : "text-indigo-500"} />
                                                   <span className={cn("text-[10px] font-bold uppercase tracking-widest truncate", isDarkMode ? "text-indigo-400" : "text-indigo-600")}>
                                                      {campaign?.name || 'Independent Item'}
                                                   </span>
                                                </div>
                                              </div>

                                              <h4 className={cn("text-2xl font-black tracking-tight truncate group-hover/card:text-indigo-500 transition-colors", isDarkMode ? "text-white group-hover/card:text-indigo-400" : "text-slate-900")}>
                                                 {item.title}
                                              </h4>

                                              <div className="flex flex-wrap items-center gap-5 text-[11px] font-bold uppercase tracking-widest text-slate-500">
                                                 <div className="flex items-center gap-2">
                                                    <Clock size={14} className={isDarkMode? "text-slate-400" : "text-slate-400"} />
                                                    <span className={isDarkMode ? "text-slate-300" : "text-slate-700"}>{format(safeParseDate(item.dueDate), 'MMM d, yyyy')}</span>
                                                 </div>
                                                 <div className="flex items-center gap-2">
                                                    <Target size={14} className={isDarkMode? "text-slate-400" : "text-slate-400"} />
                                                    <span className={isDarkMode ? "text-slate-300" : "text-slate-700"}>{item.status.replace('_', ' ')}</span>
                                                 </div>
                                              </div>
                                           </div>

                                           <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 sm:gap-6 shrink-0 border-t sm:border-t-0 sm:border-l pt-4 sm:pt-0 sm:pl-8 border-slate-100 dark:border-white/10">
                                              <div className={cn(
                                                 "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] border shadow-sm",
                                                 PRIORITY_CONFIG[item.priority]?.bgColor,
                                                 PRIORITY_CONFIG[item.priority]?.color,
                                                 "border-transparent"
                                              )}>
                                                 {item.priority} priority
                                              </div>
                                              
                                              <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-white/10 flex items-center justify-center text-slate-400 group-hover/card:bg-indigo-500 group-hover/card:text-white transition-all shadow-sm">
                                                 <ArrowRight size={18} strokeWidth={2.5} />
                                              </div>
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
                    )})}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Side Panel: Daily Detail & Monthly Overview */}
          <div className="lg:col-span-4 xl:col-span-3 flex flex-col gap-6 lg:gap-8">
            <div className={cn("rounded-[2.5rem] p-8 relative overflow-hidden shadow-2xl border", isDarkMode ? "bg-slate-900 border-white/10 text-white" : "bg-black border-slate-800 text-white")}>
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl -mr-32 -mt-32" />
              <div className="relative z-10">
                <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em] mb-4 block">Active Focus</span>
                <h3 className="text-4xl font-black tracking-tight mb-2">
                  {format(selectedDate, 'EEEE')}
                </h3>
                <p className="text-xl font-medium text-slate-400 font-display italic">{format(selectedDate, 'MMMM d, yyyy')}</p>
                
                <div className="mt-10 pt-8 border-t border-white/10 flex items-center justify-between gap-6">
                  <div>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">Events Today</p>
                    <p className="text-4xl font-black tracking-tighter tabular-nums">{selectedDayItems.length}</p>
                  </div>
                  <button 
                    onClick={() => navigate('/deliverables/new')}
                    className="w-14 h-14 rounded-2xl bg-white text-black flex items-center justify-center hover:bg-indigo-500 hover:text-white hover:scale-105 active:scale-95 transition-all shadow-xl"
                  >
                    <Plus size={24} strokeWidth={3} />
                  </button>
                </div>
              </div>
            </div>

            <div className={cn("rounded-[2rem] border shadow-xl flex-1 flex flex-col overflow-hidden", isDarkMode ? "bg-slate-950 border-white/10 shadow-black/50" : "bg-white border-slate-200 shadow-slate-200/50")}>
               <div className={cn("px-6 py-5 border-b flex items-center justify-between", isDarkMode ? "bg-white/5 border-white/10" : "bg-slate-50 border-slate-100")}>
                  <h4 className={cn("text-[11px] font-black uppercase tracking-[0.2em]", isDarkMode ? "text-slate-300" : "text-slate-600")}>Grid Ledger</h4>
                  <span className={cn("px-2 py-1 rounded-md text-[9px] font-bold uppercase tracking-widest", isDarkMode ? "bg-white/10 text-slate-400" : "bg-slate-200 text-slate-600")}>{selectedDayItems.length} Nodes</span>
               </div>

               <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4 scrollbar-hide">
                  <AnimatePresence mode="popLayout" initial={false}>
                    {selectedDayItems.length > 0 ? (
                      selectedDayItems.map((item, cIdx) => {
                        const isDone = item.status === 'completed' || item.status === 'approved';
                        return (
                        <motion.div 
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          transition={{ delay: cIdx * 0.05 }}
                          key={item.id}
                          onClick={() => navigate(item.campaignId ? `/campaigns/${item.campaignId}` : '/deliverables')}
                          className={cn(
                             "group cursor-pointer p-5 rounded-2xl border transition-all flex flex-col gap-4 shadow-sm hover:shadow-md hover:-translate-y-1 relative overflow-hidden",
                             isDarkMode ? "bg-white/5 border-white/10 hover:border-indigo-500/50 hover:bg-white/10" : "bg-white border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/10",
                             isDone && "opacity-60 grayscale hover:grayscale-0"
                          )}
                        >
                          <div className="flex items-start justify-between gap-3">
                             <div className="min-w-0 flex-1">
                                <h5 className={cn("text-[14px] font-bold tracking-tight leading-tight group-hover:text-indigo-600 transition-colors uppercase font-display italic", isDarkMode ? "text-slate-200 group-hover:text-indigo-400" : "text-slate-900", isDone && "line-through")}>
                                   {item.title}
                                </h5>
                                <div className="flex items-center gap-2 mt-2">
                                   <div className={cn("w-1.5 h-1.5 rounded-full object-cover shadow-sm", STATUS_CONFIG[item.status]?.iconColor || 'bg-slate-300', isDone && "bg-emerald-500")} />
                                   <span className={cn("text-[10px] font-bold uppercase tracking-widest", isDarkMode ? "text-slate-400" : "text-slate-500", isDone && "text-emerald-500")}>
                                      {isDone ? 'Completed' : item.status.replace('_', ' ')}
                                   </span>
                                </div>
                             </div>
                             <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 transition-all", isDarkMode ? "bg-black/40 border-white/10 group-hover:bg-indigo-500 group-hover:border-indigo-400" : "bg-slate-50 border-slate-200 group-hover:bg-indigo-50 group-hover:border-indigo-200")}>
                                <ChannelIcon channel={item.channel} size={16} className={cn("transition-colors", isDarkMode ? "text-slate-400 group-hover:text-white" : "text-slate-500 group-hover:text-indigo-600")} />
                             </div>
                          </div>
                        </motion.div>
                      )})
                    ) : (
                      <motion.div initial={{opacity:0}} animate={{opacity:1}} className="h-full flex flex-col items-center justify-center text-center py-16 px-6">
                        <div className={cn("w-20 h-20 rounded-[2rem] flex items-center justify-center mb-8 border shadow-inner", isDarkMode ? "bg-white/5 border-white/10" : "bg-slate-50 border-slate-100")}>
                           <CircleDashed size={32} className={isDarkMode ? "text-slate-600" : "text-slate-300"} />
                        </div>
                        <p className={cn("text-[11px] font-black uppercase tracking-[0.3em] mb-2", isDarkMode ? "text-slate-400" : "text-slate-400")}>Quiet Sector</p>
                        <p className={cn("text-[11px] font-medium leading-relaxed max-w-[200px]", isDarkMode ? "text-slate-500" : "text-slate-500")}>No operational nodes scheduled for this sector.</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
               </div>
            </div>

            {/* Monthly Progress Matrix */}
            <div className={cn("rounded-[2rem] border shadow-xl p-8 relative overflow-hidden", isDarkMode ? "bg-white/5 border-white/10" : "bg-white border-slate-200")}>
               <div className="flex items-center justify-between mb-8">
                  <h3 className={cn("text-[11px] font-black uppercase tracking-[0.2em]", isDarkMode ? "text-slate-300" : "text-slate-600")}>Month Overview</h3>
                  <TrendingUp size={16} className={isDarkMode ? "text-slate-500" : "text-slate-400"} />
               </div>
               
               <div className="space-y-6">
                  <div>
                     <div className="flex items-end justify-between mb-3">
                        <p className={cn("text-5xl font-black italic tracking-tighter font-display tabular-nums leading-none", isDarkMode ? "text-white" : "text-slate-900")}>{monthlyStats.progress}<span className="text-2xl text-slate-400">%</span></p>
                        <span className={cn("text-[9px] font-bold uppercase tracking-widest text-emerald-500 mb-1")}>Secured</span>
                     </div>
                     <div className={cn("h-3 w-full rounded-full overflow-hidden flex", isDarkMode ? "bg-black/50" : "bg-slate-100")}>
                        <motion.div 
                           initial={{ width: 0 }}
                           animate={{ width: `${monthlyStats.progress}%` }}
                           transition={{ duration: 1, ease: 'easeOut' }}
                           className="bg-emerald-500 h-full rounded-r-full shadow-[0_0_10px_rgba(16,185,129,0.5)]" 
                        />
                     </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-6 mt-6 border-t border-slate-200 dark:border-white/10">
                     <div>
                        <p className={cn("text-[9px] font-bold uppercase tracking-widest mb-1", isDarkMode ? "text-slate-500" : "text-slate-400")}>Nodes Live</p>
                        <p className={cn("text-2xl font-black tabular-nums tracking-tight", isDarkMode ? "text-indigo-400" : "text-indigo-600")}>{monthlyStats.total}</p>
                     </div>
                     <div>
                        <p className={cn("text-[9px] font-bold uppercase tracking-widest mb-1", isDarkMode ? "text-slate-500" : "text-slate-400")}>In Motion</p>
                        <p className={cn("text-2xl font-black tabular-nums tracking-tight", isDarkMode ? "text-amber-400" : "text-amber-500")}>{monthlyStats.inProgress}</p>
                     </div>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
