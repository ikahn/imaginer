const express = require('express');
const router = express.Router();
const { crawlWebsite } = require('../services/crawler');

router.post('/crawl', async (req, res) => {
  try {
    const { url, options } = req.body;

    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }

    // Validate URL format
    try {
      new URL(url);
    } catch (error) {
      return res.status(400).json({ error: 'Invalid URL format' });
    }

    // Validate and sanitize options
    const crawlOptions = {
      maxPages: Math.min(parseInt(options?.maxPages) || 50, 200), // Cap at 200
      maxDepth: Math.min(parseInt(options?.maxDepth) || 3, 10),   // Cap at 10
      sameDomain: options?.sameDomain !== false, // Default true
      delay: Math.max(parseInt(options?.delay) || 1000, 100)      // Min 100ms
    };

    const results = await crawlWebsite(url, crawlOptions);
    res.json(results);
  } catch (error) {
    console.error('Crawl error:', error);
    res.status(500).json({ error: error.message || 'Failed to crawl website' });
  }
});

module.exports = router;
