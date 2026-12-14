import { useState } from 'react'
import { updateCustomer, type Customer } from '../lib/customers'
import { whatsAppShareUrl } from '../lib/whatsapp'

interface SiteLocationCardProps {
  customer: Customer
  onSaved: () => void
}

// A Google Maps bookmark for the customer's site, shared by the Visit
// detail modal and the customer page itself — set once (typically by
// whoever does the first site visit), reused everywhere after, and
// shareable to WhatsApp without needing the recipient to open the app.
export default function SiteLocationCard({ customer, onSaved }: SiteLocationCardProps) {
  const [locationInput, setLocationInput] = useState(customer.locationUrl ?? '')
  const [locationError, setLocationError] = useState('')
  const [saving, setSaving] = useState(false)

  function useCurrentLocation() {
    setLocationError('')
    if (!navigator.geolocation) {
      setLocationError('Location is not available on this device/browser.')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const url = `https://www.google.com/maps?q=${pos.coords.latitude},${pos.coords.longitude}`
        setLocationInput(url)
      },
      () => setLocationError('Could not get your current location — allow location access, or paste a Google Maps link below.'),
    )
  }

  async function handleSave() {
    if (!locationInput.trim()) return
    setSaving(true)
    try {
      await updateCustomer(customer.id, { locationUrl: locationInput.trim() })
      onSaved()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Site location</p>
      {customer.locationUrl ? (
        <div className="mt-1 flex flex-wrap items-center gap-3">
          <a href={customer.locationUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-indigo-600 hover:underline dark:text-indigo-400">
            📍 Open in Google Maps
          </a>
          <a
            href={whatsAppShareUrl(`${customer.name}'s site location: ${customer.locationUrl}`)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-emerald-600 hover:underline dark:text-emerald-400"
          >
            Share on WhatsApp
          </a>
        </div>
      ) : (
        <p className="mt-1 text-sm text-slate-400">Not bookmarked yet.</p>
      )}
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <input
          value={locationInput}
          onChange={(e) => setLocationInput(e.target.value)}
          placeholder="Paste a Google Maps link…"
          className="input min-w-[180px] flex-1 text-sm"
        />
        <button
          type="button"
          onClick={useCurrentLocation}
          className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          Use my current location
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving || !locationInput.trim()}
          className="rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {saving ? 'Saving…' : 'Bookmark'}
        </button>
      </div>
      {locationError && <p className="mt-1 text-xs text-red-600">{locationError}</p>}
    </div>
  )
}
