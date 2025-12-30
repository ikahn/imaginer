function ResultsTable({ images, selectedViewport }) {
  const getViewportData = (image, viewport) => {
    return image.viewports[viewport] || null
  }

  const shouldShowImage = (image) => {
    if (selectedViewport === 'all') return true
    return image.viewports[selectedViewport] !== undefined
  }

  const filteredImages = images.filter(shouldShowImage)

  return (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Image Preview
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Source
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Alt Text
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Original Dimensions
              </th>
              {(selectedViewport === 'all' || selectedViewport === 'mobile') && (
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Mobile (375px)
                </th>
              )}
              {(selectedViewport === 'all' || selectedViewport === 'tablet') && (
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tablet (768px)
                </th>
              )}
              {(selectedViewport === 'all' || selectedViewport === 'desktop') && (
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Desktop (1920px)
                </th>
              )}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredImages.map((image, index) => (
              <tr key={index} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <img
                    src={image.src}
                    alt={image.alt || 'No alt text'}
                    className="h-16 w-16 object-cover rounded"
                    loading="lazy"
                  />
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm">
                    <div className="font-medium text-gray-900 truncate max-w-xs" title={image.src}>
                      {image.src}
                    </div>
                    {image.srcset && (
                      <div className="text-gray-500 text-xs mt-1">Has srcset</div>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm text-gray-900 max-w-xs">
                    {image.alt || <span className="text-gray-400 italic">No alt text</span>}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {image.naturalWidth} × {image.naturalHeight}
                </td>
                {(selectedViewport === 'all' || selectedViewport === 'mobile') && (
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {getViewportData(image, 'mobile') ? (
                      <div>
                        <div className="text-gray-900">
                          {getViewportData(image, 'mobile').renderedWidth} ×{' '}
                          {getViewportData(image, 'mobile').renderedHeight}
                        </div>
                        <div className={`text-xs ${getViewportData(image, 'mobile').isVisible ? 'text-green-600' : 'text-red-600'}`}>
                          {getViewportData(image, 'mobile').isVisible ? 'Visible' : 'Hidden'}
                        </div>
                      </div>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                )}
                {(selectedViewport === 'all' || selectedViewport === 'tablet') && (
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {getViewportData(image, 'tablet') ? (
                      <div>
                        <div className="text-gray-900">
                          {getViewportData(image, 'tablet').renderedWidth} ×{' '}
                          {getViewportData(image, 'tablet').renderedHeight}
                        </div>
                        <div className={`text-xs ${getViewportData(image, 'tablet').isVisible ? 'text-green-600' : 'text-red-600'}`}>
                          {getViewportData(image, 'tablet').isVisible ? 'Visible' : 'Hidden'}
                        </div>
                      </div>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                )}
                {(selectedViewport === 'all' || selectedViewport === 'desktop') && (
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {getViewportData(image, 'desktop') ? (
                      <div>
                        <div className="text-gray-900">
                          {getViewportData(image, 'desktop').renderedWidth} ×{' '}
                          {getViewportData(image, 'desktop').renderedHeight}
                        </div>
                        <div className={`text-xs ${getViewportData(image, 'desktop').isVisible ? 'text-green-600' : 'text-red-600'}`}>
                          {getViewportData(image, 'desktop').isVisible ? 'Visible' : 'Hidden'}
                        </div>
                      </div>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {filteredImages.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          No images found for the selected viewport
        </div>
      )}
    </div>
  )
}

export default ResultsTable
