// Suggested categories only — the Office Expenses form's category field is
// free text (see backend/src/routes/officeExpenses.routes.ts), so a brand
// new kind of office cost can always be typed in without a code change.
export const suggestedOfficeExpenseCategories = [
  'Stationery & Paper',
  'Tea & Refreshments',
  'Printing',
  'Courier & Postage',
  'Equipment (Laptop/Desktop)',
  'Light Bill',
  'Fuel & Transport',
  'Internet & Phone',
  'Repairs & Maintenance',
  'Other',
] as const
