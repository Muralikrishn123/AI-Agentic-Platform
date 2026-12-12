import './demo/setup.js'
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import DemoBadge from './demo/DemoBadge.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <DemoBadge />
  </React.StrictMode>,
)
