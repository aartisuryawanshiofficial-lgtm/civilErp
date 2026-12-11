// Suggested categories only — the Expenses page's category field is free
// text (see backend/src/routes/expenses.routes.ts), so a brand new kind of
// cost can always be typed in without waiting on a code change. This list
// just pre-fills the picker with what a civil/construction site usually
// spends on.
export const suggestedExpenseCategories = [
  'Cement',
  'Sand',
  'Bricks',
  'Steel',
  'Mistari Labour',
  'Labour',
  'Salary',
  'Food',
  'Light Bill',
  'JCB',
  'Transport',
  'Other',
] as const
