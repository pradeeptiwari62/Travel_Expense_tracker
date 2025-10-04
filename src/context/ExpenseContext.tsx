'use client';

import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { Expense, ExpenseCategory, ExpenseFilters } from '@/types';
import { storage } from '@/lib/storage';

interface ExpenseState {
  expenses: Expense[];
  categories: ExpenseCategory[];
  filters: ExpenseFilters;
  loading: boolean;
}

type ExpenseAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_EXPENSES'; payload: Expense[] }
  | { type: 'ADD_EXPENSE'; payload: Expense }
  | { type: 'UPDATE_EXPENSE'; payload: Expense }
  | { type: 'DELETE_EXPENSE'; payload: string }
  | { type: 'SET_CATEGORIES'; payload: ExpenseCategory[] }
  | { type: 'ADD_CATEGORY'; payload: ExpenseCategory }
  | { type: 'SET_FILTERS'; payload: ExpenseFilters }
  | { type: 'CLEAR_FILTERS' };

const initialState: ExpenseState = {
  expenses: [],
  categories: [],
  filters: {},
  loading: true,
};

function expenseReducer(state: ExpenseState, action: ExpenseAction): ExpenseState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_EXPENSES':
      return { ...state, expenses: action.payload };
    case 'ADD_EXPENSE':
      return { ...state, expenses: [...state.expenses, action.payload] };
    case 'UPDATE_EXPENSE':
      return {
        ...state,
        expenses: state.expenses.map(expense =>
          expense.id === action.payload.id ? action.payload : expense
        ),
      };
    case 'DELETE_EXPENSE':
      return {
        ...state,
        expenses: state.expenses.filter(expense => expense.id !== action.payload),
      };
    case 'SET_CATEGORIES':
      return { ...state, categories: action.payload };
    case 'ADD_CATEGORY':
      return { ...state, categories: [...state.categories, action.payload] };
    case 'SET_FILTERS':
      return { ...state, filters: { ...state.filters, ...action.payload } };
    case 'CLEAR_FILTERS':
      return { ...state, filters: {} };
    default:
      return state;
  }
}

interface ExpenseContextType {
  state: ExpenseState;
  addExpense: (expense: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Expense>;
  updateExpense: (id: string, updates: Partial<Omit<Expense, 'id' | 'createdAt'>>) => Promise<Expense | null>;
  deleteExpense: (id: string) => Promise<boolean>;
  addCategory: (category: Omit<ExpenseCategory, 'id'>) => Promise<ExpenseCategory>;
  setFilters: (filters: ExpenseFilters) => void;
  clearFilters: () => void;
  getFilteredExpenses: () => Expense[];
}

const ExpenseContext = createContext<ExpenseContextType | undefined>(undefined);

export function ExpenseProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(expenseReducer, initialState);

  // Load data on mount
  useEffect(() => {
    const loadData = () => {
      dispatch({ type: 'SET_LOADING', payload: true });
      try {
        const expenses = storage.getExpenses();
        const categories = storage.getCategories();
        dispatch({ type: 'SET_EXPENSES', payload: expenses });
        dispatch({ type: 'SET_CATEGORIES', payload: categories });
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    };

    loadData();
  }, []);

  const addExpense = async (expenseData: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>): Promise<Expense> => {
    try {
      const newExpense = storage.addExpense(expenseData);
      dispatch({ type: 'ADD_EXPENSE', payload: newExpense });
      return newExpense;
    } catch (error) {
      console.error('Error adding expense:', error);
      throw error;
    }
  };

  const updateExpense = async (id: string, updates: Partial<Omit<Expense, 'id' | 'createdAt'>>): Promise<Expense | null> => {
    try {
      const updatedExpense = storage.updateExpense(id, updates);
      if (updatedExpense) {
        dispatch({ type: 'UPDATE_EXPENSE', payload: updatedExpense });
      }
      return updatedExpense;
    } catch (error) {
      console.error('Error updating expense:', error);
      throw error;
    }
  };

  const deleteExpense = async (id: string): Promise<boolean> => {
    try {
      const success = storage.deleteExpense(id);
      if (success) {
        dispatch({ type: 'DELETE_EXPENSE', payload: id });
      }
      return success;
    } catch (error) {
      console.error('Error deleting expense:', error);
      throw error;
    }
  };

  const addCategory = async (categoryData: Omit<ExpenseCategory, 'id'>): Promise<ExpenseCategory> => {
    try {
      const newCategory = storage.addCategory(categoryData);
      dispatch({ type: 'ADD_CATEGORY', payload: newCategory });
      return newCategory;
    } catch (error) {
      console.error('Error adding category:', error);
      throw error;
    }
  };

  const setFilters = (filters: ExpenseFilters) => {
    dispatch({ type: 'SET_FILTERS', payload: filters });
  };

  const clearFilters = () => {
    dispatch({ type: 'CLEAR_FILTERS' });
  };

  const getFilteredExpenses = (): Expense[] => {
    let filtered = state.expenses;

    if (state.filters.category) {
      filtered = filtered.filter(expense => expense.category.id === state.filters.category);
    }

    if (state.filters.startDate) {
      filtered = filtered.filter(expense => expense.date >= state.filters.startDate!);
    }

    if (state.filters.endDate) {
      filtered = filtered.filter(expense => expense.date <= state.filters.endDate!);
    }

    if (state.filters.minAmount !== undefined) {
      filtered = filtered.filter(expense => expense.amount >= state.filters.minAmount!);
    }

    if (state.filters.maxAmount !== undefined) {
      filtered = filtered.filter(expense => expense.amount <= state.filters.maxAmount!);
    }

    return filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  };

  const value: ExpenseContextType = {
    state,
    addExpense,
    updateExpense,
    deleteExpense,
    addCategory,
    setFilters,
    clearFilters,
    getFilteredExpenses,
  };

  return (
    <ExpenseContext.Provider value={value}>
      {children}
    </ExpenseContext.Provider>
  );
}

export function useExpense() {
  const context = useContext(ExpenseContext);
  if (context === undefined) {
    throw new Error('useExpense must be used within an ExpenseProvider');
  }
  return context;
}
