import { initials } from '../lib/firms'

interface FirmLogoProps {
  name: string
  logoUrl?: string
  color: string
  size?: number
}

export default function FirmLogo({ name, logoUrl, color, size = 32 }: FirmLogoProps) {
  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={`${name} logo`}
        width={size}
        height={size}
        className="rounded-md object-cover"
        style={{ width: size, height: size }}
      />
    )
  }

  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-md font-semibold text-white"
      style={{ width: size, height: size, backgroundColor: color, fontSize: size * 0.4 }}
      aria-label={`${name} logo`}
    >
      {initials(name)}
    </div>
  )
}
