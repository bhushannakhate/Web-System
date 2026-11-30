import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import './integrated.css'
import { AuthProvider } from './auth/AuthContext'
import { initializeAnalytics } from './services/analytics'

initializeAnalytics()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </StrictMode>,
)
// Boots the React application and mounts it into the page's root element.
