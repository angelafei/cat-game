import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { GameProvider } from './useGameStore.jsx'
import App from './App'
import './styles/theme.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <GameProvider>   {/* 包在最外層，所有子元件共用同一份狀態 */}
      <App />
    </GameProvider>
  </StrictMode>
)