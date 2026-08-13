import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FinanceState } from '@/lib/types';

interface InitialSetupDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  state: FinanceState;
  onSave: (values: Partial<FinanceState>) => void;
}

const fields: { key: keyof FinanceState; label: string }[] = [
  { key: 'efectivo', label: 'Efectivo' },
  { key: 'cuenta', label: 'Cuenta' },
  { key: 'bebis', label: 'Bebis' },
  { key: 'tono', label: 'Tono' },
  { key: 'salario1', label: 'Salario 1' },
  { key: 'salario2', label: 'Salario 2' },
  { key: 'otrasPagas', label: 'Otras pagas' },
  { key: 'previousPeriodTotal', label: 'Total ciclo anterior' },
];

export function InitialSetupDialog({ open, onOpenChange, state, onSave }: InitialSetupDialogProps) {
  const [values, setValues] = useState<Record<string, string>>({});

  useEffect(() => {
    if (open) {
      const init: Record<string, string> = {};
      fields.forEach(f => { init[f.key] = String(state[f.key] ?? 0); });
      setValues(init);
    }
  }, [open, state]);

  const handleSave = () => {
    const partial: Record<string, number> = {};
    fields.forEach(f => {
      const val = parseFloat(values[f.key]);
      partial[f.key] = isNaN(val) ? 0 : val;
    });
    onSave(partial as Partial<FinanceState>);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-border max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display">Situación inicial</DialogTitle>
          <DialogDescription>
            Define los valores de partida de tus cuentas. Útil la primera vez que usas la app.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            {fields.map(f => (
              <div key={f.key} className="space-y-1">
                <Label className="text-xs text-muted-foreground">{f.label}</Label>
                <Input
                  type="number"
                  value={values[f.key] ?? ''}
                  onChange={e => setValues(v => ({ ...v, [f.key]: e.target.value }))}
                  className="bg-secondary border-border"
                />
              </div>
            ))}
          </div>
          <Button onClick={handleSave} className="w-full">Guardar situación inicial</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
