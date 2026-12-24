import { useMemo, useState } from 'react'
import DashboardShell from '../components/DashboardShell'
import DataTable, { type DataTableColumn } from '../components/DataTable'
import StarRating from '../components/StarRating'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import ArtistFormModal from '../components/ArtistFormModal'
import RatingModal from '../components/RatingModal'
import { useAuth } from '../context/AuthContext'
import { useFirm } from '../context/FirmContext'
import {
  listArtists,
  getArtist,
  createArtist,
  updateArtist,
  deleteArtist,
  createArtistRating,
  listArtistExpertiseNames,
  type Artist,
  type ArtistDetail,
} from '../lib/artists'
import { listCustomers, listAreaNames, type Customer } from '../lib/customers'
import { suggestedArtistExpertise } from '../data/artistExpertise'
import { useAsyncData } from '../lib/useAsyncData'

export default function Artists() {
  const { user } = useAuth()
  const { firm } = useFirm()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Artist | null>(null)
  const [detailId, setDetailId] = useState<string | null>(null)
  const [showRatingFor, setShowRatingFor] = useState<Artist | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const { data: artists, loading, reload } = useAsyncData<Artist[]>(() => listArtists(), [], [])
  const { data: usedExpertise } = useAsyncData<string[]>(() => listArtistExpertiseNames(), [], [])
  const expertiseOptions = useMemo(
    () => [...new Set([...suggestedArtistExpertise, ...usedExpertise])].sort((a, b) => a.localeCompare(b)),
    [usedExpertise],
  )

  const { data: customers } = useAsyncData<Customer[]>(
    () => (firm ? listCustomers(firm.id) : Promise.resolve([])),
    [firm],
    [],
  )
  const { data: areaOptions } = useAsyncData<string[]>(() => listAreaNames(), [], [])

  const {
    data: detail,
    loading: detailLoading,
    reload: reloadDetail,
  } = useAsyncData<ArtistDetail | null>(() => (detailId ? getArtist(detailId) : Promise.resolve(null)), [detailId], null)

  async function handleCreate(data: Parameters<typeof createArtist>[0]) {
    await createArtist(data)
    setShowForm(false)
    reload()
  }

  async function handleUpdate(id: string, data: Partial<Parameters<typeof createArtist>[0]>) {
    await updateArtist(id, data)
    setEditing(null)
    reload()
    if (detailId === id) reloadDetail()
  }

  async function handleRate(artist: Artist, data: { customerId?: string; rating: number; review?: string }) {
    await createArtistRating(artist.id, { ...data, ratedBy: user?.name ?? 'Unknown' })
    setShowRatingFor(null)
    reload()
    if (detailId === artist.id) reloadDetail()
  }

  const columns: DataTableColumn<Artist>[] = useMemo(
    () => [
      { key: 'name', header: 'Name', sortValue: (a) => a.name, render: (a) => <span className="font-medium text-slate-900 dark:text-white">{a.name}</span> },
      { key: 'phone', header: 'Mobile', sortValue: (a) => a.phone, render: (a) => <span className="text-slate-600 dark:text-slate-300">{a.phone}</span> },
      {
        key: 'expertise',
        header: 'Expertise',
        sortValue: (a) => a.expertise ?? '',
        render: (a) => <span className="text-slate-600 dark:text-slate-300">{a.expertise || '—'}</span>,
      },
      {
        key: 'areas',
        header: 'Areas',
        render: (a) =>
          a.areas.length ? (
            <div className="flex flex-wrap gap-1">
              {a.areas.map((area) => (
                <span key={area} className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {area}
                </span>
              ))}
            </div>
          ) : (
            <span className="text-xs text-slate-400">—</span>
          ),
      },
      {
        key: 'experience',
        header: 'Experience',
        align: 'right',
        sortValue: (a) => a.experienceYears ?? -1,
        render: (a) => <span className="text-slate-600 dark:text-slate-300">{a.experienceYears != null ? `${a.experienceYears} yrs` : '—'}</span>,
      },
      {
        key: 'rating',
        header: 'Rating',
        sortValue: (a) => a.avgRating ?? -1,
        render: (a) =>
          a.avgRating != null ? (
            <StarRating value={a.avgRating} showNumber />
          ) : (
            <span className="text-xs text-slate-400">No ratings yet</span>
          ),
      },
      {
        key: 'actions',
        header: '',
        align: 'right',
        render: (a) => (
          <button
            onClick={(e) => {
              e.stopPropagation()
              setDeletingId(a.id)
            }}
            className="text-xs font-medium text-red-500 hover:underline"
          >
            Delete
          </button>
        ),
      },
    ],
    [],
  )

  return (
    <DashboardShell title="Admin">
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Artists</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            The 3D/2D artists, decorators and consultants your firm works with — name, contact, experience and
            expertise, plus a star rating per project.
          </p>
        </div>
        <button type="button" onClick={() => setShowForm(true)} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
          + Register Artist
        </button>
      </div>

      {loading && <p className="mt-4 text-sm text-slate-400">Loading…</p>}

      <div className="mt-4">
        <DataTable
          columns={columns}
          data={artists}
          getRowKey={(a) => a.id}
          onRowClick={(a) => setDetailId(a.id)}
          searchValue={(a) => `${a.name} ${a.phone} ${a.expertise ?? ''}`}
          searchPlaceholder="Search by name, mobile or expertise…"
          defaultSortKey="name"
          defaultSortDir="asc"
          emptyMessage="No artists registered yet."
        />
      </div>

      {showForm && (
        <ArtistFormModal expertiseOptions={expertiseOptions} areaOptions={areaOptions} onClose={() => setShowForm(false)} onSave={handleCreate} />
      )}

      {/* Rendered after the detail Modal below so that editing/rating an artist from inside its detail
          view stacks on top of it — modals share a z-index, so later in the DOM wins. */}
      {detailId && (
        <Modal title={detail?.name ?? 'Artist'} onClose={() => setDetailId(null)} wide>
          {detailLoading || !detail ? (
            <p className="text-sm text-slate-400">Loading…</p>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-xs text-slate-400">Mobile</p>
                  <p className="font-medium text-slate-900 dark:text-white">{detail.phone}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Experience</p>
                  <p className="font-medium text-slate-900 dark:text-white">{detail.experienceYears != null ? `${detail.experienceYears} years` : '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Expertise</p>
                  <p className="font-medium text-slate-900 dark:text-white">{detail.expertise || '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Address</p>
                  <p className="font-medium text-slate-900 dark:text-white">{detail.address || '—'}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-xs text-slate-400">Areas covered</p>
                  {detail.areas.length ? (
                    <div className="mt-1 flex flex-wrap gap-1">
                      {detail.areas.map((area) => (
                        <span key={area} className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {area}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="font-medium text-slate-900 dark:text-white">—</p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                {detail.avgRating != null ? (
                  <StarRating value={detail.avgRating} showNumber />
                ) : (
                  <span className="text-sm text-slate-400">No ratings yet</span>
                )}
                <span className="text-xs text-slate-400">({detail.ratingCount} rating{detail.ratingCount === 1 ? '' : 's'})</span>
                <div className="ml-auto flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowRatingFor(detail)}
                    className="rounded-md border border-indigo-300 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950 dark:text-indigo-300"
                  >
                    + Rate
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(detail)}
                    className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    Edit
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                {detail.ratings.map((r) => (
                  <div key={r.id} className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                    <div className="flex items-center justify-between">
                      <StarRating value={r.rating} />
                      <span className="text-xs text-slate-400">{new Date(r.createdAt).toLocaleDateString('en-IN')}</span>
                    </div>
                    {r.review && <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{r.review}</p>}
                    <p className="mt-1 text-xs text-slate-400">
                      {r.Customer ? `Project: ${r.Customer.name}` : 'No project linked'} · Rated by {r.ratedBy}
                    </p>
                  </div>
                ))}
                {detail.ratings.length === 0 && <p className="text-sm text-slate-400">No ratings yet.</p>}
              </div>
            </div>
          )}
        </Modal>
      )}

      {editing && (
        <ArtistFormModal
          initial={editing}
          expertiseOptions={expertiseOptions}
          areaOptions={areaOptions}
          onClose={() => setEditing(null)}
          onSave={(data) => handleUpdate(editing.id, data)}
        />
      )}

      {showRatingFor && (
        <RatingModal
          subjectName={showRatingFor.name}
          customers={customers}
          onClose={() => setShowRatingFor(null)}
          onSave={(data) => handleRate(showRatingFor, data)}
        />
      )}

      {deletingId && (
        <ConfirmDialog
          title="Delete this artist?"
          message="This removes the artist and all their ratings. This cannot be undone."
          onConfirm={async () => {
            await deleteArtist(deletingId)
            setDeletingId(null)
            if (detailId === deletingId) setDetailId(null)
            reload()
          }}
          onCancel={() => setDeletingId(null)}
        />
      )}
    </DashboardShell>
  )
}
