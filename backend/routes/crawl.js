const express = require('express');
const router = express.Router();
const { crawlWebsite } = require('../services/crawler');

router.post('/crawl', async (req, res) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }

    // Validate URL format
    try {
      new URL(url);
    } catch (error) {
      return res.status(400).json({ error: 'Invalid URL format' });
    }

    const results = await crawlWebsite(url);
    res.json(results);
  } catch (error) {
    console.error('Crawl error:', error);
    res.status(500).json({ error: error.message || 'Failed to crawl website' });
  }
});

module.exports = router;
