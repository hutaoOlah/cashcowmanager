import { defineConfig, type ConfigEnv, type UserConfig } from 'vite'
import viteReact from '@vitejs/plugin-react'
import { imagetools } from 'vite-imagetools'
import viteCompression from 'vite-plugin-compression'
import { visualizer } from 'rollup-plugin-visualizer'
import { nodePolyfills } from 'vite-plugin-node-polyfills'

import { TanStackRouterVite } from '@tanstack/router-plugin/vite'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execSync } from 'node:child_process'
import fs from 'node:fs'

// https://vitejs.dev/config/
const __dirname = dirname(fileURLToPath(import.meta.url))

const imagePresets: Record<string, string> = {
  hero: 'w=640;960;1280;1600;1920&format=avif;webp;png&as=srcset',
  banner: 'w=480;960;1440&format=avif;webp;png&as=srcset',
  card: 'w=320;640&format=webp;png&as=srcset',
  mobile: 'w=360;720;768&format=webp;png&as=srcset',
  web: 'w=1024;1160;1240;1320;1440;1560;1680;1800;1920&format=avif;webp;png&as=srcset',
}

function readGitBranch(): string | undefined {
  try {
    return execSync('git rev-parse --abbrev-ref HEAD', {
      stdio: ['ignore', 'pipe', 'ignore'],
    })
      .toString()
      .trim()
  } catch {
    return undefined
  }
}

function normalizeEnvBranch(branchRaw: string | undefined): 'main' | 'test' | 'dev' {
  const b = (branchRaw || '').trim().toLowerCase()
  if (b === 'main' || b === 'master') return 'main'
  if (b === 'test' || b.includes('test')) return 'test'
  if (b === 'dev' || b.includes('dev')) return 'dev'
  return 'main'
}

function resolveAddressesAlias(__dirnamePath: string): { envBranch: 'main' | 'test' | 'dev'; aliasPath: string } {
  const branchRaw = process.env.VITE_BRANCH || process.env.GIT_BRANCH || readGitBranch()
  const envBranch = normalizeEnvBranch(branchRaw)
  const preferred = resolve(__dirnamePath, `./src/walletContract/addresses.${envBranch}.ts`)
  const fallback = resolve(__dirnamePath, './src/walletContract/addresses.ts')
  return { envBranch, aliasPath: fs.existsSync(preferred) ? preferred : fallback }
}

export default defineConfig((_env: ConfigEnv): UserConfig => {
  const { envBranch, aliasPath } = resolveAddressesAlias(__dirname)
  const analyze = process.env.ANALYZE === 'true'

  return {
    plugins: [
      nodePolyfills({
        include: ['buffer'],
        globals: {
          Buffer: true,
          global: true,
        },
      }),
      TanStackRouterVite({ autoCodeSplitting: true }),
      viteReact(),
      imagetools({
        // 只处理位图资源，避免 svg import 变成源码字符串导致 <img src> 不显示
        include: ['**/*.{png,jpg,jpeg,webp,avif,gif}'],
        defaultDirectives: (url) => {
          for (const [preset, directives] of Object.entries(imagePresets)) {
            if (url.searchParams.has(preset)) {
              return new URLSearchParams(directives)
            }
          }
          return new URLSearchParams()
        },
      }),
      viteCompression({
        verbose: true,
        disable: false,
        threshold: 10240,
        algorithm: 'gzip',
        ext: '.gz',
      }),
      analyze &&
        visualizer({
          filename: 'dist/stats.html',
          open: true,
          gzipSize: true,
          brotliSize: true,
          template: 'treemap',
        }),
    ],
    resolve: {
      alias: {
        '@': resolve(__dirname, './src'),
        '@thridPart': resolve(__dirname, './thridPart'),
        // 根据 git 分支(main/test/dev)自动指向不同的地址配置文件
        '@addresses': aliasPath,
        // @onekeyfe/hd-core 与 @metamask/utils 依赖 lodash 但未声明，需显式解析避免打包后出现裸 import
        lodash: resolve(__dirname, 'node_modules/lodash/lodash.js'),
        buffer: resolve(__dirname, 'node_modules/buffer/index.js'),
      },
      dedupe: ['react', 'react-dom', 'lodash', 'buffer'],
    },
    define: {
      __ADDRESSES_ENV_BRANCH__: JSON.stringify(envBranch),
    },
    server: {
      host: '0.0.0.0',
    },
    build: {
      chunkSizeWarningLimit: 1000,
      target: 'es2020',
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('vite/preload-helper')) {
              return 'preload-helper'
            }
            if (id.includes('node_modules')) {
              if (id.includes('@reown/') || id.includes('@web3modal')) {
                return 'reown-appkit'
              }
              if (id.includes('@walletconnect')) {
                if (id.includes('ethereum-provider')) return 'walletconnect-eth'
                if (id.includes('universal-provider')) return 'walletconnect-universal'
                return 'walletconnect-core'
              }
              if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) {
                return 'react-vendor'
              }
              if (id.includes('wagmi') || id.includes('@wagmi') || id.includes('abitype')) {
                return 'wagmi-core'
              }
              if (id.includes('@tanstack/react-query')) {
                return 'tanstack-query'
              }
              if (id.includes('@tanstack/react-router')) {
                return 'tanstack-router'
              }
              if (id.includes('@tanstack')) {
                return 'tanstack-others'
              }
              if (id.includes('@phosphor-icons')) {
                return 'icons-vendor'
              }
              if (id.includes('framer-motion') || id.includes('motion')) {
                return 'motion-vendor'
              }
              if (id.includes('recharts')) {
                return 'recharts-vendor'
              }
              if (id.includes('i18next')) {
                return 'i18n-vendor'
              }
              if (id.includes('date-fns')) {
                return 'date-fns-vendor'
              }
              if (id.includes('axios') || id.includes('dayjs') || id.includes('bignumber.js')) {
                return 'utils-vendor'
              }
              if (id.includes('swiper')) {
                return 'swiper-vendor'
              }
              if (id.includes('@solana') || id.includes('@metamask')) {
                return 'wallet-extra-vendor'
              }
              if (id.includes('/lodash/') || id.endsWith('/lodash.js')) {
                return 'vendor'
              }
              // @onekeyfe 单独拆包会与 react-vendor/vendor 形成循环依赖，导致 React.createContext 报错
              // 默认归类到 vendor
              return 'vendor'
            }
          },
        },
      },
      minify: 'terser',
      terserOptions: {
        compress: {
          drop_console: true,
          drop_debugger: true,
        },
      },
    },
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'lodash',
        'buffer',
        '@reown/appkit',
        'wagmi',
        'viem',
        '@onekeyfe/hd-common-connect-sdk',
        '@onekeyfe/hd-core',
        '@onekeyfe/hd-shared',
      ],
    },
  }
})