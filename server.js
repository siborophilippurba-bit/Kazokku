
const http = require('http');
const fs = require('fs');
const path = require('path');

// 1. Log initialization immediately
console.log("KAZOKKU Server: Initializing...");

const PORT = process.env.PORT || 8080;
const MIMES = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.tsx': 'application/javascript',
  '.ts': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml'
};

const server = http.createServer((req, res) => {
  let url = req.url === '/' ? '/index.html' : req.url;
  let filePath = path.join(__dirname, url);

  const serveFile = (p) => {
    fs.readFile(p, (err, data) => {
      if (err) {
        // If not found, check if it's an extensionless TSX/TS/JS import
        if (err.code === 'ENOENT' && !path.extname(p)) {
          const tryExts = ['.tsx', '.ts', '.js'];
          let found = false;
          for (const ext of tryExts) {
            const nextPath = p + ext;
            if (fs.existsSync(nextPath)) {
              serveFile(nextPath);
              found = true;
              break;
            }
          }
          if (!found) serveIndex();
          return;
        }
        serveIndex();
        return;
      }
      const ext = path.extname(p).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIMES[ext] || 'application/octet-stream' });
      res.end(data);
    });
  };

  const serveIndex = () => {
    fs.readFile(path.join(__dirname, 'index.html'), (err, data) => {
      if (err) {
        res.writeHead(500);
        res.end("Internal Server Error: index.html missing");
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(data);
    });
  };

  serveFile(filePath);
});

// 2. Error handling for the server itself
server.on('error', (err) => {
  console.error("KAZOKKU Server Error:", err);
});

// 3. Bind to 0.0.0.0 immediately
server.listen(PORT, '0.0.0.0', () => {
  console.log(`KAZOKKU Server: SUCCESS! Listening on port ${PORT}`);
  console.log(`Address bound: 0.0.0.0:${PORT}`);
});

process.on('SIGTERM', () => {
  console.log("KAZOKKU Server: SIGTERM received, shutting down...");
  server.close();
});
