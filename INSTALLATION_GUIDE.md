# 🔧 PACKAGE INSTALLATION GUIDE

Since the PowerShell environment in this tool doesn't support npm directly, follow these manual installation steps:

## Prerequisites
- Node.js 14+ installed (download from https://nodejs.org/)
- npm comes bundled with Node.js

## Installation Steps

### For Windows Users

#### Step 1: Backend Installation
```cmd
cd backend
npm install
```

This will install:
- express (v4.18.2)
- cors (v2.8.5)

#### Step 2: Frontend Installation
```cmd
cd ..\frontend
npm install
```

This will install:
- react (v18.2.0)
- react-dom (v18.2.0)
- react-scripts (v5.0.1)
- chart.js (v4.4.0)
- react-chartjs-2 (v5.2.0)

### For Mac/Linux Users

#### Step 1: Backend Installation
```bash
cd backend
npm install
```

#### Step 2: Frontend Installation
```bash
cd ../frontend
npm install
```

## Running the Application

### Option A: Automated (Windows)
```cmd
start.bat
```

### Option B: Automated (Mac/Linux)
```bash
bash start.sh
```

### Option C: Manual (All Platforms)

**Terminal 1 - Backend:**
```bash
cd backend
npm start
```

**Terminal 2 - Frontend (new terminal/tab):**
```bash
cd frontend
npm start
```

## Verification

### Backend Started Successfully When You See:
```
Invar Backend running on http://localhost:3001
CORS enabled for http://localhost:3000
```

### Frontend Started Successfully When You See:
```
Compiled successfully!
Webpack compiled...
```

Then automatically opens: http://localhost:3000

## Troubleshooting

### npm command not found
- Node.js might not be installed
- Download and install from https://nodejs.org/
- Restart terminal after installation
- Verify: `node -v` and `npm -v`

### Port 3001 already in use (Backend)
```cmd
# Windows
netstat -ano | findstr :3001
taskkill /PID <PID> /F

# Mac/Linux
lsof -i :3001
kill -9 <PID>
```

### Port 3000 already in use (Frontend)
```cmd
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux
lsof -i :3000
kill -9 <PID>
```

### npm install fails
```bash
# Delete cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Memory issues during frontend install
```bash
# Use increased memory
node --max-old-space-size=4096 node_modules/.bin/npm install
```

## Package Details

### Backend Dependencies
```json
{
  "express": "^4.18.2",
  "cors": "^2.8.5"
}
```

### Frontend Dependencies
```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "react-scripts": "5.0.1",
  "chart.js": "^4.4.0",
  "react-chartjs-2": "^5.2.0"
}
```

## Total Disk Space Required
- Backend node_modules: ~150 MB
- Frontend node_modules: ~450 MB
- Total: ~600 MB

## Installation Time
- Backend: 1-2 minutes
- Frontend: 5-10 minutes (includes build tools)
- Total: 10-15 minutes

## Network Requirements
- Stable internet connection for npm registry
- ~600 MB download bandwidth

## Upgrade Packages (Optional)
```bash
npm update              # Update all packages
npm upgrade express    # Upgrade specific package
npm outdated          # Check for outdated packages
```

## Remove Packages (Cleanup)
```bash
npm uninstall package-name
rm -rf node_modules
npm install
```

---

**Note**: Make sure to run `npm install` in both `backend/` and `frontend/` directories separately before starting the servers.
