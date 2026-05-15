import { motion } from 'motion/react';
import * as Icons from 'lucide-react';
import { CHANNEL_CONFIG } from '@/lib/constants';
import { cn } from '@/lib/utils';

export function ChannelIcon({ channel, size = 16, className, variant = 'ghost' }) {
  const config = CHANNEL_CONFIG[channel] || { 
    icon: 'Layers', 
    color: '#64748b',
    bgColor: 'bg-slate-50'
  };
  
  const Icon = Icons[config.icon] || Icons.Layers;
  
  if (variant === 'solid') {
    return (
      <div className={cn(
        "flex items-center justify-center rounded-lg shadow-sm border border-black/5 transition-all",
        config.bgColor,
        className
      )} style={{ width: size * 2, height: size * 2 }}>
        <Icon 
          size={size} 
          style={{ color: config.color }} 
        />
      </div>
    );
  }

  return (
    <Icon 
      size={size} 
      style={{ color: config.color }} 
      className={className} 
    />
  );
}

export function Avatar({ fullName, initials, size = 32, className }) {
  return (
    <div 
      className={`flex items-center justify-center rounded-full bg-accent text-white font-bold shrink-0 ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.4 }}
      title={fullName}
    >
      {initials || '??'}
    </div>
  );
}

export function ProgressBar({ value, total, className }) {
  const percentage = Math.min(100, Math.max(0, (value / total) * 100));
  return (
    <div className={`w-full bg-slate-100 rounded-full h-2 overflow-hidden ${className}`}>
      <motion.div 
        initial={{ width: 0 }}
        animate={{ width: `${percentage}%` }}
        transition={{ duration: 1, ease: "easeOut" }}
        className="bg-accent h-full" 
      />
    </div>
  );
}
