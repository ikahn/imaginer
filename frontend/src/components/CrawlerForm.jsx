import { useState } from 'react'

function CrawlerForm({ onCrawl, loading }) {
  const [url, setUrl] = useState('')
  const [maxPages, setMaxPages] = useState('1') // Store as string to allow empty
  const [maxPagesError, setMaxPagesError] = useState('')
  const [maxDepth, setMaxDepth] = useState(3)
  const [sameDomain, setSameDomain] = useState(true)

  const handleMaxPagesChange = (e) => {
    const value = e.target.value
    setMaxPages(value)
    
    // Clear error when user starts typing
    if (maxPagesError) {
      setMaxPagesError('')
    }
  }

  const validateMaxPages = () => {
    if (maxPages === '' || maxPages === null || maxPages === undefined) {
      setMaxPagesError('Value must be between 1-50')
      return false
    }
    
    const numValue = parseInt(maxPages)
    if (isNaN(numValue) || numValue < 1 || numValue > 50) {
      setMaxPagesError('Value must be between 1-50')
      return false
    }
    
    setMaxPagesError('')
    return true
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    // Validate maxPages before submitting
    if (!validateMaxPages()) {
      return
    }
    
    if (url.trim()) {
      onCrawl(url.trim(), {
        maxPages: parseInt(maxPages),
        maxDepth,
        sameDomain
      })
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm p-6">
      <div className="space-y-4">
        <div>
          <label htmlFor="url" className="block text-sm font-medium text-gray-700 mb-2">
            Website URL
          </label>
          <input
            type="url"
            id="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com"
            required
            disabled={loading}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
          />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="maxPages" className="block text-sm font-medium text-gray-700 mb-2">
              Max Pages
            </label>
            <input
              type="number"
              id="maxPages"
              value={maxPages}
              onChange={handleMaxPagesChange}
              onBlur={validateMaxPages}
              min="1"
              max="50"
              disabled={loading}
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 ${
                maxPagesError 
                  ? 'border-red-300 focus:ring-red-500' 
                  : 'border-gray-300'
              }`}
            />
            {maxPagesError && (
              <p className="mt-1 text-sm text-red-600">{maxPagesError}</p>
            )}
          </div>
          
          <div>
            <label htmlFor="maxDepth" className="block text-sm font-medium text-gray-700 mb-2">
              Max Depth
            </label>
            <input
              type="number"
              id="maxDepth"
              value={maxDepth}
              onChange={(e) => setMaxDepth(parseInt(e.target.value) || 3)}
              min="1"
              max="10"
              disabled={loading}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
            />
          </div>
          
          <div className="flex items-end">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={sameDomain}
                onChange={(e) => setSameDomain(e.target.checked)}
                disabled={loading}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 disabled:opacity-50"
              />
              <span className="text-sm font-medium text-gray-700">
                Same Domain Only
              </span>
            </label>
          </div>
        </div>
        
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Crawling...' : 'Crawl Website'}
          </button>
        </div>
      </div>
    </form>
  )
}

export default CrawlerForm
