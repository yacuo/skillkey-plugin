/** 侧边栏图标：单色 currentColor，和宿主其他导航图标同一视觉重量。 */

interface SidebarIconProps {
  size?: number
  active?: boolean
}

export function SidebarIcon({ size = 16 }: SidebarIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="8.4" cy="15.6" r="3.6" />
      <path d="M11 13 20 4" />
      <path d="m16.9 7.1 2.4 2.4" />
      <path d="m14.3 9.7 2.4 2.4" />
    </svg>
  )
}
