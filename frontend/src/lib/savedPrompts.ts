import { apiDelete, apiGet, apiPatch, apiPost } from './apiClient'
import type { PromptInputs, ToolId } from './promptTemplates'

export interface SavedPrompt {
  id: string
  firmId: string
  title: string
  promptText: string
  tool: ToolId
  inputs?: PromptInputs
  favorite: boolean
  createdAt: string
}

interface ApiSavedPrompt {
  id: string
  firmId: string
  title: string
  promptText: string
  tool: ToolId
  workType: string | null
  bhk: string | null
  plotType: string | null
  plotSize: string | null
  structureType: string | null
  usageType: string | null
  style: string | null
  lighting: string | null
  favorite: boolean
  createdAt: string
}

function fromApi(p: ApiSavedPrompt): SavedPrompt {
  const inputs: PromptInputs | undefined = p.workType
    ? {
        workType: p.workType,
        bhk: p.bhk ?? undefined,
        plotType: p.plotType ?? undefined,
        plotSize: p.plotSize ?? undefined,
        structureType: p.structureType ?? undefined,
        usageType: p.usageType ?? undefined,
        style: p.style ?? undefined,
        lighting: p.lighting ?? undefined,
      }
    : undefined

  return {
    id: p.id,
    firmId: p.firmId,
    title: p.title,
    promptText: p.promptText,
    tool: p.tool,
    favorite: p.favorite,
    createdAt: p.createdAt,
    inputs,
  }
}

export async function listSavedPrompts(_firmId: string): Promise<SavedPrompt[]> {
  const prompts = await apiGet<ApiSavedPrompt[]>('/prompts')
  return prompts.map(fromApi)
}

export interface CreateSavedPromptInput {
  firmId: string
  title: string
  promptText: string
  tool: ToolId
  inputs?: PromptInputs
  favorite: boolean
}

export async function createSavedPrompt(data: CreateSavedPromptInput): Promise<SavedPrompt> {
  const prompt = await apiPost<ApiSavedPrompt>('/prompts', {
    title: data.title,
    promptText: data.promptText,
    tool: data.tool,
    workType: data.inputs?.workType,
    bhk: data.inputs?.bhk,
    plotType: data.inputs?.plotType,
    plotSize: data.inputs?.plotSize,
    structureType: data.inputs?.structureType,
    usageType: data.inputs?.usageType,
    style: data.inputs?.style,
    lighting: data.inputs?.lighting,
  })
  return fromApi(prompt)
}

export async function updateSavedPrompt(id: string, patch: Partial<Pick<SavedPrompt, 'title' | 'favorite'>>): Promise<SavedPrompt> {
  const prompt = await apiPatch<ApiSavedPrompt>(`/prompts/${id}`, patch)
  return fromApi(prompt)
}

export function deleteSavedPrompt(id: string): Promise<void> {
  return apiDelete(`/prompts/${id}`)
}
