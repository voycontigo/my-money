export interface FixedExpense {
  id: string;
  concept: string;
  amount: number;
  frequency: 'monthly' | 'bimonthly' | 'annual';
  /** For non-monthly: which months it applies (1-12) */
  applicableMonths?: number[];
  paidThisPeriod: boolean;
}

export interface AccountingEntry {
  id: string;
  concept: string;
  amount: number;
  isIncome: boolean;
  isFixedExpense: boolean;
  fixedExpenseId?: string;
  isEfectivo: boolean;
  date: string;
}

export interface BebisEntry {
  id: string;
  concept: string;
  amount: number;
  date: string;
}

export interface MonthRecord {
  month: string; // "2026-02"
  endTotal: number;
}

export interface FinanceState {
  efectivo: number;
  cuenta: number;
  bebis: number;
  bebisEntries: BebisEntry[];
  tono: number;
  ingresoMensual: number;
  salario1: number;
  salario2: number;
  otrasPagas: number;
  fixedExpenses: FixedExpense[];
  accountingEntries: AccountingEntry[];
  allAccountingEntries: AccountingEntry[];
  monthHistory: MonthRecord[];
  previousPeriodTotal: number;
  currentMonth: string;
}

export const defaultState: FinanceState = {
  efectivo: 0,
  cuenta: 0,
  bebis: 0,
  bebisEntries: [],
  tono: 0,
  ingresoMensual: 0,
  salario1: 0,
  salario2: 0,
  otrasPagas: 0,
  fixedExpenses: [],
  accountingEntries: [],
  allAccountingEntries: [],
  monthHistory: [],
  previousPeriodTotal: 0,
  currentMonth: new Date().toISOString().slice(0, 7),
};
