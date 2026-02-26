import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface IncomeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  salario1: number;
  salario2: number;
  otrasPagas: number;
  onSave: (s1: number, s2: number, otras: number) => void;
}

export function IncomeDialog({ open, onOpenChange, salario1, salario2, otrasPagas, onSave }: IncomeDialogProps) {
  const [s1, setS1] = useState(salario1.toString());
  const [s2, setS2] = useState(salario2.toString());
  const [otras, setOtras] = useState(otrasPagas.toString());

  const handleSave = () => {
    onSave(parseFloat(s1) || 0, parseFloat(s2) || 0, parseFloat(otras) || 0);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-border">
        <DialogHeader>
          <DialogTitle className="font-display">Ingreso Mensual</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div>
            <label className="text-xs text-muted-foreground uppercase tracking-wider">Salario 1</label>
            <Input type="number" value={s1} onChange={e => setS1(e.target.value)} className="bg-secondary border-border mt-1" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground uppercase tracking-wider">Salario 2</label>
            <Input type="number" value={s2} onChange={e => setS2(e.target.value)} className="bg-secondary border-border mt-1" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground uppercase tracking-wider">Otras pagas</label>
            <Input type="number" value={otras} onChange={e => setOtras(e.target.value)} className="bg-secondary border-border mt-1" />
          </div>
          <Button onClick={handleSave} className="w-full">Guardar</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
