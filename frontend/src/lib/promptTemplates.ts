export interface PromptInputs {
  workType: string // '3D' | '2D'
  bhk?: string
  plotType?: string
  plotSize?: string
  structureType?: string
  usageType?: string
  style?: string
  lighting?: string
}

export type ToolId = 'chatgpt' | 'gemini' | 'claude' | 'dalle' | 'midjourney' | 'stable-diffusion' | 'other'

export const tools: { id: ToolId; label: string }[] = [
  { id: 'chatgpt', label: 'ChatGPT' },
  { id: 'gemini', label: 'Gemini' },
  { id: 'claude', label: 'Claude' },
  { id: 'dalle', label: 'DALL·E' },
  { id: 'midjourney', label: 'Midjourney' },
  { id: 'stable-diffusion', label: 'Stable Diffusion' },
  { id: 'other', label: 'Other' },
]

function base3D(inputs: PromptInputs): string {
  const parts = [
    `Photorealistic 3D architectural exterior elevation rendering of a`,
    ` ${inputs.structureType ? inputs.structureType.toLowerCase() : 'multi-floor'}`,
    ` ${inputs.usageType ? `${inputs.usageType.toLowerCase()} building` : 'residential building'}`,
    inputs.bhk ? `, ${inputs.bhk} layout` : '',
    inputs.plotType ? `, on a ${inputs.plotType.toLowerCase()}` : '',
    inputs.plotSize ? ` of size ${inputs.plotSize}` : '',
    inputs.style ? `, ${inputs.style.toLowerCase()} architectural style` : ', modern architectural style',
    `, textured facade finish, landscaped front yard, clear sky`,
    inputs.lighting ? `, ${inputs.lighting.toLowerCase()} lighting` : ', daylight lighting',
    `, camera at eye-level front 3/4 angle, ultra realistic, high detail, architectural visualization, 4K.`,
  ]
  return parts.join('')
}

function base2D(inputs: PromptInputs): string {
  return [
    `Clean black and white 2D architectural floor plan, top-down view, room labels, drawn to scale, standard architectural drafting style`,
    inputs.bhk ? `, ${inputs.bhk} layout` : '',
    inputs.plotSize ? ` on a ${inputs.plotSize} plot` : '',
    inputs.plotType ? `, ${inputs.plotType.toLowerCase()}` : '',
    `, walls, doors, windows and dimensions clearly marked, vector line-art style.`,
  ].join('')
}

export function composePrompt(inputs: PromptInputs, tool: ToolId): string {
  const prompt = inputs.workType === '2D' ? base2D(inputs) : base3D(inputs)

  if (tool === 'midjourney') {
    return `${prompt} --ar 16:9 --style raw --v 6`
  }
  if (tool === 'stable-diffusion') {
    return `${prompt}\n\nNegative prompt: blurry, cartoon, distorted, watermark, text, low quality, deformed.`
  }
  return prompt
}
