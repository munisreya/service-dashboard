const express = require('express');
const fs = require('node:fs');
const path = require('node:path');
const { cleanUsage, SERVICES } = require('./clean');

const app = express();
const port = Number(process.env.PORT) || 3000;
const dataPath = path.join(__dirname, 'service-usage.json');

app.get('/api/usage', (_req, res) => {
  try {
    const raw = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
    const data = cleanUsage(raw);
    res.json({ services: SERVICES, data });
  } catch (error) {
    console.error('Unable to read service usage data:', error.message);
    res.status(500).json({ error: 'Usage data could not be read.' });
  }
});

app.use(express.static(path.join(__dirname, 'public')));
app.listen(port, () => console.log(`Service dashboard running at http://localhost:${port}`));
