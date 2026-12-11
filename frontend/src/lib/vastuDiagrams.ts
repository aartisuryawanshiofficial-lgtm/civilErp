// Generates illustrative Vastu Shastra reference diagrams as inline SVG data
// URIs, so the tutorial page has real, crisp, zoomable images with no
// external asset/network dependency.

function pt(cx: number, cy: number, r: number, angleDeg: number): [number, number] {
  const a = (angleDeg * Math.PI) / 180
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)]
}

function wedgePath(cx: number, cy: number, r: number, startAngle: number, endAngle: number): string {
  const [x1, y1] = pt(cx, cy, r, startAngle)
  const [x2, y2] = pt(cx, cy, r, endAngle)
  const largeArc = endAngle - startAngle > 180 ? 1 : 0
  return `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`
}

function toDataUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`
}

function escapeXml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

const DIRECTIONS = [
  { abbr: 'N', angle: -90, label: 'Kubera · Water', color: '#2563eb' },
  { abbr: 'NE', angle: -45, label: 'Ishanya · Sacred', color: '#0ea5e9' },
  { abbr: 'E', angle: 0, label: 'Indra · Sun', color: '#f59e0b' },
  { abbr: 'SE', angle: 45, label: 'Agni · Fire', color: '#ef4444' },
  { abbr: 'S', angle: 90, label: 'Yama · Earth', color: '#b45309' },
  { abbr: 'SW', angle: 135, label: 'Nairutya · Earth', color: '#78350f' },
  { abbr: 'W', angle: 180, label: 'Varuna · Water', color: '#0891b2' },
  { abbr: 'NW', angle: -135, label: 'Vayu · Air', color: '#64748b' },
]

export function directionWheelDiagram(): string {
  const cx = 240
  const cy = 240
  const r = 190
  const wedges = DIRECTIONS.map((d) => {
    const path = wedgePath(cx, cy, r, d.angle - 22.5, d.angle + 22.5)
    const [lx, ly] = pt(cx, cy, r * 0.78, d.angle)
    const [sx, sy] = pt(cx, cy, r * 0.52, d.angle)
    const sublines = d.label.split(' · ')
    return `
      <path d="${path}" fill="${d.color}" fill-opacity="0.85" stroke="#0f172a" stroke-opacity="0.12" stroke-width="1.5" />
      <text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="26" font-weight="700" fill="#ffffff">${d.abbr}</text>
      <text x="${sx.toFixed(1)}" y="${(sy - 6).toFixed(1)}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" font-weight="600" fill="#ffffff" opacity="0.9">${sublines[0]}</text>
      <text x="${sx.toFixed(1)}" y="${(sy + 9).toFixed(1)}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" fill="#ffffff" opacity="0.8">${sublines[1] ?? ''}</text>
    `
  }).join('')

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 480 480">
      <rect width="480" height="480" fill="#f8fafc" />
      ${wedges}
      <circle cx="${cx}" cy="${cy}" r="56" fill="#ffffff" stroke="#cbd5e1" stroke-width="2" />
      <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" font-weight="700" fill="#1e293b">Brahmasthan</text>
      <text x="${cx}" y="${cy + 14}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" fill="#64748b">keep open</text>
      <text x="24" y="36" font-family="system-ui,sans-serif" font-size="16" font-weight="700" fill="#1e293b">The Eight Directions &amp; Elements</text>
    </svg>
  `
  return toDataUri(svg)
}

