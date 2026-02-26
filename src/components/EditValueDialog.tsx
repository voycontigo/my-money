import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface EditValueDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  value: number;
  onSave: (value: number) => void;
}

export function EditValueDialog({ open, onOpenChange, title, value, onSave }: EditValueDialogProps) {
  const [editValue, setEditValue] = useState(value.toString());

  const handleSave = () => {
    const val = parseFloat(editValue);
    if (!isNaN(val)) {
      onSave(val);
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-border">
        <DialogHeader>
          <DialogTitle className="font-display">{title}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <Input
            type="number"
            value={editValue}
            onChange={e => setEditValue(e.target.value)}
            className="bg-secondary border-border text-lg"
            autoFocus
          />
          <Button onClick={handleSave} className="w-full">Guardar</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
