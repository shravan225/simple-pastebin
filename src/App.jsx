import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Clipboard, Clock, Shield, Sparkles, Zap, Globe, Eye, EyeOff } from 'lucide-react';
import CreatePaste from './components/CreatePaste';
import ViewPaste from './components/ViewPaste';
import PasteHistory from './components/PasteHistory';
import './App.css';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50/30 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-colors">
        <Toaster 
          position="top-right"
          toastOptions={{
            style: {
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              borderRadius: '12px',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            },
          }}
        />
        
        {/* Animated Background Elements */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        </div>

        <header className="relative bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl shadow-lg border-b border-gray-200/50 dark:border-gray-700/50">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl shadow-lg">
                  <Sparkles className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    <Link to="/" className="hover:opacity-90 transition-opacity">
                      MagicPaste
                    </Link>
                  </h1>
                  <p className="text-gray-600 dark:text-gray-300 text-sm flex items-center gap-1">
                    <Shield className="h-3 w-3" />
                    Secure & encrypted paste sharing
                  </p>
                </div>
              </div>
              
              <nav className="flex items-center space-x-6">
                <Link 
                  to="/" 
                  className="flex items-center space-x-2 text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors group"
                >
                  <Zap className="h-4 w-4 group-hover:animate-pulse" />
                  <span className="font-medium">New Paste</span>
                </Link>
                <Link 
                  to="/history" 
                  className="flex items-center space-x-2 text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors group"
                >
                  <Clock className="h-4 w-4 group-hover:rotate-12 transition-transform" />
                  <span className="font-medium">History</span>
                </Link>
              </nav>
            </div>
          </div>
        </header>

        <main className="relative container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<CreatePaste />} />
            <Route path="/:id" element={<ViewPaste />} />
            <Route path="/history" element={<PasteHistory />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>

        <footer className="relative mt-20 py-8 text-center border-t border-gray-200/50 dark:border-gray-700/50 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
          <div className="container mx-auto px-4">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center space-x-2">
                <div className="p-1.5 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg">
                  <Shield className="h-4 w-4 text-white" />
                </div>
                <p className="text-gray-700 dark:text-gray-300 font-medium">
                  Your data is encrypted and secure
                </p>
              </div>
              
              <div className="flex items-center space-x-6">
                <a href="#" className="text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-sm">
                  Privacy Policy
                </a>
                <a href="#" className="text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-sm">
                  Terms of Service
                </a>
                <a href="#" className="text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-sm">
                  Contact
                </a>
              </div>
            </div>
            
            <div className="mt-6 pt-6 border-t border-gray-300/30 dark:border-gray-700/30">
              <p className="text-gray-500 dark:text-gray-400 text-sm">
                MagicPaste &copy; {new Date().getFullYear()} • Text expires based on your chosen settings
              </p>
            </div>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;