export function vastuMandalaDiagram(): string {
  const size = 480
  const margin = 56
  const grid = 9
  const cell = (size - margin * 2) / grid
  let cells = ''
  for (let row = 0; row < grid; row++) {
    for (let col = 0; col < grid; col++) {
      const isEdge = row === 0 || row === grid - 1 || col === 0 || col === grid - 1
      const isCenter = row >= 3 && row <= 5 && col >= 3 && col <= 5
      const fill = isCenter ? '#fde68a' : isEdge ? '#e0e7ff' : '#f8fafc'
      cells += `<rect x="${margin + col * cell}" y="${margin + row * cell}" width="${cell}" height="${cell}" fill="${fill}" stroke="#cbd5e1" stroke-width="1" />`
    }
  }
  const labels = [
    { text: 'NW · Vayu', x: margin + cell * 1, y: margin - 14 },
    { text: 'N · Kubera', x: size / 2, y: margin - 14 },
    { text: 'NE · Ishanya', x: size - margin - cell * 1, y: margin - 14 },
  ]
  const sideLabels = `
    <text x="${margin - 10}" y="${margin + cell}" text-anchor="end" font-family="system-ui,sans-serif" font-size="13" font-weight="600" fill="#334155">W</text>
    <text x="${size - margin + 10}" y="${margin + cell}" text-anchor="start" font-family="system-ui,sans-serif" font-size="13" font-weight="600" fill="#334155">E</text>
    <text x="${margin - 10}" y="${size - margin - cell + 5}" text-anchor="end" font-family="system-ui,sans-serif" font-size="13" font-weight="600" fill="#334155">SW</text>
    <text x="${size - margin + 10}" y="${size - margin - cell + 5}" text-anchor="start" font-family="system-ui,sans-serif" font-size="13" font-weight="600" fill="#334155">SE</text>
  `
  const topLabels = labels
    .map((l) => `<text x="${l.x}" y="${l.y}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="12" font-weight="600" fill="#334155">${l.text}</text>`)
    .join('')

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size + 40}" viewBox="0 0 ${size} ${size + 40}">
      <rect width="${size}" height="${size + 40}" fill="#ffffff" />
      <text x="24" y="36" font-family="system-ui,sans-serif" font-size="16" font-weight="700" fill="#1e293b">Vastu Purusha Mandala</text>
      <g transform="translate(0,20)">
        ${cells}
        <rect x="${margin + cell * 3}" y="${margin + cell * 3}" width="${cell * 3}" height="${cell * 3}" fill="none" stroke="#b45309" stroke-width="2.5" />
        <text x="${size / 2}" y="${margin + cell * 4.5 + 5}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" font-weight="700" fill="#92400e">Brahmasthan</text>
        ${topLabels}
        ${sideLabels}
        <text x="${margin + cell}" y="${size - margin + 24}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="12" font-weight="600" fill="#334155">SW</text>
        <text x="${size / 2}" y="${size - margin + 24}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="12" font-weight="600" fill="#334155">S</text>
        <text x="${size - margin - cell}" y="${size - margin + 24}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="12" font-weight="600" fill="#334155">SE</text>
      </g>
    </svg>
  `
  return toDataUri(svg)
}

const ZONES = [
  { row: 0, col: 0, label: 'NW', room: 'Guest Room / Garage' },
  { row: 0, col: 1, label: 'N', room: 'Living Room / Cash Locker' },
  { row: 0, col: 2, label: 'NE', room: 'Pooja Room / Water' },
  { row: 1, col: 0, label: 'W', room: 'Dining / Study' },
  { row: 1, col: 1, label: 'Center', room: 'Open Courtyard' },
  { row: 1, col: 2, label: 'E', room: 'Entrance / Living' },
  { row: 2, col: 0, label: 'SW', room: 'Master Bedroom' },
  { row: 2, col: 1, label: 'S', room: 'Staircase / Store' },
  { row: 2, col: 2, label: 'SE', room: 'Kitchen' },
]

export function roomZoneMapDiagram(): string {
  const size = 480
  const margin = 40
  const grid3 = (size - margin * 2) / 3
  const cells = ZONES.map((z) => {
    const x = margin + z.col * grid3
    const y = margin + 40 + z.row * grid3
    const fill = z.label === 'Center' ? '#eef2ff' : '#f8fafc'
    const lines = z.room.split(' / ')
    return `
      <rect x="${x}" y="${y}" width="${grid3}" height="${grid3}" fill="${fill}" stroke="#cbd5e1" stroke-width="1.5" />
      <text x="${x + 10}" y="${y + 22}" font-family="system-ui,sans-serif" font-size="12" font-weight="700" fill="#4338ca">${z.label}</text>
      <text x="${x + grid3 / 2}" y="${y + grid3 / 2 - 2}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" font-weight="600" fill="#1e293b">${escapeXml(lines[0])}</text>
      ${lines[1] ? `<text x="${x + grid3 / 2}" y="${y + grid3 / 2 + 16}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" font-weight="600" fill="#1e293b">${escapeXml(lines[1])}</text>` : ''}
    `
  }).join('')

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size + 40}" viewBox="0 0 ${size} ${size + 40}">
      <rect width="${size}" height="${size + 40}" fill="#ffffff" />
      <text x="24" y="36" font-family="system-ui,sans-serif" font-size="16" font-weight="700" fill="#1e293b">Ideal Room Placement Map</text>
      ${cells}
      <rect x="${margin}" y="${margin + 40}" width="${grid3 * 3}" height="${grid3 * 3}" fill="none" stroke="#1e293b" stroke-width="2" />
    </svg>
  `
  return toDataUri(svg)
}

