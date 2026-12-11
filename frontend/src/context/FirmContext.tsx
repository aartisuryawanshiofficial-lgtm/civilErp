import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { useAuth } from './AuthContext'
import * as firmService from '../lib/firms'
import type { Firm } from '../lib/firms'

interface FirmContextValue {
  firm: Firm | null
  firms: Firm[]
  refreshFirms: () => Promise<void>
  updateCurrentFirm: (patch: Partial<Omit<Firm, 'id' | 'createdAt'>>) => Promise<Firm | undefined>
  createFirm: (data: Omit<Firm, 'id' | 'createdAt'>) => Promise<Firm>
  editFirm: (id: string, patch: Partial<Omit<Firm, 'id' | 'createdAt'>>) => Promise<Firm>
  uploadLogo: (id: string, file: File) => Promise<Firm>
  generateSiteKey: (id: string) => Promise<string>
  revokeSiteKey: (id: string) => Promise<void>
  removeFirm: (id: string) => Promise<void>
}

const FirmContext = createContext<FirmContextValue | undefined>(undefined)

export function FirmProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [firms, setFirms] = useState<Firm[]>([])

  // Role-aware: super_admin can list every firm; admin/staff can only ever
  // see their own (the backend enforces this too — this just avoids a 403
  // for admin/staff by calling the right endpoint in the first place).
  async function refreshFirms() {
    if (!user) {
      setFirms([])
      return
    }
    if (user.role === 'super_admin') {
      setFirms(await firmService.getFirms())
      return
    }
    if (user.firmId) {
      setFirms([await firmService.getFirm(user.firmId)])
    } else {
      setFirms([])
    }
  }

  useEffect(() => {
    refreshFirms()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  const firm = user?.firmId ? firms.find((f) => f.id === user.firmId) ?? null : null

  async function updateCurrentFirm(patch: Partial<Omit<Firm, 'id' | 'createdAt'>>) {
    if (!user?.firmId) return undefined
    const updated = await firmService.updateFirm(user.firmId, patch)
    await refreshFirms()
    return updated
  }

  async function createFirm(data: Omit<Firm, 'id' | 'createdAt'>) {
    const created = await firmService.createFirm(data)
    await refreshFirms()
    return created
  }

  async function editFirm(id: string, patch: Partial<Omit<Firm, 'id' | 'createdAt'>>) {
    const updated = await firmService.updateFirm(id, patch)
    await refreshFirms()
    return updated
  }

  async function uploadLogo(id: string, file: File) {
    const updated = await firmService.uploadFirmLogo(id, file)
    await refreshFirms()
    return updated
  }

  async function generateSiteKey(id: string) {
    const { siteApiKey } = await firmService.generateSiteKey(id)
    await refreshFirms()
    return siteApiKey
  }

  async function revokeSiteKey(id: string) {
    await firmService.revokeSiteKey(id)
    await refreshFirms()
  }

  async function removeFirm(id: string) {
    await firmService.deleteFirm(id)
    await refreshFirms()
  }

  return (
    <FirmContext.Provider
      value={{ firm, firms, refreshFirms, updateCurrentFirm, createFirm, editFirm, uploadLogo, generateSiteKey, revokeSiteKey, removeFirm }}
    >
      {children}
    </FirmContext.Provider>
  )
}

export function useFirm() {
  const ctx = useContext(FirmContext)
  if (!ctx) throw new Error('useFirm must be used within a FirmProvider')
  return ctx
}
