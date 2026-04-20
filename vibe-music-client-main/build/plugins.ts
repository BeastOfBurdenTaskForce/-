import vue from '@vitejs/plugin-vue'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import Icons from 'unplugin-icons/vite'
import IconsResolver from 'unplugin-icons/resolver'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'

export const createVitePlugins = (_env: Record<string, unknown>) => {
  return [
    vue(),
    AutoImport({
      imports: ['vue', 'vue-router', 'pinia'],
      dirs: [
        'src/api',
        'src/hooks',
        'src/stores/modules',
        'src/utils',
      ],
      dts: 'src/auto-import/imports.d.ts',
      eslintrc: {
        enabled: true,
        filepath: 'src/auto-import/eslintrc-auto-import.json',
      },
      vueTemplate: true,
    }),
    Components({
      dts: 'src/auto-import/components.d.ts',
      resolvers: [ElementPlusResolver(), IconsResolver({ prefix: 'icon' })],
    }),
    Icons({
      autoInstall: true,
    }),
  ]
}
