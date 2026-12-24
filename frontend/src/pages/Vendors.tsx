import { useMemo, useState } from 'react'
import DashboardShell from '../components/DashboardShell'
import DataTable, { type DataTableColumn } from '../components/DataTable'
import StarRating from '../components/StarRating'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import VendorFormModal from '../components/VendorFormModal'
import RatingModal from '../components/RatingModal'
import MaterialFormModal from '../components/MaterialFormModal'
import { useAuth } from '../context/AuthContext'
import { useFirm } from '../context/FirmContext'
import {
  listVendors,
  getVendor,
  createVendor,
  updateVendor,
  deleteVendor,
  createVendorRating,
  listVendorCategoryNames,
  addVendorMaterial,
  updateVendorMaterial,
  deleteVendorMaterial,
  type MaterialInput,
  type MaterialVendor,
  type VendorDetail,
  type VendorMaterial,
} from '../lib/vendors'
import { listCustomers, type Customer } from '../lib/customers'
import { suggestedVendorCategories } from '../data/vendorCategories'
import { useAsyncData } from '../lib/useAsyncData'

export default function Vendors() {
  const { user } = useAuth()
  const { firm } = useFirm()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<MaterialVendor | null>(null)
  const [detailId, setDetailId] = useState<string | null>(null)
  const [showRatingFor, setShowRatingFor] = useState<MaterialVendor | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  // null = closed; { material: null } = adding a new one; otherwise editing that material.
  const [materialForm, setMaterialForm] = useState<{ material: VendorMaterial | null } | null>(null)
  const [deletingMaterial, setDeletingMaterial] = useState<VendorMaterial | null>(null)

  const { data: vendors, loading, reload } = useAsyncData<MaterialVendor[]>(() => listVendors(), [], [])
  const { data: usedCategories } = useAsyncData<string[]>(() => listVendorCategoryNames(), [], [])
  const categoryOptions = useMemo(
    () => [...new Set([...suggestedVendorCategories, ...usedCategories])].sort((a, b) => a.localeCompare(b)),
    [usedCategories],
  )

  const { data: customers } = useAsyncData<Customer[]>(
    () => (firm ? listCustomers(firm.id) : Promise.resolve([])),
    [firm],
    [],
  )

  const {
    data: detail,
    loading: detailLoading,
    reload: reloadDetail,
  } = useAsyncData<VendorDetail | null>(() => (detailId ? getVendor(detailId) : Promise.resolve(null)), [detailId], null)

  async function handleCreate(data: Parameters<typeof createVendor>[0]) {
    await createVendor(data)
    setShowForm(false)
    reload()
  }

  async function handleUpdate(id: string, data: Partial<Parameters<typeof createVendor>[0]>) {
    await updateVendor(id, data)
    setEditing(null)
    reload()
    if (detailId === id) reloadDetail()
  }

  async function handleRate(vendor: MaterialVendor, data: { customerId?: string; rating: number; review?: string }) {
    await createVendorRating(vendor.id, { ...data, ratedBy: user?.name ?? 'Unknown' })
    setShowRatingFor(null)
    reload()
    if (detailId === vendor.id) reloadDetail()
  }

  async function handleSaveMaterial(data: MaterialInput) {
    if (!detailId || !materialForm) return
    if (materialForm.material) await updateVendorMaterial(detailId, materialForm.material.id, data)
    else await addVendorMaterial(detailId, data)
    setMaterialForm(null)
    reload()
    reloadDetail()
  }

  const materialColumns: DataTableColumn<VendorMaterial>[] = useMemo(
    () => [
      {
        key: 'materialName',
        header: 'Material',
        sortValue: (m) => m.materialName,
        render: (m) => <span className="font-medium text-slate-900 dark:text-white">{m.materialName}</span>,
      },
      {
        key: 'quality',
        header: 'Quality',
        sortValue: (m) => m.quality ?? '',
        render: (m) => <span className="text-slate-600 dark:text-slate-300">{m.quality || '—'}</span>,
      },
      {
        key: 'price',
        header: 'Price',
        align: 'right',
        sortValue: (m) => (m.price != null ? Number(m.price) : -1),
        render: (m) => <span className="text-slate-600 dark:text-slate-300">{m.price != null ? `₹${Number(m.price).toLocaleString('en-IN')}` : '—'}</span>,
      },
      {
        key: 'unit',
        header: 'Unit',
        sortValue: (m) => m.unit ?? '',
        render: (m) => <span className="text-slate-600 dark:text-slate-300">{m.unit || '—'}</span>,
      },
      {
        key: 'supplyType',
        header: 'Supply type',
        sortValue: (m) => m.supplyType ?? '',
        render: (m) => <span className="text-slate-600 dark:text-slate-300">{m.supplyType || '—'}</span>,
      },
      {
        key: 'actions',
        header: '',
        align: 'right',
        render: (m) => (
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setMaterialForm({ material: m })} className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400">
              Edit
            </button>
            <button type="button" onClick={() => setDeletingMaterial(m)} className="text-xs font-medium text-red-500 hover:underline">
              Delete
            </button>
          </div>
        ),
      },
    ],
    [],
  )

  const columns: DataTableColumn<MaterialVendor>[] = useMemo(
    () => [
      { key: 'name', header: 'Name', sortValue: (v) => v.name, render: (v) => <span className="font-medium text-slate-900 dark:text-white">{v.name}</span> },
      { key: 'phone', header: 'Mobile', sortValue: (v) => v.phone, render: (v) => <span className="text-slate-600 dark:text-slate-300">{v.phone}</span> },
      {
        key: 'categories',
        header: 'Categories',
        render: (v) =>
          v.categories.length ? (
            <div className="flex flex-wrap gap-1">
              {v.categories.map((c) => (
                <span key={c} className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">
                  {c}
                </span>
              ))}
            </div>
          ) : (
            <span className="text-xs text-slate-400">—</span>
          ),
      },
      {
        key: 'materials',
        header: 'Materials',
        render: (v) =>
          v.materials.length ? (
            <div className="flex flex-wrap gap-1">
              {v.materials.slice(0, 3).map((m) => (
                <span key={m.id} className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {m.materialName}
                </span>
              ))}
              {v.materials.length > 3 && <span className="text-xs text-slate-400">+{v.materials.length - 3} more</span>}
            </div>
          ) : (
            <span className="text-xs text-slate-400">—</span>
          ),
      },
      {
        key: 'rating',
        header: 'Rating',
        sortValue: (v) => v.avgRating ?? -1,
        render: (v) =>
          v.avgRating != null ? (
            <StarRating value={v.avgRating} showNumber />
          ) : (
            <span className="text-xs text-slate-400">No ratings yet</span>
          ),
      },
      {
        key: 'actions',
        header: '',
        align: 'right',
        render: (v) => (
          <button
            onClick={(e) => {
              e.stopPropagation()
              setDeletingId(v.id)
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
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Material Vendors</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Building-material suppliers your firm works with — contact details, the materials they supply with
            quality and price, plus a star rating per project.
          </p>
        </div>
        <button type="button" onClick={() => setShowForm(true)} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
          + Register Vendor
        </button>
      </div>

      {loading && <p className="mt-4 text-sm text-slate-400">Loading…</p>}

      <div className="mt-4">
        <DataTable
          columns={columns}
          data={vendors}
          getRowKey={(v) => v.id}
          onRowClick={(v) => setDetailId(v.id)}
          searchValue={(v) => `${v.name} ${v.phone} ${v.categories.join(' ')} ${v.materials.map((m) => m.materialName).join(' ')}`}
          searchPlaceholder="Search by name, mobile, category or material…"
          defaultSortKey="name"
          defaultSortDir="asc"
          emptyMessage="No material vendors registered yet."
        />
      </div>

      {showForm && <VendorFormModal categoryOptions={categoryOptions} onClose={() => setShowForm(false)} onSave={handleCreate} />}

      {/* Rendered after the detail Modal below so that editing/rating a vendor from inside its detail
          view stacks on top of it — modals share a z-index, so later in the DOM wins. */}
      {detailId && (
        <Modal title={detail?.name ?? 'Vendor'} onClose={() => setDetailId(null)} wide>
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
                  <p className="text-xs text-slate-400">Address</p>
                  <p className="font-medium text-slate-900 dark:text-white">{detail.address || '—'}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-xs text-slate-400">Categories</p>
                  {detail.categories.length ? (
                    <div className="mt-1 flex flex-wrap gap-1">
                      {detail.categories.map((c) => (
                        <span key={c} className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">
                          {c}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="font-medium text-slate-900 dark:text-white">—</p>
                  )}
                </div>
                <div className="col-span-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-slate-400">Materials supplied</p>
                    <button
                      type="button"
                      onClick={() => setMaterialForm({ material: null })}
                      className="rounded-md border border-indigo-300 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950 dark:text-indigo-300"
                    >
                      + Add material
                    </button>
                  </div>
                  {detail.materials.length ? (
                    <div className="mt-1">
                      <DataTable
                        columns={materialColumns}
                        data={detail.materials}
                        getRowKey={(m) => m.id}
                        searchValue={(m) => `${m.materialName} ${m.quality ?? ''}`}
                        searchPlaceholder="Search materials…"
                        defaultSortKey="materialName"
                        defaultSortDir="asc"
                        pageSize={5}
                      />
                    </div>
                  ) : (
                    <p className="mt-1 text-sm text-slate-400">No materials yet. Use “+ Add material” to add one.</p>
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
        <VendorFormModal initial={editing} categoryOptions={categoryOptions} onClose={() => setEditing(null)} onSave={(data) => handleUpdate(editing.id, data)} />
      )}

      {materialForm && detail && (
        <MaterialFormModal
          key={materialForm.material?.id ?? 'new'}
          vendorName={detail.name}
          initial={materialForm.material}
          onClose={() => setMaterialForm(null)}
          onSave={handleSaveMaterial}
        />
      )}

      {deletingMaterial && detailId && (
        <ConfirmDialog
          title={`Delete "${deletingMaterial.materialName}"?`}
          message="This removes the material from this vendor. This cannot be undone."
          onConfirm={async () => {
            await deleteVendorMaterial(detailId, deletingMaterial.id)
            setDeletingMaterial(null)
            reload()
            reloadDetail()
          }}
          onCancel={() => setDeletingMaterial(null)}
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
          title="Delete this vendor?"
          message="This removes the vendor, their materials and all ratings. This cannot be undone."
          onConfirm={async () => {
            await deleteVendor(deletingId)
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
