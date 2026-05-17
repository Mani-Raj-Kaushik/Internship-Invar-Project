const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3001;
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'metrics.json');

// Middleware
app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());

// In-memory stream (simulating Redis)
let redisStream = [];
const clients = new Set();
let workerStats = {
  lastProcessedCount: 0,
  totalProcessed: 0,
  isRunning: true,
};

// Ensure data directory and file exist
function ensureDataFile() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      console.log(`Created data directory at ${DATA_DIR}`);
    }
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify([]));
      console.log(`Created metrics.json file at ${DATA_FILE}`);
    }
  } catch (error) {
    console.error('Error ensuring data file:', error);
  }
}

ensureDataFile();

// POST /api/ingest - Accept metrics and push to redisStream
app.post('/api/ingest', (req, res) => {
  const { metric, value, server } = req.body;
  
  if (!metric || value === undefined || !server) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const event = {
    timestamp: new Date().toISOString(),
    metric,
    value,
    server,
  };

  redisStream.push(event);

  // Broadcast to all connected SSE clients
  clients.forEach((client) => {
    client.write(`data: ${JSON.stringify(event)}\n\n`);
  });

  res.json({ success: true, eventId: redisStream.length });
});

// GET /api/stream - Server-Sent Events endpoint
app.get('/api/stream', (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
  });

  clients.add(res);

  req.on('close', () => {
    clients.delete(res);
  });
});

// GET /api/history - Return last 20 saved events
app.get('/api/history', (req, res) => {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    const allEvents = JSON.parse(data || '[]');
    const lastEvents = allEvents.slice(-20);
    res.json(lastEvents);
  } catch (error) {
    console.error('Error reading history:', error);
    res.json([]);
  }
});

// GET /api/stats - Return worker stats
app.get('/api/stats', (req, res) => {
  res.json({
    ingestionRate: redisStream.length,
    totalProcessed: workerStats.totalProcessed,
    isRunning: workerStats.isRunning,
  });
});

// Background worker - runs every 2 seconds
setInterval(() => {
  if (redisStream.length > 0) {
    try {
      // Read existing metrics
      const existingData = fs.readFileSync(DATA_FILE, 'utf8');
      const metrics = JSON.parse(existingData || '[]');

      // Add new events from stream
      metrics.push(...redisStream);

      // Write back to file
      fs.writeFileSync(DATA_FILE, JSON.stringify(metrics, null, 2));

      workerStats.lastProcessedCount = redisStream.length;
      workerStats.totalProcessed += redisStream.length;

      // Clear the stream
      redisStream = [];
    } catch (error) {
      console.error('Worker error:', error);
    }
  }
}, 2000);

app.listen(PORT, () => {
  console.log(`Invar Backend running on http://localhost:${PORT}`);
  console.log(`CORS enabled for http://localhost:3000`);
});
