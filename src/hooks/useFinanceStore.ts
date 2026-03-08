import { useState, useCallback, useEffect, useRef } from 'react';
import { FinanceState, defaultState, FixedExpense, AccountingEntry, BebisEntry } from '@/lib/types';
import { supabase } from '@/integrations/supabase/client';
import type { Json } from '@/integrations/supabase/types';

export function useFinanceStore() {
  const [state, setState] = useState<FinanceState>(defaultState);
  const [householdId, setHouseholdId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const saveTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load data from Supabase
  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setLoading(false); return; }

      const { data: membership } = await supabase
        .from('household_members')
        .select('household_id')
        .eq('user_id', user.id)
        .limit(1)
        .single();

      if (!membership) { setLoading(false); return; }
      setHouseholdId(membership.household_id);

      const { data: household } = await supabase
        .from('households')
        .select('finance_data')
        .eq('id', membership.household_id)
        .single();

      if (household?.finance_data && typeof household.finance_data === 'object') {
        setState({ ...defaultState, ...(household.finance_data as Record<string, unknown>) } as FinanceState);
      }
      setLoading(false);
    };
    load();
  }, []);

  // Save to Supabase (debounced)
  const saveToDb = useCallback((newState: FinanceState) => {
    if (!householdId) return;
    if (saveTimeout.current) clearTimeout(saveTimeout.current);
    saveTimeout.current = setTimeout(async () => {
      await supabase
        .from('households')
        .update({ finance_data: newState as unknown as Json })
        .eq('id', householdId);
    }, 500);
  }, [householdId]);

  const updateState = useCallback((updater: (prev: FinanceState) => FinanceState) => {
    setState(prev => {
      const next = updater(prev);
      queueMicrotask(() => saveToDb(next));
      return next;
    });
  }, [saveToDb]);

  const update = useCallback((partial: Partial<FinanceState>) => {
    updateState(prev => ({ ...prev, ...partial }));
  }, [updateState]);

  const total = state.efectivo + state.cuenta;

  const currentMonthNum = parseInt(state.currentMonth.split('-')[1]);

  const activeFixedExpenses = state.fixedExpenses.filter(fe => {
    if (fe.frequency === 'monthly') return true;
    if (fe.applicableMonths && fe.applicableMonths.includes(currentMonthNum)) return true;
    return false;
  });

  const gastosMensuales = activeFixedExpenses.reduce((sum, fe) => sum + fe.amount, 0);

  const gastosRestantes = activeFixedExpenses
    .filter(fe => !fe.paidThisPeriod)
    .reduce((sum, fe) => sum + fe.amount, 0);

  const ahorroMensual = total - state.previousPeriodTotal;
  const ingresoMensual = state.salario1 + state.salario2 + state.otrasPagas;

  const addFixedExpense = useCallback((fe: Omit<FixedExpense, 'id' | 'paidThisPeriod'>) => {
    updateState(prev => ({
      ...prev,
      fixedExpenses: [...prev.fixedExpenses, { ...fe, id: crypto.randomUUID(), paidThisPeriod: false }],
    }));
  }, [updateState]);

  const removeFixedExpense = useCallback((id: string) => {
    updateState(prev => ({
      ...prev,
      fixedExpenses: prev.fixedExpenses.filter(fe => fe.id !== id),
    }));
  }, [updateState]);

  const updateFixedExpense = useCallback((id: string, updates: Partial<FixedExpense>) => {
    updateState(prev => ({
      ...prev,
      fixedExpenses: prev.fixedExpenses.map(fe => fe.id === id ? { ...fe, ...updates } : fe),
    }));
  }, [updateState]);

  const addAccountingEntry = useCallback((entry: Omit<AccountingEntry, 'id' | 'date'>) => {
    const newEntry: AccountingEntry = {
      ...entry,
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
    };
    updateState(prev => {
      const delta = entry.isIncome ? entry.amount : -entry.amount;
      const field = entry.isEfectivo ? 'efectivo' : 'cuenta';
      const newState = {
        ...prev,
        accountingEntries: [...prev.accountingEntries, newEntry],
        allAccountingEntries: [...prev.allAccountingEntries, newEntry],
        [field]: (prev[field] as number) + delta,
      };
      if (entry.isFixedExpense && entry.fixedExpenseId) {
        newState.fixedExpenses = prev.fixedExpenses.map(fe =>
          fe.id === entry.fixedExpenseId ? { ...fe, paidThisPeriod: true, amount: entry.amount } : fe
        );
      }
      return newState;
    });
  }, [updateState]);

  const removeAccountingEntry = useCallback((id: string) => {
    updateState(prev => {
      const entry = prev.accountingEntries.find(e => e.id === id);
      if (!entry) return prev;
      const delta = entry.isIncome ? -entry.amount : entry.amount;
      const field = entry.isEfectivo ? 'efectivo' : 'cuenta';
      return {
        ...prev,
        accountingEntries: prev.accountingEntries.filter(e => e.id !== id),
        [field]: (prev[field] as number) + delta,
      };
    });
  }, [updateState]);

  const addBebisEntry = useCallback((entry: Omit<BebisEntry, 'id' | 'date'>) => {
    updateState(prev => ({
      ...prev,
      bebisEntries: [...prev.bebisEntries, { ...entry, id: crypto.randomUUID(), date: new Date().toISOString() }],
      bebis: prev.bebis - entry.amount,
    }));
  }, [updateState]);

  const addTonoAmount = useCallback((amount: number) => {
    updateState(prev => ({ ...prev, tono: prev.tono + amount }));
  }, [updateState]);

  const setTono = useCallback((value: number) => {
    updateState(prev => ({ ...prev, tono: value }));
  }, [updateState]);

  const newMonth = useCallback(() => {
    updateState(prev => {
      const currentTotal = prev.efectivo + prev.cuenta;
      const newHistory = [...prev.monthHistory, { month: prev.currentMonth, endTotal: currentTotal }];
      const now = new Date();
      const newMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      return {
        ...prev,
        previousPeriodTotal: currentTotal,
        monthHistory: newHistory,
        accountingEntries: [],
        currentMonth: newMonthStr,
        fixedExpenses: prev.fixedExpenses.map(fe => ({ ...fe, paidThisPeriod: false })),
      };
    });
  }, [updateState]);

  const setBebis = useCallback((value: number) => {
    updateState(prev => ({ ...prev, bebis: value }));
  }, [updateState]);

  return {
    state,
    loading,
    householdId,
    update,
    total,
    gastosMensuales,
    gastosRestantes,
    ahorroMensual,
    ingresoMensual,
    activeFixedExpenses,
    addFixedExpense,
    removeFixedExpense,
    updateFixedExpense,
    addAccountingEntry,
    removeAccountingEntry,
    addBebisEntry,
    addTonoAmount,
    setTono,
    newMonth,
    setBebis,
  };
}
