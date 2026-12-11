export const bhkOptions = ['1 BHK', '2 BHK', '3 BHK', '4 BHK', '5 BHK'] as const
export const plotTypeOptions = ['Corner Plot', 'Middle Plot'] as const
export const structureTypeOptions = ['Single Floor', 'Duplex', 'Multi-Floor'] as const
export const usageTypeOptions = [
  'Residential',
  'Commercial',
  'Commercial + Residential',
  'Farm House',
  'Weight Bridge',
  'Commercial Complex',
] as const
export const workTypeOptions = ['3D', '2D'] as const
export const styleOptions = [
  'Modern',
  'Contemporary',
  'Traditional Indian',
  'Colonial',
  'Minimalist',
] as const
export const lightingOptions = ['Daylight', 'Dusk / Golden Hour', 'Night'] as const
export const floorsOptions = ['1 Floor', '2 Floor', '3 Floor', '4 Floor', '5+ Floor'] as const
export const sqftRangeOptions = [
  'Under 1000 sqft',
  '1000-2000 sqft',
  '2000-3000 sqft',
  '3000-4000 sqft',
  '4000-5000 sqft',
  '5000-7500 sqft',
  '7500-10000 sqft',
  '10000+ sqft',
] as const
export const viewTypeOptions = ['Exterior', 'Interior'] as const

export interface DesignTags {
  bhk?: string
  plotType?: string
  plotSize?: string
  structureType?: string
  usageType?: string
  workType: string
  floors?: string
  sqftRange?: string
  viewType?: string
}
