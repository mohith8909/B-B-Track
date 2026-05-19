import { cn } from '@/lib/utils';
import { STATUS_CONFIG } from '@/lib/constants';

export function Badge({ children, className, variant = 'slate' }) {
  const variants = {
    slate: 'bg-slate-100 text-slate-600 border-slate-200',
    accent: 'bg-accent/10 text-accent border-accent/20',
    success: 'bg-success/10 text-success border-success/20',
    warning: 'bg-warning/10 text-warning border-warning/20',
    danger: 'bg-danger/10 text-danger border-danger/20',
  };

  return (
    <span className={cn(
      "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border",
      variants[variant],
      className
    )}>
      {children}
    </span>
  );
}

export function StatusPill({ status, className, variant = 'default' }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.not_started;
  
  if (variant === 'minimal') {
    return (
      <span className={cn(
        "inline-flex items-center gap-1.5 text-[9px] font-medium uppercase tracking-[0.2em] transition-all",
        className
      )}>
        <span className={cn(
          "w-1 h-1 rounded-full",
          config.dotColor || "bg-current"
        )} />
        <span className={cn(config.classes.split(' ')[1])}>{config.label}</span>
      </span>
    );
  }

  return (
    <span className={cn(
      "inline-flex items-center px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-[0.15em] border transition-all shadow-sm",
      config.classes,
      className
    )}>
      <span className="flex items-center gap-1.5">
        {config.hasDot ? (
          <span className="relative flex h-1.5 w-1.5 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-current opacity-40"></span>
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-current shadow-[0_0_8px_rgba(var(--color-current),0.5)]"></span>
          </span>
        ) : (
          <div className={cn("w-1 h-1 rounded-full shrink-0", config.dotColor || "bg-current")} />
        )}
        {config.label}
      </span>
    </span>
  );
}
