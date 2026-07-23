import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { I18nProvider } from './i18n/context'
import { ConfigProvider } from './i18n/config'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider>
      <ConfigProvider>
        <App />
      </ConfigProvider>
    </I18nProvider>
  </StrictMode>,
)
