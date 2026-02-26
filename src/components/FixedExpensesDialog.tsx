import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FixedExpense } from '@/lib/types';
import { Trash2, Plus } from 'lucide-react';

interface FixedExpensesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  expenses: FixedExpense[];
  onAdd: (expense: Omit<FixedExpense, 'id' | 'paidThisPeriod'>) => void;
  onRemove: (id: string) => void;
  onUpdate: (id: string, updates: Partial<FixedExpense>) => void;
}

const MONTH_NAMES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

export function FixedExpensesDialog({ open, onOpenChange, expenses, onAdd, onRemove, onUpdate }: FixedExpensesDialogProps) {
  const [concept, setConcept] = useState('');
  const [amount, setAmount] = useState('');
  const [frequency, setFrequency] = useState<'monthly' | 'bimonthly' | 'annual'>('monthly');
  const [selectedMonths, setSelectedMonths] = useState<number[]>([]);

  const handleAdd = () => {
    if (!concept.trim() || !amount.trim()) return;
    const val = parseFloat(amount);
    if (isNaN(val)) return;
    onAdd({
      concept: concept.trim(),
      amount: val,
      frequency,
      applicableMonths: frequency !== 'monthly' ? selectedMonths : undefined,
    });
    setConcept('');
    setAmount('');
    setFrequency('monthly');
    setSelectedMonths([]);
  };

  const toggleMonth = (month: number) => {
    setSelectedMonths(prev =>
      prev.includes(month) ? prev.filter(m => m !== month) : [...prev, month]
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-border max-h-[85vh] overflow-y-auto max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display">Gastos Fijos</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Add new */}
          <div className="space-y-3 p-4 rounded-lg bg-secondary">
            <div className="flex gap-2">
              <Input placeholder="Concepto" value={concept} onChange={e => setConcept(e.target.value)} className="bg-card border-border flex-1" />
              <Input type="number" placeholder="€" value={amount} onChange={e => setAmount(e.target.value)} className="bg-card border-border w-24" />
            </div>
            <div className="flex gap-2 items-center">
              <Select value={frequency} onValueChange={(v: any) => setFrequency(v)}>
                <SelectTrigger className="bg-card border-border w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">Mensual</SelectItem>
                  <SelectItem value="bimonthly">Bimensual</SelectItem>
                  <SelectItem value="annual">Anual</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={handleAdd} size="sm"><Plus className="w-4 h-4 mr-1" /> Añadir</Button>
            </div>
            {frequency !== 'monthly' && (
              <div className="flex flex-wrap gap-1">
                {MONTH_NAMES.map((name, i) => (
                  <button
                    key={i}
                    onClick={() => toggleMonth(i + 1)}
                    className={`text-xs px-2 py-1 rounded-md transition-colors ${
                      selectedMonths.includes(i + 1)
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-card text-muted-foreground hover:bg-muted'
                    }`}
                  >
                    {name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* List */}
          <div className="space-y-2">
            {expenses.map(fe => (
              <div key={fe.id} className="flex items-center gap-2 p-3 rounded-lg bg-secondary">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium truncate">{fe.concept}</span>
                    <span className="text-xs text-muted-foreground">
                      {fe.frequency === 'monthly' ? 'Mensual' : fe.frequency === 'bimonthly' ? 'Bimensual' : 'Anual'}
                    </span>
                  </div>
                  {fe.applicableMonths && fe.applicableMonths.length > 0 && (
                    <span className="text-xs text-muted-foreground">
                      {fe.applicableMonths.map(m => MONTH_NAMES[m - 1]).join(', ')}
                    </span>
                  )}
                </div>
                <Input
                  type="number"
                  value={fe.amount}
                  onChange={e => {
                    const val = parseFloat(e.target.value);
                    if (!isNaN(val)) onUpdate(fe.id, { amount: val });
                  }}
                  className="bg-card border-border w-24 text-right text-sm"
                />
                <button onClick={() => onRemove(fe.id)} className="text-muted-foreground hover:text-negative transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            {expenses.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">No hay gastos fijos configurados</p>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
