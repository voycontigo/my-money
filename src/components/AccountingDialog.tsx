import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { FixedExpense, AccountingEntry } from '@/lib/types';
import { Trash2, Plus, ArrowDown, ArrowUp } from 'lucide-react';

interface AccountingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  total: number;
  entries: AccountingEntry[];
  fixedExpenses: FixedExpense[];
  onAddEntry: (entry: Omit<AccountingEntry, 'id' | 'date'>) => void;
  onRemoveEntry: (id: string) => void;
}

export function AccountingDialog({ open, onOpenChange, total, entries, fixedExpenses, onAddEntry, onRemoveEntry }: AccountingDialogProps) {
  const [concept, setConcept] = useState('');
  const [amount, setAmount] = useState('');
  const [isIncome, setIsIncome] = useState(false);
  const [isFixed, setIsFixed] = useState(false);
  const [isEfectivo, setIsEfectivo] = useState(false);
  const [fixedId, setFixedId] = useState('');

  const handleAdd = () => {
    if (!concept.trim() || !amount.trim()) return;
    const val = parseFloat(amount);
    if (isNaN(val)) return;
    onAddEntry({
      concept: concept.trim(),
      amount: val,
      isIncome,
      isFixedExpense: isFixed,
      fixedExpenseId: isFixed ? fixedId || undefined : undefined,
      isEfectivo,
    });
    setConcept('');
    setAmount('');
    setIsIncome(false);
    setIsFixed(false);
    setIsEfectivo(false);
    setFixedId('');
  };

  const runningTotal = entries.reduce((acc, entry) => {
    return acc + (entry.isIncome ? entry.amount : -entry.amount);
  }, 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-border max-h-[85vh] overflow-y-auto max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display">Hacer Cuentas</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Running total */}
          <div className="p-4 rounded-lg bg-secondary text-center">
            <span className="text-xs text-muted-foreground uppercase tracking-wider">Total actualizado</span>
            <p className="text-3xl font-display font-bold text-positive mt-1">
              {total.toLocaleString('es-ES', { minimumFractionDigits: 2 })} €
            </p>
            {runningTotal !== 0 && (
              <p className={`text-sm mt-1 ${runningTotal > 0 ? 'text-positive' : 'text-negative'}`}>
                {runningTotal > 0 ? '+' : ''}{runningTotal.toLocaleString('es-ES', { minimumFractionDigits: 2 })} € en este periodo
              </p>
            )}
          </div>

          {/* New entry */}
          <div className="space-y-3 p-4 rounded-lg bg-muted">
            <div className="flex gap-2">
              <Input placeholder="Concepto" value={concept} onChange={e => setConcept(e.target.value)} className="bg-card border-border flex-1" />
              <Input type="number" placeholder="€" value={amount} onChange={e => setAmount(e.target.value)} className="bg-card border-border w-24" />
            </div>
            <div className="flex items-center gap-4 flex-wrap">
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <Checkbox checked={isIncome} onCheckedChange={(v) => setIsIncome(!!v)} />
                <ArrowUp className="w-3 h-3 text-positive" />
                Es ingreso
              </label>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <Checkbox checked={isEfectivo} onCheckedChange={(v) => setIsEfectivo(!!v)} />
                💵 Efectivo
              </label>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <Checkbox checked={isFixed} onCheckedChange={(v) => setIsFixed(!!v)} />
                Gasto fijo
              </label>
              {isFixed && (
                <select
                  value={fixedId}
                  onChange={e => setFixedId(e.target.value)}
                  className="text-sm bg-card border border-border rounded-md px-2 py-1 text-foreground"
                >
                  <option value="">Seleccionar...</option>
                  {fixedExpenses.filter(fe => !fe.paidThisPeriod).map(fe => (
                    <option key={fe.id} value={fe.id}>{fe.concept}</option>
                  ))}
                </select>
              )}
            </div>
            <Button onClick={handleAdd} size="sm" className="w-full">
              <Plus className="w-4 h-4 mr-1" /> Añadir
            </Button>
          </div>

          {/* Entries list */}
          <div className="space-y-2">
            {entries.map(entry => (
              <div key={entry.id} className="flex items-center gap-2 p-3 rounded-lg bg-secondary">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center ${entry.isIncome ? 'bg-positive/20' : 'bg-negative/20'}`}>
                  {entry.isIncome
                    ? <ArrowUp className="w-3 h-3 text-positive" />
                    : <ArrowDown className="w-3 h-3 text-negative" />
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-sm truncate block">{entry.concept}</span>
                  {entry.isFixedExpense && (
                    <span className="text-xs text-muted-foreground">Gasto fijo</span>
                  )}
                </div>
                <span className={`text-sm font-medium ${entry.isIncome ? 'text-positive' : 'text-negative'}`}>
                  {entry.isIncome ? '+' : '-'}{entry.amount.toFixed(2)} €
                </span>
                <button onClick={() => onRemoveEntry(entry.id)} className="text-muted-foreground hover:text-negative transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            {entries.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">No hay movimientos este periodo</p>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
