import { useState, type FormEvent } from 'react'
import Modal from './Modal'
import StarRating from './StarRating'
import CustomerPicker from './CustomerPicker'
import type { Customer } from '../lib/customers'

interface RatingModalProps {
  subjectName: string
  customers: Customer[]
  onClose: () => void
  onSave: (data: { customerId?: string; rating: number; review?: string }) => void
}

// Shared by Artists and Material Vendors — same "rate after a project" flow
// for either kind of directory entry.
export default function RatingModal({ subjectName, customers, onClose, onSave }: RatingModalProps) {
  const [customerId, setCustomerId] = useState('')
  const [rating, setRating] = useState(0)
  const [review, setReview] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!rating) {
      setError('Please pick a star rating.')
      return
    }
    onSave({ customerId: customerId || undefined, rating, review: review.trim() || undefined })
  }

  return (
    <Modal title={`Rate ${subjectName}`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Which project? (optional)</span>
          <CustomerPicker customers={customers} value={customerId} onChange={setCustomerId} optional />
        </div>

        <div>
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Rating</span>
          <StarRating value={rating} onChange={setRating} size={24} />
        </div>

        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Review (optional)</span>
          <input value={review} onChange={(e) => setReview(e.target.value)} className="input" placeholder="How was the work?" />
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300">
            Cancel
          </button>
          <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
            Submit Rating
          </button>
        </div>
      </form>
    </Modal>
  )
}
