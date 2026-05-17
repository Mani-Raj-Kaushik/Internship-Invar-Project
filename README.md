# Invar - Real-Time Metrics Ingestion Platform

A full-stack web application for ingesting, storing, and visualizing real-time metrics.

## Project Structure

```
invar/
├── backend/
│   ├── server.js          # Express backend with SSE streaming
│   ├── package.json       # Backend dependencies
│   └── data/
│       └── metrics.json   # Persistent storage (auto-created)
└── frontend/
    ├── package.json       # React dependencies
    ├── public/
    │   └── index.html     # HTML entry point
    └── src/
        ├── App.js         # Main React component
        ├── App.css        # Styling
        └── index.js       # React entry point
```

## Setup Instructions

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the backend server:
   ```bash
   npm start
   ```

   The backend will run on `http://localhost:3001`

### Frontend Setup

1. Navigate to the frontend directory (in a new terminal):
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the React development server:
   ```bash
   npm start
   ```

   The frontend will run on `http://localhost:3000`

## Features

### Backend (Port 3001)
- **POST /api/ingest** - Accept metrics (CPU, MEMORY, DISK) with values and server names
- **GET /api/stream** - Server-Sent Events (SSE) streaming for real-time updates
- **GET /api/history** - Retrieve last 20 saved metrics from cold storage
- **GET /api/stats** - Get current worker and ingestion statistics
- **Background Worker** - Processes metrics every 2 seconds, saves to metrics.json

### Frontend (Port 3000)
- **Live Dashboard** - Real-time metrics visualization with blinking LIVE indicator
- **Statistics Cards** - Shows ingestion rate, latency, worker status, and storage count
- **Interactive Charts** - Live updating line charts for CPU, MEMORY, and DISK metrics
- **Live Event Feed** - Last 7 events with color-coded metric types
- **Simulation Control** - Start/Stop button to generate random metrics for testing
- **History Table** - Last 20 metrics from persistent storage, updated every 5 seconds

## API Endpoints

### Ingest Metrics
```bash
POST /api/ingest
Content-Type: application/json

{
  "metric": "CPU",
  "value": 45.2,
  "server": "server-01"
}
```

### Stream Real-Time Events
```bash
GET /api/stream
Accept: text/event-stream
```

### Get History
```bash
GET /api/history
```
Returns array of last 20 events from metrics.json

### Get Statistics
```bash
GET /api/stats
```
Returns current ingestion rate, total processed events, and worker status

## Technology Stack

**Backend:**
- Node.js
- Express.js
- CORS
- Server-Sent Events (SSE)

**Frontend:**
- React 18
- Chart.js
- React-ChartJS-2
- CSS3 with Grid and Flexbox

## Usage

1. Start both backend and frontend servers (instructions above)
2. Open `http://localhost:3000` in your browser
3. Click "Start Simulation" to begin generating random metrics
4. Watch real-time data flow through the dashboard:
   - Chart updates in real-time via SSE
   - Live events feed shows latest metrics
   - Statistics update continuously
   - History table refreshes every 5 seconds
5. Switch between CPU, MEMORY, and DISK tabs to view different metrics
6. Click "Stop Simulation" to halt metric generation

## How It Works

1. **Ingestion**: Metrics are POSTed to `/api/ingest` endpoint
2. **In-Memory Streaming**: Events stored temporarily in `redisStream` array
3. **Real-Time Broadcasting**: Connected SSE clients receive events instantly
4. **Batch Processing**: Background worker saves batches to `metrics.json` every 2 seconds
5. **Frontend Updates**: React components receive events via EventSource and update UI

## File Descriptions

- **backend/server.js**: Express server with SSE support, in-memory streaming, and background worker
- **frontend/src/App.js**: Main React component with chart, stats, and event feed
- **frontend/src/App.css**: Modern dark theme styling with animations
- **frontend/public/index.html**: HTML entry point for React app

## Notes

- The `metrics.json` file is automatically created on first backend startup
- CORS is enabled only for `http://localhost:3000`
- Frontend connects to backend automatically on component mount
- Data persists in `metrics.json` across server restarts
- The simulation generates 1 random metric every 800ms
