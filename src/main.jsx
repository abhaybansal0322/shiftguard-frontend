import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap-icons/font/bootstrap-icons.min.css'
import './theme.css'
import WelcomePage from './pages/WelcomePage.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <WelcomePage />
  </StrictMode>,
)
