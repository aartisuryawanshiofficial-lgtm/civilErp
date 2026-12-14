// Opens WhatsApp (app or web) with this text pre-filled in a new chat —
// the user still picks who to send it to. No API/business account needed.
export function whatsAppShareUrl(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`
}
