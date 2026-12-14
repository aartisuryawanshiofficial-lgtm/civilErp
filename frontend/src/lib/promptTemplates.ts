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

// Each option maps to a richer phrase (materials/mood words an AI render
// tool actually responds to) rather than just echoing the raw tag — this is
// what makes the generated prompt produce a more accurate, on-brief image
// than passing the tags straight through.
const styleDetails: Record<string, string> = {
  modern: 'clean geometric massing, large glass panels, flat or low-slope roof, flush minimal trims, neutral exterior palette with one bold accent wall',
  contemporary: 'mixed-material facade (plaster, wood-tone cladding, stone accents), cantilevered sunshades, bold accent cladding, asymmetrical massing',
  'traditional indian': 'sloped Mangalore-tile or clay-tile roof, jali (lattice) screens, arched openings, decorative cornices, warm earthy terracotta and ochre tones',
  colonial: 'symmetrical facade, pillared front porch, pitched roof with dormer windows, white or cream walls with dark wood trim',
  minimalist: 'monochrome palette, flush unornamented surfaces, hidden window frames, exposed clean concrete or white plaster finish',
}

const lightingDetails: Record<string, string> = {
  daylight: 'bright natural daylight under a clear blue sky, soft well-defined shadows',
  'dusk / golden hour': 'warm golden-hour sunlight, long soft shadows, a glowing orange-pink sky, facade and landscape lights just switching on',
  night: 'elegant night-time render, warm facade and landscape lighting glowing against a dark sky, dramatic highlights on textures',
}

function describeUsage(usageType?: string): string {
  const map: Record<string, string> = {
    residential: 'residential home',
    commercial: 'commercial building',
    'commercial + residential': 'mixed-use commercial-and-residential building',
    'farm house': 'farm house',
    'weight bridge': 'weight bridge facility building',
    'commercial complex': 'commercial complex',
  }
  return (usageType && map[usageType.toLowerCase()]) || 'residential home'
}

function describeStructure(structureType?: string): string {
  const map: Record<string, string> = {
    'single floor': 'single-storey (ground floor only)',
    duplex: 'duplex (G+1, two internal floors)',
    'multi-floor': 'multi-storey',
  }
  return (structureType && map[structureType.toLowerCase()]) || 'multi-storey'
}

function base3D(inputs: PromptInputs): string {
  const usage = describeUsage(inputs.usageType)
  const structure = describeStructure(inputs.structureType)
  const styleKey = inputs.style?.toLowerCase()
  const styleName = inputs.style ?? 'contemporary modern'
  const styleDetail = (styleKey && styleDetails[styleKey]) ?? styleDetails.contemporary
  const lightingKey = inputs.lighting?.toLowerCase()
  const lightingName = inputs.lighting ?? 'daylight'
  const lightingDetail = (lightingKey && lightingDetails[lightingKey]) ?? lightingDetails.daylight

  const sentences = [
    `Ultra-realistic photorealistic 3D architectural exterior render of a ${structure} ${usage}${
      inputs.bhk ? ` designed as a ${inputs.bhk} layout` : ''
    }, built on a${inputs.plotSize ? ` ${inputs.plotSize}` : ''} ${
      inputs.plotType ? inputs.plotType.toLowerCase() : 'plot'
    }.`,
    `${styleName} architectural style: ${styleDetail}.`,
    `Accurate real-world proportions and scale, correctly sized windows and doors, textured facade finish (plaster, stone or brick detailing as appropriate), visible main entrance door, boundary compound wall, paved driveway, and a landscaped front yard with lawn and plants.`,
    `Lighting: ${lightingDetail} (${lightingName}).`,
    `Camera: eye-level, front three-quarter angle, one-point perspective, straight unskewed vertical lines.`,
    `Render quality: photorealistic architectural visualization, sharp focus, global illumination, soft ambient occlusion, realistic material reflectance, 8K ultra-detailed, award-winning architectural photography quality.`,
    `Avoid: blurry or warped textures, distorted perspective, extra or missing floors, floating or disconnected elements, people, cars blocking the facade, text, watermark or logo.`,
  ]
  return sentences.join(' ')
}

function base2D(inputs: PromptInputs): string {
  const structure = describeStructure(inputs.structureType)
  const sentences = [
    `Professional 2D architectural floor plan drawing, straight top-down plan view, for a ${structure}${
      inputs.usageType ? ` ${inputs.usageType.toLowerCase()}` : ' residential'
    }${inputs.bhk ? ` ${inputs.bhk} layout` : ''}${
      inputs.plotSize ? `, on a ${inputs.plotSize}` : ''
    }${inputs.plotType ? ` ${inputs.plotType.toLowerCase()}` : inputs.plotSize ? ' plot' : ''}.`,
    `Clean black-and-white vector line-art, standard architectural drafting conventions, drawn accurately to scale.`,
    `Clearly label every room (bedrooms, hall/living, kitchen, bathrooms, pooja room, balcony and staircase as applicable), show wall thickness with double lines, mark door swing arcs and window openings, and note each room's dimensions in feet along the walls.`,
    `Indicate basic furniture for scale reference (bed, sofa, dining table, wardrobe), include a north-direction arrow and a highlighted main entrance door.`,
    `Render quality: precise CAD-style technical line drawing, high resolution, no shading, no color fill, no text watermark.`,
  ]
  return sentences.join(' ')
}

// Best-effort "open with this prompt pre-filled" links. None of these are
// officially documented/guaranteed by the AI vendors — they can stop working
// without notice — so callers should always also copy the prompt to the
// clipboard as a fallback the user can paste manually.
const toolUrls: Partial<Record<ToolId, (q: string) => string>> = {
  chatgpt: (q) => `https://chatgpt.com/?q=${q}`,
  gemini: (q) => `https://gemini.google.com/app?q=${q}`,
  claude: (q) => `https://claude.ai/new?q=${q}`,
  dalle: (q) => `https://chatgpt.com/?q=${q}`, // DALL·E is now reached through ChatGPT
}

export function toolUrl(tool: ToolId, prompt: string): string | null {
  const build = toolUrls[tool]
  return build ? build(encodeURIComponent(prompt)) : null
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
