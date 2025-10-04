import { Expense, ExpenseCategory, DailyReport, MonthlyReport, CategoryBreakdown, DashboardStats } from '@/types';

const STORAGE_KEYS = {
  EXPENSES: 'expense_tracker_expenses',
  CATEGORIES: 'expense_tracker_categories',
} as const;

// Default expense categories
export const DEFAULT_CATEGORIES: ExpenseCategory[] = [
  { id: 'food', name: 'Food & Dining', color: '#FF6B6B', icon: '🍽️' },
  { id: 'transport', name: 'Transportation', color: '#4ECDC4', icon: '🚗' },
  { id: 'entertainment', name: 'Entertainment', color: '#45B7D1', icon: '🎬' },
  { id: 'shopping', name: 'Shopping', color: '#96CEB4', icon: '🛍️' },
  { id: 'utilities', name: 'Utilities', color: '#FFEAA7', icon: '⚡' },
  { id: 'healthcare', name: 'Healthcare', color: '#DDA0DD', icon: '🏥' },
  { id: 'education', name: 'Education', color: '#98D8C8', icon: '📚' },
  { id: 'travel', name: 'Travel', color: '#F7DC6F', icon: '✈️' },
  { id: 'other', name: 'Other', color: '#BB8FCE', icon: '📦' },
];

// Storage utilities
export const storage = {
  // Expenses
  getExpenses: (): Expense[] => {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(STORAGE_KEYS.EXPENSES);
    return data ? JSON.parse(data) : [];
  },

  saveExpenses: (expenses: Expense[]): void => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses));
  },

  addExpense: (expense: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>): Expense => {
    const expenses = storage.getExpenses();
    const newExpense: Expense = {
      ...expense,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const updatedExpenses = [...expenses, newExpense];
    storage.saveExpenses(updatedExpenses);
    return newExpense;
  },

  updateExpense: (id: string, updates: Partial<Omit<Expense, 'id' | 'createdAt'>>): Expense | null => {
    const expenses = storage.getExpenses();
    const index = expenses.findIndex(expense => expense.id === id);
    if (index === -1) return null;

    const updatedExpense: Expense = {
      ...expenses[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    expenses[index] = updatedExpense;
    storage.saveExpenses(expenses);
    return updatedExpense;
  },

  deleteExpense: (id: string): boolean => {
    const expenses = storage.getExpenses();
    const filteredExpenses = expenses.filter(expense => expense.id !== id);
    if (filteredExpenses.length === expenses.length) return false;
    storage.saveExpenses(filteredExpenses);
    return true;
  },

  // Categories
  getCategories: (): ExpenseCategory[] => {
    if (typeof window === 'undefined') return DEFAULT_CATEGORIES;
    const data = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
    return data ? JSON.parse(data) : DEFAULT_CATEGORIES;
  },

  saveCategories: (categories: ExpenseCategory[]): void => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
  },

  addCategory: (category: Omit<ExpenseCategory, 'id'>): ExpenseCategory => {
    const categories = storage.getCategories();
    const newCategory: ExpenseCategory = {
      ...category,
      id: crypto.randomUUID(),
    };
    const updatedCategories = [...categories, newCategory];
    storage.saveCategories(updatedCategories);
    return newCategory;
  },
};

// Utility functions for reports
export const getDailyReport = (date: string, expenses: Expense[]): DailyReport => {
  const dayExpenses = expenses.filter(expense => 
    new Date(expense.date).toDateString() === new Date(date).toDateString()
  );

  const totalAmount = dayExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const categories = storage.getCategories();
  
  const categoryBreakdown: CategoryBreakdown[] = categories.map(category => {
    const categoryExpenses = dayExpenses.filter(expense => expense.category.id === category.id);
    const amount = categoryExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    return {
      category,
      amount,
      percentage: totalAmount > 0 ? (amount / totalAmount) * 100 : 0,
      count: categoryExpenses.length,
    };
  }).filter(item => item.amount > 0);

  return {
    date,
    totalAmount,
    expenses: dayExpenses,
    categoryBreakdown,
  };
};

export const getMonthlyReport = (month: string, year: number, expenses: Expense[]): MonthlyReport => {
  const monthExpenses = expenses.filter(expense => {
    const expenseDate = new Date(expense.date);
    return expenseDate.getMonth() === parseInt(month) && expenseDate.getFullYear() === year;
  });

  const totalAmount = monthExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const categories = storage.getCategories();
  
  const categoryBreakdown: CategoryBreakdown[] = categories.map(category => {
    const categoryExpenses = monthExpenses.filter(expense => expense.category.id === category.id);
    const amount = categoryExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    return {
      category,
      amount,
      percentage: totalAmount > 0 ? (amount / totalAmount) * 100 : 0,
      count: categoryExpenses.length,
    };
  }).filter(item => item.amount > 0);

  // Generate daily reports for the month
  const daysInMonth = new Date(year, parseInt(month) + 1, 0).getDate();
  const dailyReports: DailyReport[] = [];
  
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, parseInt(month), day).toISOString().split('T')[0];
    dailyReports.push(getDailyReport(date, expenses));
  }

  const dailyAmounts = dailyReports.map(report => report.totalAmount);
  const averageDailyExpense = dailyAmounts.reduce((sum, amount) => sum + amount, 0) / daysInMonth;
  
  const highestDayIndex = dailyAmounts.indexOf(Math.max(...dailyAmounts));
  const lowestDayIndex = dailyAmounts.indexOf(Math.min(...dailyAmounts.filter(amount => amount > 0)));

  return {
    month,
    year,
    totalAmount,
    dailyReports,
    categoryBreakdown,
    averageDailyExpense,
    highestExpenseDay: dailyReports[highestDayIndex]?.date || '',
    lowestExpenseDay: dailyReports[lowestDayIndex]?.date || '',
  };
};

export const getDashboardStats = (expenses: Expense[]): DashboardStats => {
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  
  const currentMonthExpenses = expenses.filter(expense => {
    const expenseDate = new Date(expense.date);
    return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear;
  });

  const previousMonthExpenses = expenses.filter(expense => {
    const expenseDate = new Date(expense.date);
    const prevMonth = currentMonth === 0 ? 11 : currentMonth - 1;
    const prevYear = currentMonth === 0 ? currentYear - 1 : currentYear;
    return expenseDate.getMonth() === prevMonth && expenseDate.getFullYear() === prevYear;
  });

  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const monthlyTotal = currentMonthExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const previousMonthTotal = previousMonthExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  
  const dailyAverage = monthlyTotal / new Date(currentYear, currentMonth + 1, 0).getDate();
  const monthlyTrend = previousMonthTotal > 0 ? ((monthlyTotal - previousMonthTotal) / previousMonthTotal) * 100 : 0;

  const categories = storage.getCategories();
  const categoryBreakdown = categories.map(category => {
    const categoryExpenses = currentMonthExpenses.filter(expense => expense.category.id === category.id);
    const amount = categoryExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    return {
      category,
      amount,
      percentage: monthlyTotal > 0 ? (amount / monthlyTotal) * 100 : 0,
      count: categoryExpenses.length,
    };
  }).filter(item => item.amount > 0);

  const topCategory = categoryBreakdown.reduce((max, current) => 
    current.amount > max.amount ? current : max, 
    categoryBreakdown[0] || null
  );

  const recentExpenses = expenses
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  return {
    totalExpenses,
    monthlyTotal,
    dailyAverage,
    topCategory,
    recentExpenses,
    monthlyTrend,
  };
};
