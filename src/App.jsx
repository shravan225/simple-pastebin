import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import CreatePaste from './CreatePaste'
import ViewPaste from './ViewPaste'

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <Toaster position="top-right" />
        
        <header className="bg-white shadow-sm border-b">
          <div className="container mx-auto px-4 py-4">
            <h1 className="text-2xl font-bold text-gray-800">
              <a href="/" className="hover:text-blue-600 transition-colors">
                📋 SimplePaste
              </a>
            </h1>
            <p className="text-gray-600 mt-1">A simple pastebin service</p>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<CreatePaste />} />
            <Route path="/:id" element={<ViewPaste />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>

        <footer className="mt-16 py-6 text-center text-gray-500 text-sm border-t">
          <div className="container mx-auto px-4">
            <p>SimplePaste &copy; {new Date().getFullYear()}</p>
            <p className="mt-1">Text expires based on your chosen settings</p>
          </div>
        </footer>
      </div>
    </Router>
  )
}

export default App