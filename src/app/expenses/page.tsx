import ExpenseList from "@/components/ExpenseList";

export default function ExpensesPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">All Expenses</h1>
      <ExpenseList />
    </div>
  );
}
