const puppeteer = require('puppeteer');

const VIEWPORTS = {
  mobile: { width: 375, height: 667, name: 'mobile' },
  tablet: { width: 768, height: 1024, name: 'tablet' },
  desktop: { width: 1920, height: 1080, name: 'desktop' }
};

async function crawlWebsite(url) {
  let browser;

  try {
    browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
  } catch (error) {
    throw new Error(
      'Failed to launch browser. Please ensure Chrome/Chromium is installed. ' +
      'Run: npx puppeteer browsers install chrome'
    );
  }

  try {
    const results = [];

    for (const [viewportName, viewport] of Object.entries(VIEWPORTS)) {
      const page = await browser.newPage();

      await page.setViewport({
        width: viewport.width,
        height: viewport.height
      });

      await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });

      // Extract image data
      const imageData = await page.evaluate(() => {
        const images = Array.from(document.querySelectorAll('img'));

        return images.map((img, index) => {
          const rect = img.getBoundingClientRect();

          return {
            index,
            src: img.src,
            srcset: img.srcset || '',
            alt: img.alt || '',
            naturalWidth: img.naturalWidth,
            naturalHeight: img.naturalHeight,
            renderedWidth: Math.round(rect.width),
            renderedHeight: Math.round(rect.height),
            isVisible: rect.width > 0 && rect.height > 0,
            loading: img.loading || 'auto',
            className: img.className || '',
            id: img.id || ''
          };
        });
      });

      // Add viewport information to each image
      imageData.forEach(img => {
        img.viewport = viewportName;
        img.viewportWidth = viewport.width;
      });

      results.push(...imageData);
      await page.close();
    }

    // Group images by src to combine viewport data
    const groupedImages = groupImagesBySource(results);

    return {
      url,
      crawledAt: new Date().toISOString(),
      totalImages: groupedImages.length,
      images: groupedImages
    };
  } finally {
    await browser.close();
  }
}

function groupImagesBySource(images) {
  const imageMap = new Map();

  images.forEach(img => {
    const key = img.src;

    if (!imageMap.has(key)) {
      imageMap.set(key, {
        src: img.src,
        srcset: img.srcset,
        alt: img.alt,
        naturalWidth: img.naturalWidth,
        naturalHeight: img.naturalHeight,
        loading: img.loading,
        className: img.className,
        id: img.id,
        viewports: {}
      });
    }

    const imageEntry = imageMap.get(key);
    imageEntry.viewports[img.viewport] = {
      renderedWidth: img.renderedWidth,
      renderedHeight: img.renderedHeight,
      isVisible: img.isVisible,
      viewportWidth: img.viewportWidth
    };
  });

  return Array.from(imageMap.values());
}

module.exports = { crawlWebsite };
