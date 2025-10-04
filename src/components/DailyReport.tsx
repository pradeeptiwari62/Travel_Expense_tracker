'use client';

import React, { useState, useMemo } from 'react';
import { useExpense } from '@/context/ExpenseContext';
import { getDailyReport } from '@/lib/storage';

export default function DailyReport() {
  const { state } = useExpense();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const dailyReport = useMemo(() => {
    return getDailyReport(selectedDate, state.expenses);
  }, [selectedDate, state.expenses]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Daily Expense Report</h1>
            <p className="text-gray-600">Track your daily spending patterns</p>
          </div>
          <div className="mt-4 sm:mt-0">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Summary Card */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg shadow-lg p-6 text-white">
        <h2 className="text-xl font-semibold mb-2">{formatDate(selectedDate)}</h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-blue-100">Total Expenses</p>
            <p className="text-3xl font-bold">{formatCurrency(dailyReport.totalAmount)}</p>
          </div>
          <div className="text-right">
            <p className="text-blue-100">Number of Transactions</p>
            <p className="text-3xl font-bold">{dailyReport.expenses.length}</p>
          </div>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Category Breakdown</h3>
        {dailyReport.categoryBreakdown.length > 0 ? (
          <div className="space-y-4">
            {dailyReport.categoryBreakdown.map((item) => (
              <div key={item.category.id} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white text-lg"
                    style={{ backgroundColor: item.category.color }}
                  >
                    {item.category.icon}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{item.category.name}</p>
                    <p className="text-sm text-gray-500">{item.count} transaction{item.count !== 1 ? 's' : ''}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">{formatCurrency(item.amount)}</p>
                  <p className="text-sm text-gray-500">{item.percentage.toFixed(1)}%</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="text-gray-400 text-6xl mb-4">📊</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No expenses for this day</h3>
            <p className="text-gray-500">Select a different date or add some expenses to see the breakdown.</p>
          </div>
        )}
      </div>

      {/* Expenses List */}
      {dailyReport.expenses.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Expense Details</h3>
          <div className="space-y-3">
            {dailyReport.expenses.map((expense) => (
              <div key={expense.id} className="flex items-center justify-between py-3 border-b border-gray-200 last:border-b-0">
                <div className="flex items-center space-x-4">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-white text-xl"
                    style={{ backgroundColor: expense.category.color }}
                  >
                    {expense.category.icon}
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">{expense.description}</h4>
                    <p className="text-sm text-gray-500">{expense.category.name}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">{formatCurrency(expense.amount)}</p>
                  <p className="text-sm text-gray-500">
                    {new Date(expense.createdAt).toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Stats */}
      {dailyReport.expenses.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <div className="text-2xl font-bold text-blue-600 mb-2">
              {formatCurrency(dailyReport.totalAmount / dailyReport.expenses.length)}
            </div>
            <p className="text-gray-600">Average per Transaction</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <div className="text-2xl font-bold text-green-600 mb-2">
              {dailyReport.categoryBreakdown.length}
            </div>
            <p className="text-gray-600">Categories Used</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <div className="text-2xl font-bold text-purple-600 mb-2">
              {dailyReport.categoryBreakdown[0]?.category.name || 'N/A'}
            </div>
            <p className="text-gray-600">Top Category</p>
          </div>
        </div>
      )}
    </div>
  );
}
