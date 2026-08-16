import { useState } from 'react';
import { useFinanceStore } from '@/hooks/useFinanceStore';
import { supabase } from '@/integrations/supabase/client';
import { StatCard } from '@/components/StatCard';
import { BebisDialog } from '@/components/BebisDialog';
import { AccountingDialog } from '@/components/AccountingDialog';
import { FixedExpensesDialog } from '@/components/FixedExpensesDialog';
import { IncomeDialog } from '@/components/IncomeDialog';
import { EditValueDialog } from '@/components/EditValueDialog';
import { ExpenseHistoryDialog } from '@/components/ExpenseHistoryDialog';
import { InitialSetupDialog } from '@/components/InitialSetupDialog';
import { MonthlyChart } from '@/components/MonthlyChart';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Wallet, Landmark, Baby, TrendingUp, TrendingDown, Receipt,
  Clock, User, Calculator, CalendarPlus, Plus, History, LogOut, Copy, MoreHorizontal, Settings2
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const Index = () => {
  const store = useFinanceStore();
  const { toast } = useToast();
  const [bebisOpen, setBebisOpen] = useState(false);
  const [accountingOpen, setAccountingOpen] = useState(false);
  const [fixedOpen, setFixedOpen] = useState(false);
  const [incomeOpen, setIncomeOpen] = useState(false);
  const [editEfectivo, setEditEfectivo] = useState(false);
  const [editCuenta, setEditCuenta] = useState(false);
  const [editTono, setEditTono] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [newMonthConfirm, setNewMonthConfirm] = useState(false);
  const [initialSetupOpen, setInitialSetupOpen] = useState(false);

  if (store.loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Cargando datos...</div>
      </div>
    );
  }

  const monthName = new Date(store.state.currentMonth + '-01').toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });

  const copyInviteCode = () => {
    if (store.householdId) {
      navigator.clipboard.writeText(store.householdId);
      toast({ title: 'Código copiado', description: 'Compártelo con tu pareja para que se registre con este código.' });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border px-4 py-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-display font-bold tracking-tight">MisCuentas</h1>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mt-0.5">{monthName}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" onClick={() => setAccountingOpen(true)}>
              <Calculator className="w-4 h-4 mr-1.5" /> Cuentas
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setNewMonthConfirm(true)}>
              <CalendarPlus className="w-4 h-4 mr-1.5" /> Nuevo ciclo
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" size="icon" className="h-8 w-8 shrink-0">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-card border-border">
                <DropdownMenuItem onClick={() => setHistoryOpen(true)} className="cursor-pointer">
                  <History className="w-4 h-4 mr-2" /> Historial
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setInitialSetupOpen(true)} className="cursor-pointer">
                  <Settings2 className="w-4 h-4 mr-2" /> Situación inicial
                </DropdownMenuItem>
                <DropdownMenuItem onClick={copyInviteCode} className="cursor-pointer">
                  <Copy className="w-4 h-4 mr-2" /> Invitar
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-border" />
                <DropdownMenuItem onClick={() => supabase.auth.signOut()} className="cursor-pointer text-destructive focus:text-destructive">
                  <LogOut className="w-4 h-4 mr-2" /> Cerrar sesión
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>



      <main className="max-w-4xl mx-auto px-4 py-6 sm:px-6 space-y-6">
        {/* Primary stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            label="Total"
            value={store.total}
            variant="positive"
            icon={<TrendingUp className="w-4 h-4" />}
            className="sm:col-span-1 card-glow"
          />
          <StatCard
            label="Efectivo"
            value={store.state.efectivo}
            icon={<Wallet className="w-4 h-4" />}
            onClick={() => setEditEfectivo(true)}
          />
          <StatCard
            label="Cuenta"
            value={store.state.cuenta}
            icon={<Landmark className="w-4 h-4" />}
            onClick={() => setEditCuenta(true)}
          />
        </div>

        {/* Secondary stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <StatCard
            label="Ingreso mensual"
            value={store.ingresoMensual}
            variant="positive"
            icon={<TrendingUp className="w-4 h-4" />}
            onClick={() => setIncomeOpen(true)}
          />
          <StatCard
            label="Ahorro mensual"
            value={store.ahorroMensual}
            variant={store.ahorroMensual >= 0 ? 'positive' : 'negative'}
            icon={store.ahorroMensual >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
          />
          <StatCard
            label="Gastos mensuales"
            value={store.gastosMensuales}
            variant="negative"
            icon={<Receipt className="w-4 h-4" />}
            onClick={() => setFixedOpen(true)}
          />
          <StatCard
            label="Gastos restantes"
            value={store.gastosRestantes}
            variant="accent"
            icon={<Clock className="w-4 h-4" />}
          />
        </div>

        {/* Special cards: Bebis & Tono */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <StatCard
            label="Bebis"
            value={store.state.bebis}
            variant="special"
            icon={<Baby className="w-4 h-4" />}
            onClick={() => setBebisOpen(true)}
          />
          <div className="rounded-xl bg-card p-5 card-elevated">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Tono</span>
              <User className="w-4 h-4 text-muted-foreground" />
            </div>
            <div className="flex items-center gap-3">
              <p
                className="text-2xl font-display font-bold text-warning cursor-pointer hover:opacity-80 transition-opacity"
                onClick={() => setEditTono(true)}
              >
                {store.state.tono.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €
              </p>
              <Button
                size="sm"
                variant="outline"
                onClick={() => store.addTonoAmount(50)}
                className="text-xs border-warning/30 text-warning hover:bg-warning/10"
              >
                <Plus className="w-3 h-3 mr-1" /> 50€
              </Button>
            </div>
          </div>
        </div>

        {/* Chart */}
        <MonthlyChart history={store.state.monthHistory} />
      </main>

      {/* Dialogs */}
      <BebisDialog
        open={bebisOpen}
        onOpenChange={setBebisOpen}
        bebis={store.state.bebis}
        entries={store.state.bebisEntries}
        onSetBebis={store.setBebis}
        onAddEntry={store.addBebisEntry}
      />
      <AccountingDialog
        open={accountingOpen}
        onOpenChange={setAccountingOpen}
        total={store.total}
        entries={store.state.accountingEntries}
        fixedExpenses={store.activeFixedExpenses}
        onAddEntry={store.addAccountingEntry}
        onRemoveEntry={store.removeAccountingEntry}
      />
      <FixedExpensesDialog
        open={fixedOpen}
        onOpenChange={setFixedOpen}
        expenses={store.state.fixedExpenses}
        onAdd={store.addFixedExpense}
        onRemove={store.removeFixedExpense}
        onUpdate={store.updateFixedExpense}
      />
      <IncomeDialog
        open={incomeOpen}
        onOpenChange={setIncomeOpen}
        salario1={store.state.salario1}
        salario2={store.state.salario2}
        otrasPagas={store.state.otrasPagas}
        onSave={(s1, s2, otras) => store.update({ salario1: s1, salario2: s2, otrasPagas: otras })}
      />
      <EditValueDialog
        open={editEfectivo}
        onOpenChange={setEditEfectivo}
        title="Editar Efectivo"
        value={store.state.efectivo}
        onSave={(v) => store.update({ efectivo: v })}
      />
      <EditValueDialog
        open={editCuenta}
        onOpenChange={setEditCuenta}
        title="Editar Cuenta"
        value={store.state.cuenta}
        onSave={(v) => store.update({ cuenta: v })}
      />
      <EditValueDialog
        open={editTono}
        onOpenChange={setEditTono}
        title="Editar Tono"
        value={store.state.tono}
        onSave={(v) => store.setTono(v)}
      />
      <ExpenseHistoryDialog
        open={historyOpen}
        onOpenChange={setHistoryOpen}
        entries={store.state.allAccountingEntries}
      />
      <InitialSetupDialog
        open={initialSetupOpen}
        onOpenChange={setInitialSetupOpen}
        state={store.state}
        onSave={(values) => {
          store.update(values, true);
          toast({ title: 'Situación inicial guardada', description: 'Se cargará automáticamente la próxima vez que abras la app.' });
        }}
      />
      <AlertDialog open={newMonthConfirm} onOpenChange={setNewMonthConfirm}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">¿Iniciar nuevo ciclo?</AlertDialogTitle>
            <AlertDialogDescription>
              Se guardará el total actual en el historial, se resetearán los movimientos y los gastos fijos volverán a "pendiente".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={() => { store.newMonth(); setNewMonthConfirm(false); }}>
              Confirmar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Index;
