import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { GameProvider } from './contexts/GameContext.tsx'
import { NotificationProvider } from './contexts/NotificationContext.tsx'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <NotificationProvider>
      <GameProvider>
        <App />
      </GameProvider>
    </NotificationProvider>
  </React.StrictMode>,
)
