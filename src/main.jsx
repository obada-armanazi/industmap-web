// main.jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import { Provider } from 'react-redux'
import { store } from './store'
import App from './App'
import { AiSettingsProvider } from './hooks/useAiSettings'
import './index.css'
import './styles/ai-theme.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <Provider store={store}>
    <AiSettingsProvider>
      <App />
    </AiSettingsProvider>
  </Provider>
)