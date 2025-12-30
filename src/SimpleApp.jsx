import { useState } from 'react'
import { Toaster, toast } from 'react-hot-toast'

export default function SimpleApp() {
  const [content, setContent] = useState('')
  const [id, setId] = useState('')
  const [viewMode, setViewMode] = useState(false)
  const [viewContent, setViewContent] = useState('')

  const createPaste = () => {
    if (!content.trim()) {
      toast.error('Please enter some content')
      return
    }

    const newId = Math.random().toString(36).substring(2, 10)
    
    // Save to localStorage
    const pasteData = {
      id: newId,
      content,
      created_at: new Date().toISOString(),
      views: 0
    }
    
    const pastes = JSON.parse(localStorage.getItem('simple_pastes') || '{}')
    pastes[newId] = pasteData
    localStorage.setItem('simple_pastes', JSON.stringify(pastes))
    
    setId(newId)
    toast.success(`Paste created! ID: ${newId}`)
    setContent('')
  }

  const viewPaste = () => {
    if (!id.trim()) {
      toast.error('Please enter a paste ID')
      return
    }

    const pastes = JSON.parse(localStorage.getItem('simple_pastes') || '{}')
    const paste = pastes[id]
    
    if (!paste) {
      toast.error('Paste not found')
      return
    }

    // Update view count
    paste.views = (paste.views || 0) + 1
    pastes[id] = paste
    localStorage.setItem('simple_pastes', JSON.stringify(pastes))
    
    setViewContent(paste.content)
    setViewMode(true)
  }

  const copyUrl = () => {
    const url = `${window.location.origin}/${id}`
    navigator.clipboard.writeText(url)
    toast.success('URL copied to clipboard!')
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <Toaster />
      
      <div className="max-w-4xl mx-auto">
        <header className="bg-white shadow rounded-lg p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-800">📋 Simple Pastebin</h1>
          <p className="text-gray-600 mt-2">Create and share text snippets</p>
        </header>

        {!viewMode ? (
          <div className="bg-white shadow rounded-lg p-6 mb-6">
            <h2 className="text-xl font-bold mb-4">Create New Paste</h2>
            
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full h-64 p-4 border rounded-lg mb-4"
              placeholder="Paste your content here..."
            />
            
            <div className="flex gap-4">
              <button
                onClick={createPaste}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Create Paste
              </button>
              
              <div className="flex-1">
                <input
                  type="text"
                  value={id}
                  onChange={(e) => setId(e.target.value)}
                  className="w-full p-3 border rounded-lg"
                  placeholder="Or enter paste ID to view..."
                />
              </div>
              
              <button
                onClick={viewPaste}
                className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
              >
                View Paste
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white shadow rounded-lg p-6 mb-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Viewing Paste</h2>
              <div className="flex gap-2">
                <button
                  onClick={copyUrl}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  Copy URL
                </button>
                <button
                  onClick={() => setViewMode(false)}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                >
                  Create New
                </button>
              </div>
            </div>
            
            <pre className="bg-gray-50 p-4 rounded-lg whitespace-pre-wrap">
              {viewContent}
            </pre>
            
            <div className="mt-4 text-gray-600">
              ID: {id}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}