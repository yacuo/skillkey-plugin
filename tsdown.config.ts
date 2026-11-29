/**
 * Browser client bundle for the SkillKey DSH plugin.
 *
 * 产物是一个闭包工厂：`window.__ModuleLoader__.load({ id, factory })`，
 * react / react/jsx-runtime 由宿主 loader 的模块表解析。
 *
 * API base 通过构建时 define 注入：
 *   SKILLKEY_API_BASE=http://127.0.0.1:7842 npm run build   # 本地联调
 *   不设置时默认 https://api.skillkey.org                    # 生产
 */
import { createRequire } from 'node:module'
import { defineConfig } from 'tsdown'

const pkg = createRequire(import.meta.url)('./package.json') as { version: string }
const id = 'dsh-plugin-skillkey'

const CLIENT_EXTERNALS = ['react', 'react/jsx-runtime']
const API_BASE = process.env.SKILLKEY_API_BASE || 'https://api.skillkey.org'

export default defineConfig({
  entry: { client: 'src/app/index.tsx' },
  outDir: 'client',
  format: 'cjs',
  platform: 'browser',
  target: 'es2022',
  dts: false,
  sourcemap: true,
  clean: false,
  deps: {
    neverBundle: [...CLIENT_EXTERNALS],
  },
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
    __PLUGIN_VERSION__: JSON.stringify(pkg.version),
    __SKILLKEY_API_BASE__: JSON.stringify(API_BASE),
  },
  outputOptions: {
    entryFileNames: 'client.js',
    banner: `window.__ModuleLoader__.load({ id: ${JSON.stringify(id)}, factory: (require) => {`,
    footer: 'return module.exports; } });',
    intro: 'var module = { exports: {} }; var exports = module.exports;',
  },
})
