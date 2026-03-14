import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContextProvider.jsx'
import { Toaster } from 'react-hot-toast'
import { NotesProvider } from './context/NoteContextProvider.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Toaster
      position="top-center"
      reverseOrder={false}
      gutter={8}
      toastOptions={{
        duration: 4000,
        style: {
          background: 'var(--bubble-bg)',
          color: 'var(--text-primary)',
          padding: '14px',
          fontFamily: 'Inter, sans-serif',
          fontSize: '14px',
          marginTop: '10px',
          borderRadius: '32px',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
          border: '1px solid var(--border)',
        },
      }}
    />
    <AuthProvider>
      <NotesProvider>
        <App />
      </NotesProvider>
    </AuthProvider>
  </StrictMode>,
)
