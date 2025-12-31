function ExportButton({ pages, selectedViewport }) {
  const exportToCSV = () => {
    const rows = []

    // Flatten all images with page context
    const allImages = pages.flatMap(page => 
      page.images.map(img => ({
        ...img,
        pageUrl: page.url
      }))
    )

    // Create headers based on selected viewport
    const headers = ['Page URL', 'Image URL', 'Alt Text', 'Srcset', 'Original Width', 'Original Height']

    if (selectedViewport === 'all') {
      headers.push(
        'Mobile Width',
        'Mobile Height',
        'Mobile Visible',
        'Tablet Width',
        'Tablet Height',
        'Tablet Visible',
        'Desktop Width',
        'Desktop Height',
        'Desktop Visible'
      )
    } else {
      headers.push('Rendered Width', 'Rendered Height', 'Visible')
    }

    rows.push(headers.join(','))

    // Add data rows
    allImages.forEach((image) => {
      if (selectedViewport !== 'all' && !image.viewports[selectedViewport]) {
        return
      }

      const row = [
        `"${image.pageUrl}"`,
        `"${image.src}"`,
        `"${(image.alt || '').replace(/"/g, '""')}"`,
        `"${image.srcset ? 'Yes' : 'No'}"`,
        image.naturalWidth,
        image.naturalHeight,
      ]

      if (selectedViewport === 'all') {
        // Add all viewport data
        const mobile = image.viewports.mobile || {}
        const tablet = image.viewports.tablet || {}
        const desktop = image.viewports.desktop || {}

        row.push(
          mobile.renderedWidth || '',
          mobile.renderedHeight || '',
          mobile.isVisible ? 'Yes' : 'No',
          tablet.renderedWidth || '',
          tablet.renderedHeight || '',
          tablet.isVisible ? 'Yes' : 'No',
          desktop.renderedWidth || '',
          desktop.renderedHeight || '',
          desktop.isVisible ? 'Yes' : 'No'
        )
      } else {
        // Add selected viewport data
        const viewportData = image.viewports[selectedViewport] || {}
        row.push(
          viewportData.renderedWidth || '',
          viewportData.renderedHeight || '',
          viewportData.isVisible ? 'Yes' : 'No'
        )
      }

      rows.push(row.join(','))
    })

    // Create and download CSV
    const csv = rows.join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `image-analysis-${selectedViewport}-${Date.now()}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
  }

  return (
    <button
      onClick={exportToCSV}
      className="px-6 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors"
    >
      Export to CSV
    </button>
  )
}

export default ExportButton
