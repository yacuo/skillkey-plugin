/**
 * SkillKey DSH plugin — host half.
 *
 * 浏览器端 bundle 通过 package.json 的 `dsh.client` 声明由 client-modules 提供；
 * 宿主这一半只需要存在，让包在 Loader 里有一个条目，不挂路由、不读写磁盘。
 */

export const name = 'dsh-plugin-skillkey'

/**
 * DSH plugin entry point.
 *
 * The host half has nothing to register — all slots live in the browser bundle —
 * but the module still exports `apply(ctx)` so the Loader can mount the package
 * according to the DSH plugin contract.
 */
export function apply(ctx) {
  void ctx
}
