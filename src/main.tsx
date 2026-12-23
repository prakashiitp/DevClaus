import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './devclaus.css'
import App from './components/wishes/WishboardHome'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
