import { useState } from 'react'
import CrawlerForm from './components/CrawlerForm'
import ResultsTable from './components/ResultsTable'
import ExportButton from './components/ExportButton'

function App() {
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [selectedViewport, setSelectedViewport] = useState('all')

  const handleCrawl = async (url, options) => {
    setLoading(true)
    setError(null)
    setResults(null)

    try {
      const response = await fetch('/api/crawl', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url, options }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to crawl website')
      }

      const data = await response.json()
      setResults(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <header className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Imaginer</h1>
          <p className="text-gray-600">Website Image Crawler with Multi-Page Viewport Analysis</p>
        </header>

        <CrawlerForm onCrawl={handleCrawl} loading={loading} />

        {error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {loading && (
          <div className="mt-8 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Crawling website and analyzing images...</p>
          </div>
        )}

        {results && !loading && (
          <div className="mt-8">
            <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-2">Results</h2>
                  <p className="text-sm text-gray-600">
                    Found {results.totalImages} unique images across {results.totalPages} pages
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Starting URL: <span className="font-medium">{results.startUrl}</span>
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Crawled at: {new Date(results.crawledAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Filter by Viewport
                    </label>
                    <select
                      value={selectedViewport}
                      onChange={(e) => setSelectedViewport(e.target.value)}
                      className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="all">All Viewports</option>
                      <option value="mobile">Mobile (375px)</option>
                      <option value="tablet">Tablet (768px)</option>
                      <option value="desktop">Desktop (1920px)</option>
                    </select>
                  </div>
                  <div className="self-end">
                    <ExportButton pages={results.pages} selectedViewport={selectedViewport} />
                  </div>
                </div>
              </div>
            </div>

            <ResultsTable pages={results.pages} selectedViewport={selectedViewport} />
          </div>
        )}
      </div>
    </div>
  )
}

export default App
