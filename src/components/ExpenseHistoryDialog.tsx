import { useState, useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AccountingEntry } from '@/lib/types';
import { ArrowDown, ArrowUp } from 'lucide-react';

interface ExpenseHistoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entries: AccountingEntry[];
}

const MONTH_LABELS: Record<string, string> = {};
function formatMonth(monthStr: string): string {
  if (MONTH_LABELS[monthStr]) return MONTH_LABELS[monthStr];
  const label = new Date(monthStr + '-01').toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
  MONTH_LABELS[monthStr] = label.charAt(0).toUpperCase() + label.slice(1);
  return MONTH_LABELS[monthStr];
}

export function ExpenseHistoryDialog({ open, onOpenChange, entries }: ExpenseHistoryDialogProps) {
  const [selectedMonth, setSelectedMonth] = useState<string>('all');

  const months = useMemo(() => {
    const set = new Set<string>();
    entries.forEach(e => {
      const m = e.date.slice(0, 7);
      set.add(m);
    });
    return Array.from(set).sort().reverse();
  }, [entries]);

  const filtered = useMemo(() => {
    if (selectedMonth === 'all') return [...entries].sort((a, b) => b.date.localeCompare(a.date));
    return entries
      .filter(e => e.date.startsWith(selectedMonth))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [entries, selectedMonth]);

  const totalIncome = filtered.filter(e => e.isIncome).reduce((s, e) => s + e.amount, 0);
  const totalExpense = filtered.filter(e => !e.isIncome).reduce((s, e) => s + e.amount, 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-border max-h-[85vh] overflow-y-auto max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display">Historial de Movimientos</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Month filter */}
          <Select value={selectedMonth} onValueChange={setSelectedMonth}>
            <SelectTrigger className="bg-secondary border-border">
              <SelectValue placeholder="Filtrar por mes" />
            </SelectTrigger>
            <SelectContent className="bg-card border-border">
              <SelectItem value="all">Todos los meses</SelectItem>
              {months.map(m => (
                <SelectItem key={m} value={m}>{formatMonth(m)}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Summary */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-lg bg-secondary text-center">
              <span className="text-xs text-muted-foreground uppercase tracking-wider">Ingresos</span>
              <p className="text-lg font-display font-bold text-positive mt-0.5">
                +{totalIncome.toLocaleString('es-ES', { minimumFractionDigits: 2 })} €
              </p>
            </div>
            <div className="p-3 rounded-lg bg-secondary text-center">
              <span className="text-xs text-muted-foreground uppercase tracking-wider">Gastos</span>
              <p className="text-lg font-display font-bold text-negative mt-0.5">
                -{totalExpense.toLocaleString('es-ES', { minimumFractionDigits: 2 })} €
              </p>
            </div>
          </div>

          {/* Entries */}
          <div className="space-y-2">
            {filtered.map(entry => (
              <div key={entry.id} className="flex items-center gap-2 p-3 rounded-lg bg-secondary">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${entry.isIncome ? 'bg-positive/20' : 'bg-negative/20'}`}>
                  {entry.isIncome
                    ? <ArrowUp className="w-3 h-3 text-positive" />
                    : <ArrowDown className="w-3 h-3 text-negative" />
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-sm truncate block">{entry.concept}</span>
                  <span className="text-xs text-muted-foreground">
                    {new Date(entry.date).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}
                    {entry.isFixedExpense && ' · Gasto fijo'}
                  </span>
                </div>
                <span className={`text-sm font-medium shrink-0 ${entry.isIncome ? 'text-positive' : 'text-negative'}`}>
                  {entry.isIncome ? '+' : '-'}{entry.amount.toFixed(2)} €
                </span>
              </div>
            ))}
            {filtered.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">No hay movimientos</p>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
