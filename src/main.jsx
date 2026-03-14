import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContextProvider.jsx'
import { Toaster } from 'react-hot-toast'
import { NotesProvider } from './context/NoteContextProvider.jsx'
import { GlossaryProvider } from './context/GlossaryProvider.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Toaster
      position="top-center"
      reverseOrder={false}
      gutter={8}
      containerStyle={{}}
      containerClassName=""
      toastOptions={{
        duration: 4000,
        style: {
          background: '#fff',
          color: '#333',
          padding: '14px',
          fontFamily: 'DM Sans',
          marginTop: '10px',
          borderRadius: '32px',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
          border: '1px solid #e5e7eb',
        },
      }}
    />
    <AuthProvider>
      <NotesProvider>
        <GlossaryProvider>
          <App />
        </GlossaryProvider>
      </NotesProvider>
    </AuthProvider>
  </StrictMode>,
)
