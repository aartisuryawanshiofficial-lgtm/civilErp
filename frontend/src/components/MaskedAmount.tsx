// Shown in place of a money figure a staff member hasn't been granted
// "View Payments" for — see customers.routes.ts's canViewContractValue and
// staffPermissions.ts's canViewContractDetails.
export default function MaskedAmount() {
  return (
    <span
      className="inline-flex items-center gap-1 text-slate-400"
      title="Hidden — ask your admin for payment access"
    >
      <LockIcon />
      ₹••••••
    </span>
  )
}

function LockIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  )
}
