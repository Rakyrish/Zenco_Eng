'use client'

import { App, ConfigProvider, theme as antdTheme } from 'antd'
import { useTheme } from '@/components/shared/ThemeProvider'

/**
 * Wires antd into the admin shell.
 *
 * Two jobs:
 *  - ConfigProvider maps antd onto the existing brand palette and switches
 *    algorithm with the app's own light/dark toggle, so antd surfaces do not
 *    fight the Tailwind `dark:` classes already used throughout the dashboard.
 *  - App supplies the context that App.useApp() reads. useToast() delegates to
 *    it, so notifications must be rendered inside this boundary — which is why
 *    the layout no longer calls useToast() itself.
 */
export default function AdminAntdProvider({ children }: { children: React.ReactNode }) {
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  return (
    <ConfigProvider
      theme={{
        algorithm: isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
        token: {
          colorPrimary: '#F26C0C',
          colorInfo: '#0C094D',
          borderRadius: 12,
          fontFamily: 'inherit',
        },
      }}
    >
      <App
        notification={{ placement: 'topRight', top: 76, duration: 4 }}
        message={{ top: 76, duration: 3 }}
      >
        {children}
      </App>
    </ConfigProvider>
  )
}
