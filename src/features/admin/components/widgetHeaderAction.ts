// Small actions in an admin widget's header bar (add, refresh, edit, save,
// cancel). The icons stay 14px, but the button is a 32px hit area: the bare
// icons were 14x14 and sat 8px apart, under WCAG 2.5.8's 24px minimum.
// -my-1.5 keeps the header bar at its previous height.
const BASE =
  'inline-flex items-center justify-center gap-1 min-h-8 min-w-8 px-2 -my-1.5 rounded-md text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue/50 disabled:opacity-40 disabled:pointer-events-none';

export const headerAction = {
  neutral: `${BASE} text-gray-500 hover:text-brand-blue-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-brand-blue-300 dark:hover:bg-gray-700`,
  primary: `${BASE} text-brand-blue-600 hover:bg-brand-blue-50 dark:text-brand-blue-400 dark:hover:bg-brand-blue-900/30`,
  confirm: `${BASE} text-green-600 hover:bg-green-50 dark:text-green-400 dark:hover:bg-green-900/30`,
  dismiss: `${BASE} text-gray-500 hover:text-red-600 hover:bg-red-50 dark:text-gray-400 dark:hover:text-red-400 dark:hover:bg-red-900/20`,
} as const;
