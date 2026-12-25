// Local server for the practice app. It runs submitted Java on this machine,
// so it listens on 127.0.0.1 only and refuses requests coming from other sites.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
const { grade } = require('./grader.cjs');

const PORT = Number(process.env.PORT) || 4567;
const URL_HERE = `http://127.0.0.1:${PORT}`;
const HOSTS = [`127.0.0.1:${PORT}`, `localhost:${PORT}`];
const FILES = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/problems.json': ['problems.json', 'application/json; charset=utf-8'],
};

const openBrowser = () => {
  if (process.argv.includes('--open') && process.platform === 'win32') exec(`start "" ${URL_HERE}`);
};

function send(res, status, body, type = 'text/plain; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(body);
}

const server = http.createServer((req, res) => {
  // A foreign Host header means DNS rebinding.
  if (!HOSTS.includes(req.headers.host)) return send(res, 403, 'Forbidden');

  if (req.method === 'GET' && FILES[req.url]) {
    const [file, type] = FILES[req.url];
    return send(res, 200, fs.readFileSync(path.join(__dirname, file)), type);
  }

  if (req.method === 'POST' && req.url === '/api/run') {
    // Another website cannot add this header without a CORS preflight, which is never granted.
    const origin = req.headers.origin;
    if (req.headers['x-algo-test'] !== '1' || (origin && !HOSTS.some((h) => origin === `http://${h}`))) {
      return send(res, 403, 'Forbidden');
    }
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 100_000) req.destroy();
    });
    req.on('end', async () => {
      try {
        const { id, code, samplesOnly } = JSON.parse(body);
        const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'problems.json'), 'utf8'));
        const problem = data.problems.find((p) => p.id === id);
        if (!problem || typeof code !== 'string') return send(res, 400, 'Yêu cầu không hợp lệ');
        const result = await grade(problem, code, !!samplesOnly);
        send(res, 200, JSON.stringify(result), 'application/json; charset=utf-8');
      } catch (e) {
        send(res, 500, `Máy chấm lỗi: ${e.message}`);
      }
    });
    return;
  }

  send(res, 404, 'Not found');
});

server.on('error', (e) => {
  if (e.code !== 'EADDRINUSE') throw e;
  console.log(`Cổng ${PORT} đang được dùng. Có thể app đã mở sẵn: ${URL_HERE}`);
  openBrowser();
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Đang chạy tại ${URL_HERE} (đóng cửa sổ này để tắt)`);
  openBrowser();
});
