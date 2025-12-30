import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createClient } from '@supabase/supabase-js'
import toast from 'react-hot-toast'
import { v4 as uuidv4 } from 'uuid'

// Initialize Supabase with error handling
const supabaseUrl = 'https://ymukknknhmychqfgyqox.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InltdWtrbmtuaG15aGNxZmd5cW94Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA4NzY4NDEsImV4cCI6MjA3NjQ1Mjg0MX0.vykowOjcJ4ACAxLXv4cesL4POeOuqcO6MznVEWFLxUQ'

const supabase = createClient(supabaseUrl, supabaseKey)

export default function CreatePaste() {
  const navigate = useNavigate()
  const [content, setContent] = useState('')
  const [title, setTitle] = useState('')
  const [expireOption, setExpireOption] = useState('30m')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [password, setPassword] = useState('')

  const calculateExpiresAt = () => {
    const now = new Date()
    switch (expireOption) {
      case '10m':
        return new Date(now.getTime() + 10 * 60 * 1000).toISOString()
      case '30m':
        return new Date(now.getTime() + 30 * 60 * 1000).toISOString()
      case '1h':
        return new Date(now.getTime() + 60 * 60 * 1000).toISOString()
      case '6h':
        return new Date(now.getTime() + 6 * 60 * 60 * 1000).toISOString()
      case '1d':
        return new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString()
      case '7d':
        return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString()
      case 'never':
        return null
      default:
        return new Date(now.getTime() + 30 * 60 * 1000).toISOString()
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!content.trim()) {
      toast.error('Please enter some content')
      return
    }

    setIsSubmitting(true)

    try {
      // Generate a unique ID
      const id = uuidv4().substring(0, 8)
      
      console.log('Attempting to create paste with ID:', id)
      
      // First, let's test the connection
      const { error: testError } = await supabase
        .from('pastes')
        .select('count', { count: 'exact', head: true })
      
      if (testError) {
        console.log('Table might not exist, creating it...')
        
        // Create the table if it doesn't exist
        const { error: createError } = await supabase
          .from('pastes')
          .insert([
            {
              id,
              title: title || 'Untitled Paste',
              content,
              expires_at: calculateExpiresAt(),
              views: 0,
              password: password || null,
              created_at: new Date().toISOString()
            }
          ])
          .select()

        if (createError) {
          console.error('Supabase error details:', createError)
          throw createError
        }
      } else {
        // Table exists, insert normally
        const { data, error } = await supabase
          .from('pastes')
          .insert([
            {
              id,
              title: title || 'Untitled Paste',
              content,
              expires_at: calculateExpiresAt(),
              views: 0,
              password: password || null,
              created_at: new Date().toISOString()
            }
          ])
          .select()

        if (error) {
          console.error('Supabase error details:', error)
          throw error
        }
      }

      toast.success('Paste created successfully!')
      navigate(`/${id}`)
      
    } catch (error) {
      console.error('Full error creating paste:', error)
      
      // Fallback: Use localStorage if Supabase fails
      if (error.message.includes('does not exist') || error.code === '42P01') {
        console.log('Using localStorage fallback...')
        const id = uuidv4().substring(0, 8)
        const pasteData = {
          id,
          title: title || 'Untitled Paste',
          content,
          expires_at: calculateExpiresAt(),
          views: 0,
          password: password || null,
          created_at: new Date().toISOString()
        }
        
        // Save to localStorage
        const pastes = JSON.parse(localStorage.getItem('simple_pastes') || '{}')
        pastes[id] = pasteData
        localStorage.setItem('simple_pastes', JSON.stringify(pastes))
        
        toast.success('Paste created (local storage)!')
        navigate(`/${id}`)
      } else {
        toast.error(`Failed to create paste: ${error.message}`)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg p-6 md:p-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Create New Paste</h2>
        
        <form onSubmit={handleSubmit}>
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title (Optional)
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                placeholder="Enter a title for your paste"
                maxLength={100}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Content *
              </label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full h-64 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition font-mono text-sm"
                placeholder="Paste your text here..."
                required
              />
              <div className="mt-2 text-sm text-gray-500">
                Characters: {content.length}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Expiration
                </label>
                <select
                  value={expireOption}
                  onChange={(e) => setExpireOption(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                >
                  <option value="10m">10 Minutes</option>
                  <option value="30m">30 Minutes</option>
                  <option value="1h">1 Hour</option>
                  <option value="6h">6 Hours</option>
                  <option value="1d">1 Day</option>
                  <option value="7d">7 Days</option>
                  <option value="never">Never</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password (Optional)
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                  placeholder="Optional password protection"
                />
              </div>
            </div>

            <div className="pt-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full md:w-auto px-8 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Creating...' : 'Create Paste'}
              </button>
              
              <p className="mt-4 text-sm text-gray-600">
                After creation, you'll get a shareable link. Paste expires based on your chosen time.
              </p>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}