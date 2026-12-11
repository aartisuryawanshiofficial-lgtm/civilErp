// Suggested scope-of-work line items, grouped by section — starter lists
// only. The name field in CustomerFormModal/AgreementTab is free text, so a
// brand new item (a new construction stage, a new furniture piece) can
// always be typed in without waiting on a code change.
export const agreementSections = ['Construction', 'Interior', 'Furniture', 'Other'] as const
export type AgreementSection = (typeof agreementSections)[number]

export const suggestedAgreementItems: Record<AgreementSection, string[]> = {
  Construction: [
    'Foundation',
    'Column',
    'Beam',
    'Brick work',
    'Slab',
    'Parapet',
    'Plastering',
    'Waterproofing',
    'Painting',
    'Safety tank',
    'Water tank',
    'Water curing',
  ],
  Interior: ['Flooring', 'Plumbing', 'Wiring', 'POP (False Ceiling)', 'Glass work', 'Grill work', 'Tiles', 'Painting', 'Kitchen Platform'],
  Furniture: ['Modular Kitchen', 'Wardrobe', 'TV Unit', 'Bed', 'Dining Table', 'Sofa', 'Study Table', 'Shoe Rack'],
  Other: [],
}
