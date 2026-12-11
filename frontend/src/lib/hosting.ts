// This one build is deployed as-is to multiple domains: the ERP app (login +
// every dashboard) always lives at VITE_ERP_HOST, while each firm's public
// Portfolio page is deployed to its own custom domain — see App.tsx.
export const ERP_HOST = import.meta.env.VITE_ERP_HOST || 'erp.techyogi.in'

// Local dev (`npm run dev`) always gets the full app regardless of hostname
// — both the Portfolio page at "/" AND every ERP route — since a Vite dev
// server has no real custom domain to check anyway, and splitting them
// there would just get in the way of testing either side. The host-based
// split below only takes effect in a real production build.

// Whether the ERP's routes (login, every dashboard) should exist at all in
// this build/runtime. True in dev, or in production only on VITE_ERP_HOST.
export function erpRoutesAvailable(hostname: string = window.location.hostname): boolean {
  return import.meta.env.DEV || hostname === ERP_HOST
}

// Whether THIS is the real production ERP deployment — the one case where
// "/" should redirect to "/login" instead of showing the Portfolio page.
export function isRealErpDeployment(hostname: string = window.location.hostname): boolean {
  return !import.meta.env.DEV && hostname === ERP_HOST
}

// Absolute — used when this runtime has no "/login" route of its own (a
// production build on a firm's own domain), so "Firm Login" has to navigate
// across domains rather than through the router.
export function erpLoginUrl(): string {
  return `https://${ERP_HOST}/login`
}
