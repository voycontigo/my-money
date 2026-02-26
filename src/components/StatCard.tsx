import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  label: string;
  value: number;
  icon?: ReactNode;
  variant?: 'default' | 'positive' | 'negative' | 'accent' | 'special';
  onClick?: () => void;
  children?: ReactNode;
  className?: string;
}

export function StatCard({ label, value, icon, variant = 'default', onClick, children, className }: StatCardProps) {
  const colorMap = {
    default: 'text-foreground',
    positive: 'text-positive',
    negative: 'text-negative',
    accent: 'text-warning',
    special: 'text-info',
  };

  return (
    <div
      className={cn(
        'rounded-xl bg-card p-5 card-elevated transition-all duration-200',
        onClick && 'cursor-pointer hover:scale-[1.02] hover:card-glow',
        className
      )}
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
        {icon && <span className="text-muted-foreground">{icon}</span>}
      </div>
      <p className={cn('text-2xl font-display font-bold tracking-tight', colorMap[variant])}>
        {value.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €
      </p>
      {children}
    </div>
  );
}
