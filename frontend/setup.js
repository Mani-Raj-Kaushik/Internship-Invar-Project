const fs = require('fs');
const path = require('path');

// Create public directory
const publicDir = path.join(__dirname, 'public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
  console.log('✓ Created public directory');
}

// Create src directory
const srcDir = path.join(__dirname, 'src');
if (!fs.existsSync(srcDir)) {
  fs.mkdirSync(srcDir, { recursive: true });
  console.log('✓ Created src directory');
}

// Create index.html in public directory
const indexHtmlPath = path.join(publicDir, 'index.html');
if (!fs.existsSync(indexHtmlPath)) {
  const indexHtmlContent = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#000000" />
    <meta
      name="description"
      content="Invar - Real-Time Metrics Ingestion Platform"
    />
    <title>Invar Metrics Dashboard</title>
    <style>
      body {
        margin: 0;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto',
          'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans',
          'Helvetica Neue', sans-serif;
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
        background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
        min-height: 100vh;
      }

      #root {
        min-height: 100vh;
      }

      .loading {
        display: flex;
        justify-content: center;
        align-items: center;
        min-height: 100vh;
        color: #e2e8f0;
        font-size: 24px;
        font-weight: bold;
      }
    </style>
  </head>
  <body>
    <noscript>You need to enable JavaScript to run this app.</noscript>
    <div id="root">
      <div class="loading">Loading Invar Dashboard...</div>
    </div>
  </body>
</html>`;

  fs.writeFileSync(indexHtmlPath, indexHtmlContent);
  console.log('✓ Created public/index.html');
}

// Copy App.js to src if it exists in root
const appJsRoot = path.join(__dirname, 'App.js');
const appJsSrc = path.join(srcDir, 'App.js');
if (fs.existsSync(appJsRoot) && !fs.existsSync(appJsSrc)) {
  fs.copyFileSync(appJsRoot, appJsSrc);
  console.log('✓ Copied App.js to src/');
}

// Copy App.css to src if it exists in root
const appCssRoot = path.join(__dirname, 'App.css');
const appCssSrc = path.join(srcDir, 'App.css');
if (fs.existsSync(appCssRoot) && !fs.existsSync(appCssSrc)) {
  fs.copyFileSync(appCssRoot, appCssSrc);
  console.log('✓ Copied App.css to src/');
}

// Copy index.js to src if it exists in root
const indexJsRoot = path.join(__dirname, 'index.js');
const indexJsSrc = path.join(srcDir, 'index.js');
if (fs.existsSync(indexJsRoot) && !fs.existsSync(indexJsSrc)) {
  fs.copyFileSync(indexJsRoot, indexJsSrc);
  console.log('✓ Copied index.js to src/');
}

console.log('✓ Frontend setup complete!');
