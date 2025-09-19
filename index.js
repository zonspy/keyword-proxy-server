const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS for all routes, allowing our extension to connect
app.use(cors());

// A single endpoint to handle all suggestion requests
app.get('/api/suggestions', async (req, res) => {
    const { platform, query } = req.query;

    if (!platform || !query) {
        return res.status(400).json({ error: 'Platform and query parameters are required.' });
    }

    let url;
    let suggestions = [];

    try {
        switch (platform) {
            case 'Etsy':
                url = `https://www.etsy.com/search/suggestions?search_query=${encodeURIComponent(query)}`;
                const etsyResponse = await axios.get(url, {
                    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/108.0.0.0 Safari/537.36' }
                });
                suggestions = (etsyResponse.data.results || []).map(r => r.query);
                break;

            case 'AliExpress':
                // Found a new, working API endpoint for AliExpress
                url = `https://ac-is.aliexpress.com/ac/search?keyword=${encodeURIComponent(query)}`;
                const aliResponse = await axios.get(url);
                suggestions = (aliResponse.data.suggestions || []).map(s => s.keyword);
                break;
            
            case 'Redbubble':
                 url = `https://www.redbubble.com/api/search/suggestions?query=${encodeURIComponent(query)}`;
                 const redbubbleResponse = await axios.get(url, {
                    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/108.0.0.0 Safari/537.36' }
                });
                suggestions = (redbubbleResponse.data.suggestionsV2?.suggestions || []).map(s => s.search_term);
                break;

            // You can add more cases here for other difficult platforms like Pinterest, Zazzle etc.
            
            default:
                return res.status(400).json({ error: `Platform '${platform}' is not supported by this proxy.` });
        }
        res.json(suggestions);
    } catch (error) {
        console.error(`Error fetching from ${platform}:`, error.message);
        res.status(500).json({ error: `Failed to fetch suggestions from ${platform}.` });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});