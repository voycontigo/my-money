import { useState, useCallback, useEffect } from 'react';
import { FinanceState, defaultState, FixedExpense, AccountingEntry, BebisEntry } from '@/lib/types';

const STORAGE_KEY = 'finance-app-data';

function loadState(): FinanceState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...defaultState, ...JSON.parse(raw) };
  } catch {}
  return { ...defaultState };
}

function saveState(state: FinanceState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function useFinanceStore() {
  const [state, setState] = useState<FinanceState>(loadState);

  useEffect(() => {
    saveState(state);
  }, [state]);

  const update = useCallback((partial: Partial<FinanceState>) => {
    setState(prev => ({ ...prev, ...partial }));
  }, []);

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

  // Fixed expenses
  const addFixedExpense = useCallback((fe: Omit<FixedExpense, 'id' | 'paidThisPeriod'>) => {
    setState(prev => ({
      ...prev,
      fixedExpenses: [...prev.fixedExpenses, { ...fe, id: crypto.randomUUID(), paidThisPeriod: false }],
    }));
  }, []);

  const removeFixedExpense = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      fixedExpenses: prev.fixedExpenses.filter(fe => fe.id !== id),
    }));
  }, []);

  const updateFixedExpense = useCallback((id: string, updates: Partial<FixedExpense>) => {
    setState(prev => ({
      ...prev,
      fixedExpenses: prev.fixedExpenses.map(fe => fe.id === id ? { ...fe, ...updates } : fe),
    }));
  }, []);

  // Accounting
  const addAccountingEntry = useCallback((entry: Omit<AccountingEntry, 'id' | 'date'>) => {
    const newEntry: AccountingEntry = {
      ...entry,
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
    };
    setState(prev => {
      const delta = entry.isIncome ? entry.amount : -entry.amount;
      const field = entry.isEfectivo ? 'efectivo' : 'cuenta';
      const newState = {
        ...prev,
        accountingEntries: [...prev.accountingEntries, newEntry],
        allAccountingEntries: [...prev.allAccountingEntries, newEntry],
        [field]: (prev[field] as number) + delta,
      };
      // Mark fixed expense as paid and update its amount with the real value
      if (entry.isFixedExpense && entry.fixedExpenseId) {
        newState.fixedExpenses = prev.fixedExpenses.map(fe =>
          fe.id === entry.fixedExpenseId ? { ...fe, paidThisPeriod: true, amount: entry.amount } : fe
        );
      }
      return newState;
    });
  }, []);

  const removeAccountingEntry = useCallback((id: string) => {
    setState(prev => {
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
  }, []);

  // Bebis
  const addBebisEntry = useCallback((entry: Omit<BebisEntry, 'id' | 'date'>) => {
    setState(prev => ({
      ...prev,
      bebisEntries: [...prev.bebisEntries, { ...entry, id: crypto.randomUUID(), date: new Date().toISOString() }],
      bebis: prev.bebis - entry.amount,
    }));
  }, []);

  // Tono
  const addTonoAmount = useCallback((amount: number) => {
    setState(prev => ({ ...prev, tono: prev.tono + amount }));
  }, []);

  const setTono = useCallback((value: number) => {
    setState(prev => ({ ...prev, tono: value }));
  }, []);

  // New month
  const newMonth = useCallback(() => {
    setState(prev => {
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
  }, []);

  // Bebis edit
  const setBebis = useCallback((value: number) => {
    setState(prev => ({ ...prev, bebis: value }));
  }, []);

  return {
    state,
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