export function entranceChartDiagram(): string {
  const cx = 240
  const cy = 240
  const r = 180
  const favorable = new Set(['N', 'NE', 'E', 'W'])
  const wedges = DIRECTIONS.map((d) => {
    const good = favorable.has(d.abbr)
    const path = wedgePath(cx, cy, r, d.angle - 22.5, d.angle + 22.5)
    const [lx, ly] = pt(cx, cy, r * 0.8, d.angle)
    const [mx, my] = pt(cx, cy, r * 0.52, d.angle)
    return `
      <path d="${path}" fill="${good ? '#bbf7d0' : '#fecaca'}" stroke="#ffffff" stroke-width="2" />
      <text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="22" font-weight="700" fill="${good ? '#166534' : '#991b1b'}">${d.abbr}</text>
      <text x="${mx.toFixed(1)}" y="${my.toFixed(1)}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="18" font-weight="700" fill="${good ? '#16a34a' : '#dc2626'}">${good ? '✓' : '✗'}</text>
    `
  }).join('')

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="480" height="520" viewBox="0 0 480 520">
      <rect width="480" height="520" fill="#f8fafc" />
      <text x="24" y="36" font-family="system-ui,sans-serif" font-size="16" font-weight="700" fill="#1e293b">Main Entrance — Favourable Directions</text>
      ${wedges}
      <circle cx="${cx}" cy="${cy}" r="46" fill="#ffffff" stroke="#cbd5e1" stroke-width="2" />
      <text x="${cx}" y="${cy + 5}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="12" font-weight="700" fill="#334155">House</text>
      <g font-family="system-ui,sans-serif" font-size="12">
        <rect x="150" y="475" width="14" height="14" fill="#bbf7d0" />
        <text x="170" y="486" fill="#334155">Generally favourable</text>
        <rect x="320" y="475" width="14" height="14" fill="#fecaca" />
        <text x="340" y="486" fill="#334155">Best avoided</text>
      </g>
    </svg>
  `
  return toDataUri(svg)
}

export interface VastuDiagram {
  id: string
  title: string
  src: string
}

export const vastuDiagrams: VastuDiagram[] = [
  { id: 'direction-wheel', title: 'The Eight Directions & Elements', src: directionWheelDiagram() },
  { id: 'vastu-mandala', title: 'Vastu Purusha Mandala', src: vastuMandalaDiagram() },
  { id: 'room-zone-map', title: 'Ideal Room Placement Map', src: roomZoneMapDiagram() },
  { id: 'entrance-chart', title: 'Main Entrance — Favourable Directions', src: entranceChartDiagram() },
]
