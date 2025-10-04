# Monthly Expense Tracker

A comprehensive expense tracking application built with Next.js 14, TypeScript, and Tailwind CSS. Track your daily and monthly expenses with detailed analytics and reporting.

## Features

### 📊 Dashboard
- Overview of total expenses, monthly totals, and daily averages
- Monthly trend analysis
- Top spending category insights
- Recent expenses list

### 💰 Expense Management
- Add, edit, and delete expenses
- Categorize expenses with predefined categories
- Real-time expense tracking
- Form validation and error handling

### 📈 Reports & Analytics
- **Daily Reports**: Detailed daily expense breakdown with category analysis
- **Monthly Reports**: Comprehensive monthly spending patterns and trends
- Category-wise spending analysis
- Visual spending patterns and trends

### 🏷️ Expense Categories
Pre-configured categories include:
- 🍽️ Food & Dining
- 🚗 Transportation
- 🎬 Entertainment
- 🛍️ Shopping
- ⚡ Utilities
- 🏥 Healthcare
- 📚 Education
- ✈️ Travel
- 📦 Other

### 🔍 Advanced Filtering
- Filter by category, date range, and amount
- Sort expenses by date
- Search and filter functionality

## Technology Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: React Context API
- **Data Storage**: Local Storage
- **Icons**: Emoji-based category icons

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd monthly-expense-tracker
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── daily-report/      # Daily report page
│   ├── expenses/          # All expenses page
│   ├── monthly-report/    # Monthly report page
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Dashboard page
├── components/            # React components
│   ├── Dashboard.tsx      # Main dashboard
│   ├── DailyReport.tsx    # Daily report component
│   ├── ExpenseForm.tsx    # Expense form
│   ├── ExpenseList.tsx    # Expense list with filters
│   ├── MonthlyReport.tsx  # Monthly report component
│   └── Navigation.tsx     # Navigation component
├── context/               # React Context
│   └── ExpenseContext.tsx # Expense state management
├── lib/                   # Utility functions
│   └── storage.ts         # Data storage and utilities
└── types/                 # TypeScript type definitions
    └── index.ts           # Type definitions
```

## Usage

### Adding Expenses
1. Click "Add Expense" on any page
2. Fill in the expense details:
   - Amount (required)
   - Description (required)
   - Category (required)
   - Date (required)
3. Click "Add Expense" to save

### Viewing Reports
- **Dashboard**: Overview of your spending patterns
- **Daily Report**: Select any date to see detailed daily breakdown
- **Monthly Report**: Choose month/year for comprehensive monthly analysis

### Filtering Expenses
- Use the filter panel on the "All Expenses" page
- Filter by category, date range, or amount
- Clear filters to see all expenses

## Data Storage

The application uses browser's Local Storage to persist data. Your expenses and categories are stored locally on your device and will persist between sessions.

## Customization

### Adding New Categories
Categories can be added programmatically by modifying the `DEFAULT_CATEGORIES` array in `src/lib/storage.ts`.

### Styling
The application uses Tailwind CSS for styling. You can customize the appearance by modifying the Tailwind classes in the components.

## Future Enhancements

- [ ] Data export functionality (CSV, PDF)
- [ ] Budget setting and tracking
- [ ] Recurring expense management
- [ ] Data backup and restore
- [ ] Multi-currency support
- [ ] Dark mode theme
- [ ] Mobile app version

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is open source and available under the [MIT License](LICENSE).

## Support

If you encounter any issues or have questions, please open an issue on the GitHub repository.