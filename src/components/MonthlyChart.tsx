import { MonthRecord } from '@/lib/types';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface MonthlyChartProps {
  history: MonthRecord[];
}

const MONTH_LABELS: Record<string, string> = {
  '01': 'Ene', '02': 'Feb', '03': 'Mar', '04': 'Abr',
  '05': 'May', '06': 'Jun', '07': 'Jul', '08': 'Ago',
  '09': 'Sep', '10': 'Oct', '11': 'Nov', '12': 'Dic',
};

export function MonthlyChart({ history }: MonthlyChartProps) {
  if (history.length === 0) {
    return (
      <div className="rounded-xl bg-card p-6 card-elevated">
        <h3 className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-4">Evolución mensual</h3>
        <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">
          Los datos aparecerán cuando completes tu primer mes
        </div>
      </div>
    );
  }

  const data = history.map(h => ({
    month: MONTH_LABELS[h.month.split('-')[1]] || h.month,
    total: h.endTotal,
  }));

  return (
    <div className="rounded-xl bg-card p-6 card-elevated">
      <h3 className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-4">Evolución mensual</h3>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(160, 84%, 39%)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(160, 84%, 39%)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 14%, 18%)" />
            <XAxis dataKey="month" tick={{ fill: 'hsl(215, 12%, 52%)', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: 'hsl(215, 12%, 52%)', fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(220, 18%, 13%)',
                border: '1px solid hsl(220, 14%, 18%)',
                borderRadius: '8px',
                color: 'hsl(210, 20%, 92%)',
              }}
              formatter={(value: number) => [`${value.toLocaleString('es-ES', { minimumFractionDigits: 2 })} €`, 'Total']}
            />
            <Area type="monotone" dataKey="total" stroke="hsl(160, 84%, 39%)" fill="url(#colorTotal)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
