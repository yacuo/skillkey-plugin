/**
 * SkillKey 浏览器端入口（FSD app 层）：
 * 注入样式，并把「侧边栏图标 + 中栏页面」两个 slot 接到宿主。
 */
import { SkillsIndexPage } from '../pages/skills-index'
import { SidebarIcon } from '../shared/ui/SidebarIcon'
import { injectStyles } from './styles'

export const name = 'dsh-plugin-skillkey'

/** 纯 UI 插件：只依赖宿主 slots 服务。 */
export const inject = ['slots']

interface SlotsService {
  inject(slot: string, register: () => unknown): unknown
  register(meta: Record<string, unknown>, component: unknown): unknown
}

interface ClientContext {
  slots: SlotsService
}

export function apply(ctx: ClientContext): void {
  injectStyles()

  ctx.slots.inject('sidebar.panellist', () =>
    ctx.slots.register(
      {
        name: 'sidebar.panellist',
        id: 'skillkey',
        order: 40,
        label: 'SkillKey',
      },
      SidebarIcon
    )
  )

  ctx.slots.inject('main', () =>
    ctx.slots.register(
      {
        name: 'main',
        key: 'skillkey',
      },
      SkillsIndexPage
    )
  )
}
