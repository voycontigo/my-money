import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { BebisEntry } from '@/lib/types';
import { Trash2 } from 'lucide-react';

interface BebisDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bebis: number;
  entries: BebisEntry[];
  onSetBebis: (value: number) => void;
  onAddEntry: (entry: Omit<BebisEntry, 'id' | 'date'>) => void;
}

export function BebisDialog({ open, onOpenChange, bebis, entries, onSetBebis, onAddEntry }: BebisDialogProps) {
  const [editValue, setEditValue] = useState(bebis.toString());
  const [concept, setConcept] = useState('');
  const [amount, setAmount] = useState('');

  const handleSaveValue = () => {
    const val = parseFloat(editValue);
    if (!isNaN(val)) onSetBebis(val);
  };

  const handleAddEntry = () => {
    if (!concept.trim() || !amount.trim()) return;
    const val = parseFloat(amount);
    if (isNaN(val)) return;
    onAddEntry({ concept: concept.trim(), amount: val });
    setConcept('');
    setAmount('');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-border max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display">Cuenta Bebis</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="flex gap-2 items-end">
            <div className="flex-1">
              <label className="text-xs text-muted-foreground uppercase tracking-wider">Saldo actual</label>
              <Input
                type="number"
                value={editValue}
                onChange={e => setEditValue(e.target.value)}
                className="bg-secondary border-border mt-1"
              />
            </div>
            <Button onClick={handleSaveValue} size="sm">Guardar</Button>
          </div>

          <div className="border-t border-border pt-4">
            <h4 className="text-sm font-semibold mb-3 text-muted-foreground uppercase tracking-wider">Añadir gasto</h4>
            <div className="flex gap-2">
              <Input
                placeholder="Concepto"
                value={concept}
                onChange={e => setConcept(e.target.value)}
                className="bg-secondary border-border flex-1"
              />
              <Input
                type="number"
                placeholder="€"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                className="bg-secondary border-border w-24"
              />
              <Button onClick={handleAddEntry} size="sm">Añadir</Button>
            </div>
          </div>

          {entries.length > 0 && (
            <div className="border-t border-border pt-4 space-y-2">
              <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Historial</h4>
              {entries.map(entry => (
                <div key={entry.id} className="flex justify-between items-center py-2 px-3 rounded-lg bg-secondary">
                  <span className="text-sm">{entry.concept}</span>
                  <span className="text-sm text-negative font-medium">-{entry.amount.toFixed(2)} €</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
