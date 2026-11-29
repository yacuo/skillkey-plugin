/** SkillKey 彩色 logo（源自 skillkey-assets/public/icon.svg），渐变 id 用 useId 防冲突。 */
import { useId } from 'react'

interface BrandLogoProps {
  size?: number
  className?: string
}

export function BrandLogo({ size = 28, className }: BrandLogoProps) {
  const raw = useId()
  const bg = `sk-bg-${raw.replace(/[^a-zA-Z0-9_-]/g, '')}`
  const glow = `sk-glow-${raw.replace(/[^a-zA-Z0-9_-]/g, '')}`

  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      role="img"
      aria-label="SkillKey"
    >
      <defs>
        <linearGradient id={bg} x1="2" y1="0.5" x2="22" y2="23.5" gradientUnits="userSpaceOnUse">
          <stop stopColor="#5C74FF" />
          <stop offset="0.6" stopColor="#3550EA" />
          <stop offset="1" stopColor="#1B2FBE" />
        </linearGradient>
        <radialGradient id={glow} cx="0.22" cy="0.12" r="0.85">
          <stop stopColor="#fff" stopOpacity="0.2" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="24" height="24" rx="5.5" fill={`url(#${bg})`} />
      <rect width="24" height="24" rx="5.5" fill={`url(#${glow})`} />
      <g fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <g transform="translate(2.55 0) skewX(-12)">
          <path d="M9.45 6.9H7.75A2.55 2.55 0 0 0 7.75 12h1.6A2.55 2.55 0 0 1 9.35 17.1H7.65" />
        </g>
        <path d="M14.75 6.6v10.8" />
        <path d="M19.05 6.8 15.4 12l3.65 5.2" />
      </g>
    </svg>
  )
}
