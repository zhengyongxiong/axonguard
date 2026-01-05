import React from 'react';
import clsx from 'clsx';
import type { LucideIcon } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  trendDirection?: 'up' | 'down' | 'neutral';
  status?: 'normal' | 'warning' | 'critical';
}

const KPICard: React.FC<KPICardProps> = ({ title, value, icon: Icon, trend, trendDirection, status = 'normal' }) => {
  return (
    <div className="bg-surface border border-border rounded-lg p-5 flex items-start justify-between shadow-sm hover:shadow-md transition-shadow">
      <div>
        <p className="text-sm font-medium text-text-muted mb-1">{title}</p>
        <div className="flex items-baseline gap-2">
           <h3 className="text-2xl font-bold text-white tracking-tight">{value}</h3>
           {trend && (
             <span className={clsx(
               "text-xs font-medium px-1.5 py-0.5 rounded",
               trendDirection === 'up' && "text-success bg-success/10",
               trendDirection === 'down' && "text-danger bg-danger/10",
               trendDirection === 'neutral' && "text-text-muted bg-surfaceHighlight"
             )}>
               {trend}
             </span>
           )}
        </div>
      </div>
      <div className={clsx(
        "p-2 rounded-lg",
        status === 'normal' && "bg-primary/10 text-primary",
        status === 'warning' && "bg-warning/10 text-warning",
        status === 'critical' && "bg-danger/10 text-danger"
      )}>
        <Icon size={20} />
      </div>
    </div>
  );
};

export default KPICard;
