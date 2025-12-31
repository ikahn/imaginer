const puppeteer = require('puppeteer');
const { URL } = require('url');

const VIEWPORTS = {
  mobile: { width: 375, height: 667, name: 'mobile' },
  tablet: { width: 768, height: 1024, name: 'tablet' },
  desktop: { width: 1920, height: 1080, name: 'desktop' }
};

// Configuration options
const DEFAULT_OPTIONS = {
  maxPages: 50,           // Maximum number of pages to crawl
  maxDepth: 3,            // Maximum depth from starting URL
  sameDomain: true,       // Only crawl same domain
  delay: 1000,            // Delay between page requests (ms)
  timeout: 30000          // Page load timeout
};

async function crawlWebsite(startUrl, options = {}) {
  const config = { ...DEFAULT_OPTIONS, ...options };
  const visited = new Set();
  const toVisit = [{ url: startUrl, depth: 0 }];
  const results = [];
  let browser;

  try {
    browser = await puppeteer.launch({
      headless: 'new',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--no-zygote',
        '--single-process',
        '--disable-gpu',
        '--disable-blink-features=AutomationControlled'
      ],
      executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined
    });

    const baseUrl = new URL(startUrl);
    
    while (toVisit.length > 0 && results.length < config.maxPages) {
      const { url, depth } = toVisit.shift();
      
      // Skip if already visited or exceeds depth limit
      if (visited.has(url) || depth > config.maxDepth) {
        continue;
      }

      visited.add(url);
      
      try {
        // Crawl the page
        const pageData = await crawlPage(browser, url, baseUrl, config);
        results.push(pageData);

        // Extract and queue new links if within depth limit
        if (depth < config.maxDepth) {
          const newLinks = extractLinks(pageData.links, baseUrl, visited, config);
          newLinks.forEach(link => {
            toVisit.push({ url: link, depth: depth + 1 });
          });
        }

        // Rate limiting delay
        if (toVisit.length > 0) {
          await delay(config.delay);
        }
      } catch (error) {
        console.error(`Error crawling ${url}:`, error.message);
        // Continue with next page
      }
    }

    return {
      startUrl,
      crawledAt: new Date().toISOString(),
      totalPages: results.length,
      totalImages: results.reduce((sum, page) => sum + page.images.length, 0),
      pages: results
    };
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

async function crawlPage(browser, url, baseUrl, config) {
  const pageResults = [];
  let pageLinks = [];

  for (const [viewportName, viewport] of Object.entries(VIEWPORTS)) {
    const page = await browser.newPage();
    
    try {
      // Set a real user agent to avoid bot detection
      await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
      
      await page.setViewport({
        width: viewport.width,
        height: viewport.height
      });

      await page.goto(url, { 
        waitUntil: 'networkidle2', 
        timeout: config.timeout 
      });

      // Scroll page to trigger lazy-loaded images
      await page.evaluate(async () => {
        await new Promise((resolve) => {
          let totalHeight = 0;
          const distance = 100;
          const timer = setInterval(() => {
            const scrollHeight = document.body.scrollHeight;
            window.scrollBy(0, distance);
            totalHeight += distance;

            if (totalHeight >= scrollHeight) {
              clearInterval(timer);
              resolve();
            }
          }, 100);
        });
        
        // Wait a bit more for images to load after scrolling
        await new Promise(resolve => setTimeout(resolve, 2000));
      });

      // Wait for all images to actually load
      await page.evaluate(async () => {
        const images = Array.from(document.querySelectorAll('img'));
        await Promise.all(
          images.map((img) => {
            if (img.complete) return Promise.resolve();
            return new Promise((resolve) => {
              img.addEventListener('load', resolve);
              img.addEventListener('error', resolve); // Don't fail on broken images
              // Timeout after 5 seconds
              setTimeout(resolve, 5000);
            });
          })
        );
      });

      // Extract images and links
      const pageData = await page.evaluate(() => {
        const images = Array.from(document.querySelectorAll('img'));
        const links = Array.from(document.querySelectorAll('a[href]'));

        return {
          images: images.map((img, index) => {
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
          }),
          links: links.map(link => link.href)
        };
      });

      // Add viewport info to images
      pageData.images.forEach(img => {
        img.viewport = viewportName;
        img.viewportWidth = viewport.width;
      });

      pageResults.push(...pageData.images);
      
      // Store links from first viewport only (they're the same across viewports)
      if (viewportName === 'mobile') {
        pageLinks = pageData.links;
      }

      await page.close();
    } catch (error) {
      await page.close();
      throw error;
    }
  }

  // Group images by source
  const groupedImages = groupImagesBySource(pageResults);

  return {
    url,
    images: groupedImages,
    totalImages: groupedImages.length,
    links: pageLinks
  };
}

function extractLinks(links, baseUrl, visited, config) {
  const validLinks = new Set();

  links.forEach(link => {
    try {
      const linkUrl = new URL(link, baseUrl.href);
      
      // Normalize URL (remove hash, trailing slash)
      linkUrl.hash = '';
      if (linkUrl.pathname.endsWith('/') && linkUrl.pathname !== '/') {
        linkUrl.pathname = linkUrl.pathname.slice(0, -1);
      }
      const normalizedUrl = linkUrl.href;

      // Filter links
      if (visited.has(normalizedUrl)) return;
      if (config.sameDomain && linkUrl.origin !== baseUrl.origin) return;
      if (linkUrl.protocol !== 'http:' && linkUrl.protocol !== 'https:') return;
      
      // Filter out common non-page URLs
      const path = linkUrl.pathname.toLowerCase();
      const skipExtensions = ['.pdf', '.jpg', '.jpeg', '.png', '.gif', '.svg', '.zip', '.exe', '.mp4', '.mp3', '.webm'];
      if (skipExtensions.some(ext => path.endsWith(ext))) return;

      validLinks.add(normalizedUrl);
    } catch (error) {
      // Invalid URL, skip
    }
  });

  return Array.from(validLinks);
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

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

module.exports = { crawlWebsite };
