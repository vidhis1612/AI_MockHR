import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './interview-room.css'
import './InterviewResults.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
