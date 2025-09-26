const express = require('express');
const path = require('path');

const app = express();
const PORT = 4000;

// Serve static files
app.use(express.static(__dirname));

// Fallback to index.html for SPA routing
app.get('*', (req, res, next) => {
    if (req.url.indexOf('/api') === 0) {
        return next();
    }
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Admin Frontend server running on http://localhost:${PORT}`);
});