import React, { useState, useEffect, useRef } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import './App.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const BACKEND_URL = 'http://localhost:3001';

export default function App() {
  const [isSimulating, setIsSimulating] = useState(false);
  const [activeTab, setActiveTab] = useState('CPU');
  const [chartData, setChartData] = useState({
    CPU: { labels: [], data: [] },
    MEMORY: { labels: [], data: [] },
    DISK: { labels: [], data: [] },
  });
  const [liveEvents, setLiveEvents] = useState([]);
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState({
    ingestionRate: 0,
    totalProcessed: 0,
    isRunning: false,
    historyCounts: 0,
  });
  const eventSourceRef = useRef(null);
  const simulationIntervalRef = useRef(null);

  // Connect to SSE stream
  useEffect(() => {
    try {
      eventSourceRef.current = new EventSource(`${BACKEND_URL}/api/stream`);
      eventSourceRef.current.onmessage = (event) => {
        const data = JSON.parse(event.data);
        
        // Update chart data
        setChartData((prev) => {
          const updated = { ...prev };
          const metric = data.metric;
          
          if (updated[metric]) {
            const now = new Date().toLocaleTimeString();
            updated[metric].labels.push(now);
            updated[metric].data.push(data.value);
            
            // Keep only last 20 points
            if (updated[metric].labels.length > 20) {
              updated[metric].labels.shift();
              updated[metric].data.shift();
            }
          }
          
          return updated;
        });

        // Update live events
        setLiveEvents((prev) => {
          const updated = [data, ...prev].slice(0, 7);
          return updated;
        });
      };
    } catch (error) {
      console.error('Error connecting to SSE:', error);
    }

    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, []);

  // Fetch history every 5 seconds
  useEffect(() => {
    const historyInterval = setInterval(async () => {
      try {
        const response = await fetch(`${BACKEND_URL}/api/history`);
        const data = await response.json();
        setHistory(data);
        setStats((prev) => ({ ...prev, historyCounts: data.length }));
      } catch (error) {
        console.error('Error fetching history:', error);
      }
    }, 5000);

    return () => clearInterval(historyInterval);
  }, []);

  // Fetch stats
  useEffect(() => {
    const statsInterval = setInterval(async () => {
      try {
        const response = await fetch(`${BACKEND_URL}/api/stats`);
        const data = await response.json();
        setStats((prev) => ({
          ...prev,
          ingestionRate: data.ingestionRate,
          totalProcessed: data.totalProcessed,
          isRunning: data.isRunning,
        }));
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    }, 1000);

    return () => clearInterval(statsInterval);
  }, []);

  // Start/stop simulation
  const toggleSimulation = () => {
    if (isSimulating) {
      clearInterval(simulationIntervalRef.current);
      setIsSimulating(false);
    } else {
      setIsSimulating(true);
      simulationIntervalRef.current = setInterval(() => {
        const metrics = ['CPU', 'MEMORY', 'DISK'];
        const metric = metrics[Math.floor(Math.random() * metrics.length)];
        let value;
        
        if (metric === 'CPU') {
          value = Math.random() * 100;
        } else if (metric === 'MEMORY') {
          value = Math.random() * 100;
        } else {
          value = Math.random() * 100;
        }

        fetch(`${BACKEND_URL}/api/ingest`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            metric,
            value: parseFloat(value.toFixed(2)),
            server: `server-${String(Math.floor(Math.random() * 10) + 1).padStart(2, '0')}`,
          }),
        }).catch((error) => console.error('Error ingesting metric:', error));
      }, 800);
    }
  };

  // Prepare chart data for current tab
  const currentChartData = {
    labels: chartData[activeTab].labels,
    datasets: [
      {
        label: `${activeTab} Usage (%)`,
        data: chartData[activeTab].data,
        borderColor: activeTab === 'CPU' ? '#3b82f6' : activeTab === 'MEMORY' ? '#10b981' : '#ef4444',
        backgroundColor: activeTab === 'CPU' ? 'rgba(59, 130, 246, 0.1)' : activeTab === 'MEMORY' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
        tension: 0.3,
        pointRadius: 3,
        pointBackgroundColor: activeTab === 'CPU' ? '#3b82f6' : activeTab === 'MEMORY' ? '#10b981' : '#ef4444',
      },
    ],
  };

  const getMetricColor = (metric) => {
    if (metric === 'CPU') return '#3b82f6';
    if (metric === 'MEMORY') return '#10b981';
    return '#ef4444';
  };

  return (
    <div className="app">
      {/* Top Bar */}
      <div className="topbar">
        <h1>Invar Metrics Dashboard</h1>
        <div className="live-indicator">
          <div className={`blink ${stats.isRunning ? 'active' : ''}`}></div>
          <span>LIVE</span>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="stats-container">
        <div className="stat-card">
          <div className="stat-label">Ingestion Rate</div>
          <div className="stat-value">{stats.ingestionRate}</div>
          <div className="stat-unit">events/cycle</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Real-time Lag</div>
          <div className="stat-value">&lt;100ms</div>
          <div className="stat-unit">latency</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Worker Status</div>
          <div className="stat-value">{stats.isRunning ? 'Running' : 'Idle'}</div>
          <div className="stat-unit">every 2s</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Cold Storage Count</div>
          <div className="stat-value">{stats.totalProcessed}</div>
          <div className="stat-unit">saved events</div>
        </div>
      </div>

      {/* Simulation Button */}
      <div className="simulation-control">
        <button
          className={`btn ${isSimulating ? 'btn-stop' : 'btn-start'}`}
          onClick={toggleSimulation}
        >
          {isSimulating ? 'Stop Simulation' : 'Start Simulation'}
        </button>
      </div>

      {/* Tab Buttons */}
      <div className="tab-buttons">
        {['CPU', 'MEMORY', 'DISK'].map((metric) => (
          <button
            key={metric}
            className={`tab-btn ${activeTab === metric ? 'active' : ''}`}
            onClick={() => setActiveTab(metric)}
          >
            {metric}
          </button>
        ))}
      </div>

      {/* Chart */}
      <div className="chart-container">
        <Line
          data={currentChartData}
          options={{
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
              legend: {
                display: true,
                position: 'top',
              },
              title: {
                display: true,
                text: `${activeTab} Usage Over Time`,
              },
            },
            scales: {
              y: {
                beginAtZero: true,
                max: 100,
              },
            },
          }}
        />
      </div>

      {/* Live Event Feed */}
      <div className="event-feed-container">
        <h2>Live Event Feed</h2>
        <div className="event-feed">
          {liveEvents.length === 0 ? (
            <div className="no-events">No events yet</div>
          ) : (
            liveEvents.map((event, idx) => (
              <div key={idx} className="event-item">
                <div
                  className="event-dot"
                  style={{ backgroundColor: getMetricColor(event.metric) }}
                ></div>
                <div className="event-content">
                  <div className="event-header">
                    <span className="event-metric">{event.metric}</span>
                    <span className="event-server">{event.server}</span>
                  </div>
                  <div className="event-details">
                    <span className="event-value">{event.value.toFixed(2)}</span>
                    <span className="event-time">
                      {new Date(event.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* History Table */}
      <div className="history-container">
        <h2>Storage History (Last 20)</h2>
        <table className="history-table">
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>Metric</th>
              <th>Value</th>
              <th>Server</th>
            </tr>
          </thead>
          <tbody>
            {history.length === 0 ? (
              <tr>
                <td colSpan="4" className="no-data">
                  No data yet
                </td>
              </tr>
            ) : (
              history.map((event, idx) => (
                <tr key={idx}>
                  <td>{new Date(event.timestamp).toLocaleString()}</td>
                  <td>
                    <span
                      className="metric-badge"
                      style={{ backgroundColor: getMetricColor(event.metric) }}
                    >
                      {event.metric}
                    </span>
                  </td>
                  <td>{event.value.toFixed(2)}</td>
                  <td>{event.server}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
