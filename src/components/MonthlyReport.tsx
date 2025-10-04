'use client';

import React, { useState, useMemo } from 'react';
import { useExpense } from '@/context/ExpenseContext';
import { getMonthlyReport } from '@/lib/storage';

export default function MonthlyReport() {
  const { state } = useExpense();
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth().toString());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const monthlyReport = useMemo(() => {
    return getMonthlyReport(selectedMonth, selectedYear, state.expenses);
  }, [selectedMonth, selectedYear, state.expenses]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  const getMonthName = (monthIndex: string) => {
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    return months[parseInt(monthIndex)];
  };

  const getDaysWithExpenses = () => {
    return monthlyReport.dailyReports.filter(day => day.totalAmount > 0);
  };

  const getSpendingTrend = () => {
    const daysWithExpenses = getDaysWithExpenses();
    if (daysWithExpenses.length < 2) return 0;
    
    const firstHalf = daysWithExpenses.slice(0, Math.floor(daysWithExpenses.length / 2));
    const secondHalf = daysWithExpenses.slice(Math.floor(daysWithExpenses.length / 2));
    
    const firstHalfAvg = firstHalf.reduce((sum, day) => sum + day.totalAmount, 0) / firstHalf.length;
    const secondHalfAvg = secondHalf.reduce((sum, day) => sum + day.totalAmount, 0) / secondHalf.length;
    
    return ((secondHalfAvg - firstHalfAvg) / firstHalfAvg) * 100;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Monthly Expense Report</h1>
            <p className="text-gray-600">Analyze your monthly spending patterns and trends</p>
          </div>
          <div className="mt-4 sm:mt-0 flex space-x-4">
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i} value={i}>
                  {new Date(0, i).toLocaleString('default', { month: 'long' })}
                </option>
              ))}
            </select>
            <input
              type="number"
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              min="2020"
              max="2030"
              className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg shadow-lg p-6 text-white">
          <h3 className="text-lg font-semibold mb-2">{getMonthName(selectedMonth)} {selectedYear}</h3>
          <p className="text-blue-100">Total Expenses</p>
          <p className="text-3xl font-bold">{formatCurrency(monthlyReport.totalAmount)}</p>
        </div>

        <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-lg shadow-lg p-6 text-white">
          <p className="text-green-100">Daily Average</p>
          <p className="text-3xl font-bold">{formatCurrency(monthlyReport.averageDailyExpense)}</p>
        </div>

        <div className="bg-gradient-to-r from-purple-600 to-purple-700 rounded-lg shadow-lg p-6 text-white">
          <p className="text-purple-100">Days with Expenses</p>
          <p className="text-3xl font-bold">{getDaysWithExpenses().length}</p>
        </div>

        <div className="bg-gradient-to-r from-orange-600 to-orange-700 rounded-lg shadow-lg p-6 text-white">
          <p className="text-orange-100">Spending Trend</p>
          <p className={`text-3xl font-bold ${getSpendingTrend() >= 0 ? 'text-red-200' : 'text-green-200'}`}>
            {getSpendingTrend() >= 0 ? '+' : ''}{getSpendingTrend().toFixed(1)}%
          </p>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Category Breakdown</h3>
        {monthlyReport.categoryBreakdown.length > 0 ? (
          <div className="space-y-4">
            {monthlyReport.categoryBreakdown
              .sort((a, b) => b.amount - a.amount)
              .map((item) => (
                <div key={item.category.id} className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div
                      className="w-12 h-12 rounded-full flex items-center justify-center text-white text-xl"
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
            <h3 className="text-lg font-medium text-gray-900 mb-2">No expenses for this month</h3>
            <p className="text-gray-500">Select a different month or add some expenses to see the breakdown.</p>
          </div>
        )}
      </div>

      {/* Daily Spending Chart */}
      {monthlyReport.dailyReports.some(day => day.totalAmount > 0) && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Daily Spending Pattern</h3>
          <div className="space-y-2">
            {monthlyReport.dailyReports
              .filter(day => day.totalAmount > 0)
              .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
              .map((day) => {
                const maxAmount = Math.max(...monthlyReport.dailyReports.map(d => d.totalAmount));
                const percentage = (day.totalAmount / maxAmount) * 100;
                
                return (
                  <div key={day.date} className="flex items-center space-x-4">
                    <div className="w-20 text-sm text-gray-600">
                      {formatDate(day.date)}
                    </div>
                    <div className="flex-1 bg-gray-200 rounded-full h-4 relative">
                      <div
                        className="bg-blue-600 h-4 rounded-full transition-all duration-300"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <div className="w-20 text-right text-sm font-medium text-gray-900">
                      {formatCurrency(day.totalAmount)}
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Monthly Insights */}
      {monthlyReport.totalAmount > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Top Spending Day</h3>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600 mb-2">
                {monthlyReport.highestExpenseDay ? formatDate(monthlyReport.highestExpenseDay) : 'N/A'}
              </div>
              <p className="text-gray-600">
                {monthlyReport.highestExpenseDay ? 
                  formatCurrency(monthlyReport.dailyReports.find(d => d.date === monthlyReport.highestExpenseDay)?.totalAmount || 0) : 
                  'No expenses'
                }
              </p>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Lowest Spending Day</h3>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600 mb-2">
                {monthlyReport.lowestExpenseDay ? formatDate(monthlyReport.lowestExpenseDay) : 'N/A'}
              </div>
              <p className="text-gray-600">
                {monthlyReport.lowestExpenseDay ? 
                  formatCurrency(monthlyReport.dailyReports.find(d => d.date === monthlyReport.lowestExpenseDay)?.totalAmount || 0) : 
                  'No expenses'
                }
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Monthly Summary */}
      {monthlyReport.totalAmount > 0 && (
        <div className="bg-gradient-to-r from-gray-800 to-gray-900 rounded-lg shadow-lg p-6 text-white">
          <h3 className="text-lg font-semibold mb-4">Monthly Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold mb-2">
                {formatCurrency(monthlyReport.totalAmount / getDaysWithExpenses().length)}
              </div>
              <p className="text-gray-300">Average per Active Day</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold mb-2">
                {monthlyReport.categoryBreakdown.length}
              </div>
              <p className="text-gray-300">Categories Used</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold mb-2">
                {monthlyReport.categoryBreakdown[0]?.category.name || 'N/A'}
              </div>
              <p className="text-gray-300">Top Category</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
