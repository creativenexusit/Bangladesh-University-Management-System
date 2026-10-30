import React from 'react';

interface StatMetricCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon?: React.ReactNode;
  variant?: 'blue' | 'emerald' | 'amber' | 'purple' | 'rose' | 'red';
  trend?: {
    value: string;
    isPositive: boolean;
  };
  onClick?: () => void;
}

const variantStyles = {
  red: {
    border: 'border-slate-200 hover:border-[#990000]',
    iconBg: 'bg-red-50 text-[#990000] border border-red-200',
    badgeText: 'text-[#990000]',
  },
  rose: {
    border: 'border-slate-200 hover:border-[#990000]',
    iconBg: 'bg-red-50 text-[#990000] border border-red-200',
    badgeText: 'text-[#990000]',
  },
  blue: {
    border: 'border-slate-200 hover:border-slate-400',
    iconBg: 'bg-slate-100 text-slate-700 border border-slate-200',
    badgeText: 'text-slate-700',
  },
  emerald: {
    border: 'border-slate-200 hover:border-emerald-500',
    iconBg: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    badgeText: 'text-emerald-700',
  },
  amber: {
    border: 'border-slate-200 hover:border-amber-500',
    iconBg: 'bg-amber-50 text-amber-700 border border-amber-200',
    badgeText: 'text-amber-700',
  },
  purple: {
    border: 'border-slate-200 hover:border-slate-400',
    iconBg: 'bg-slate-100 text-slate-700 border border-slate-200',
    badgeText: 'text-slate-700',
  },
};

export const StatMetricCard: React.FC<StatMetricCardProps> = ({
  label,
  value,
  subtext,
  icon,
  variant = 'red',
  trend,
  onClick,
}) => {
  const styles = variantStyles[variant] || variantStyles.red;

  return (
    <div
      onClick={onClick}
      className={`bg-white border ${styles.border} p-4 rounded transition-colors ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
            {label}
          </span>
          <div className="text-xl font-bold text-slate-900 tracking-tight">{value}</div>
          {subtext && <p className="text-[11px] text-slate-500">{subtext}</p>}
        </div>

        {icon && (
          <div className={`w-9 h-9 rounded ${styles.iconBg} flex items-center justify-center flex-shrink-0`}>
            {icon}
          </div>
        )}
      </div>

      {trend && (
        <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-semibold">
          <span className={trend.isPositive ? 'text-emerald-600' : 'text-[#990000]'}>
            {trend.isPositive ? '↑' : '↓'} {trend.value}
          </span>
          <span className="text-slate-400 text-[10px]">vs last month</span>
        </div>
      )}
    </div>
  );
};
