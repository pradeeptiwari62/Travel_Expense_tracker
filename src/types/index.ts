export interface Expense {
  id: string;
  amount: number;
  description: string;
  category: ExpenseCategory;
  date: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExpenseCategory {
  id: string;
  name: string;
  color: string;
  icon: string;
}

export interface DailyReport {
  date: string;
  totalAmount: number;
  expenses: Expense[];
  categoryBreakdown: CategoryBreakdown[];
}

export interface MonthlyReport {
  month: string;
  year: number;
  totalAmount: number;
  dailyReports: DailyReport[];
  categoryBreakdown: CategoryBreakdown[];
  averageDailyExpense: number;
  highestExpenseDay: string;
  lowestExpenseDay: string;
}

export interface CategoryBreakdown {
  category: ExpenseCategory;
  amount: number;
  percentage: number;
  count: number;
}

export interface ExpenseFilters {
  category?: string;
  startDate?: string;
  endDate?: string;
  minAmount?: number;
  maxAmount?: number;
}

export interface DashboardStats {
  totalExpenses: number;
  monthlyTotal: number;
  dailyAverage: number;
  topCategory: CategoryBreakdown | null;
  recentExpenses: Expense[];
  monthlyTrend: number; // percentage change from previous month
}
