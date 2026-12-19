import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../index.css' // the portfolio's tokens and globals, which the case studies are written in
import './index.css'
import Home from './Home.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Home />
  </StrictMode>,
)
