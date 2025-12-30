import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { createClient } from '@supabase/supabase-js'
import toast from 'react-hot-toast'
import { Copy, AlertCircle, Lock, Eye, Calendar, Clock } from 'lucide-react'

const supabaseUrl = 'https://ymukknknhmychqfgyqox.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InltdWtrbmtuaG15aGNxZmd5cW94Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA4NzY4NDEsImV4cCI6MjA3NjQ1Mjg0MX0.vykowOjcJ4ACAxLXv4cesL4POeOuqcO6MznVEWFLxUQ'

const supabase = createClient(supabaseUrl, supabaseKey)

export default function ViewPaste() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [paste, setPaste] = useState(null)
  const [loading, setLoading] = useState(true)
  const [password, setPassword] = useState('')
  const [showPasswordPrompt, setShowPasswordPrompt] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchPaste()
  }, [id])

  const fetchPaste = async () => {
    setLoading(true)
    try {
      // Try Supabase first
      const { data, error } = await supabase
        .from('pastes')
        .select('*')
        .eq('id', id)
        .single()

      if (error) {
        console.log('Supabase error, checking localStorage...')
        // Check localStorage as fallback
        const pastes = JSON.parse(localStorage.getItem('simple_pastes') || '{}')
        const localPaste = pastes[id]
        
        if (localPaste) {
          // Check if expired
          if (localPaste.expires_at && new Date(localPaste.expires_at) < new Date()) {
            setError('This paste has expired')
            setLoading(false)
            return
          }

          if (localPaste.password) {
            setShowPasswordPrompt(true)
            setPaste(localPaste)
            setLoading(false)
            return
          }

          // Update view count in localStorage
          localPaste.views = (localPaste.views || 0) + 1
          pastes[id] = localPaste
          localStorage.setItem('simple_pastes', JSON.stringify(pastes))
          
          setPaste(localPaste)
          setLoading(false)
          return
        } else {
          setError('Paste not found')
          setLoading(false)
          return
        }
      }

      if (!data) {
        setError('Paste not found')
        setLoading(false)
        return
      }

      // Check if paste has expired
      if (data.expires_at && new Date(data.expires_at) < new Date()) {
        setError('This paste has expired')
        setLoading(false)
        return
      }

      // Check if password protected
      if (data.password) {
        setShowPasswordPrompt(true)
        setPaste(data)
        setLoading(false)
        return
      }

      // Increment view count
      await supabase
        .from('pastes')
        .update({ views: (data.views || 0) + 1 })
        .eq('id', id)

      setPaste(data)
      setLoading(false)
      
    } catch (error) {
      console.error('Error fetching paste:', error)
      setError('Failed to load paste')
      setLoading(false)
    }
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    
    if (password === paste.password) {
      // Increment view count
      if (paste.id) {
        // Check if it's in Supabase or localStorage
        const pastes = JSON.parse(localStorage.getItem('simple_pastes') || '{}')
        if (pastes[paste.id]) {
          // It's in localStorage
          pastes[paste.id].views = (paste.views || 0) + 1
          localStorage.setItem('simple_pastes', JSON.stringify(pastes))
        } else {
          // It's in Supabase
          await supabase
            .from('pastes')
            .update({ views: (paste.views || 0) + 1 })
            .eq('id', paste.id)
        }
      }

      setShowPasswordPrompt(false)
    } else {
      toast.error('Incorrect password')
    }
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(window.location.href)
    toast.success('Link copied to clipboard!')
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'Never'
    return new Date(dateString).toLocaleString()
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-8 text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-4">{error}</h2>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition"
          >
            Create New Paste
          </button>
        </div>
      </div>
    )
  }

  if (showPasswordPrompt) {
    return (
      <div className="max-w-md mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-8">
          <div className="flex items-center justify-center mb-6">
            <Lock className="w-12 h-12 text-gray-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Password Required</h2>
          <p className="text-gray-600 mb-6">This paste is protected by a password.</p>
          
          <form onSubmit={handlePasswordSubmit}>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg mb-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              placeholder="Enter password"
              required
            />
            <button
              type="submit"
              className="w-full py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition"
            >
              View Paste
            </button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg p-6 md:p-8 mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">{paste?.title}</h2>
            <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-600">
              <div className="flex items-center gap-1">
                <Eye className="w-4 h-4" />
                <span>{paste?.views || 0} views</span>
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                <span>Created {formatDate(paste?.created_at)}</span>
              </div>
              {paste?.expires_at && (
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  <span>Expires {formatDate(paste?.expires_at)}</span>
                </div>
              )}
            </div>
          </div>
          
          <button
            onClick={copyToClipboard}
            className="px-4 py-2 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition flex items-center gap-2"
          >
            <Copy className="w-4 h-4" />
            Copy Link
          </button>
        </div>

        <div className="mt-6">
          <pre className="bg-gray-50 p-4 rounded-lg overflow-x-auto whitespace-pre-wrap font-mono text-sm border">
            {paste?.content}
          </pre>
        </div>
      </div>

      <div className="text-center">
        <button
          onClick={() => navigate('/')}
          className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition"
        >
          Create Your Own Paste
        </button>
      </div>
    </div>
  )
}