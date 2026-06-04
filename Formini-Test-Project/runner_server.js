const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const root = __dirname;
const port = Number(process.env.PORT || 9100);

function send(res, code, body, type = 'text/plain') {
  res.writeHead(code, { 'Content-Type': type, 'Access-Control-Allow-Origin': '*' });
  res.end(body);
}

function serveFile(res, file, type) {
  fs.readFile(file, (err, data) => {
    if (err) send(res, 404, 'Not found');
    else send(res, 200, data, type);
  });
}

function runSuite(req, res, url) {
  const suite = url.searchParams.get('suite') || 'all';
  const backendUrl = url.searchParams.get('backendUrl') || '';
  const frontendUrl = url.searchParams.get('frontendUrl') || '';
  const script = path.join(root, 'tests', 'run-tests.js');
  const args = [script, '--suite', suite];
  if (backendUrl) args.push('--backend-url', backendUrl);
  if (frontendUrl) args.push('--frontend-url', frontendUrl);

  const child = spawn(process.execPath, args, { cwd: root, windowsHide: true });
  let output = '';
  child.stdout.on('data', (chunk) => output += chunk.toString());
  child.stderr.on('data', (chunk) => output += chunk.toString());
  child.on('close', () => {
    try {
      const result = JSON.parse(output.trim().split(/\r?\n/).pop() || '{}');
      send(res, 200, JSON.stringify(result, null, 2), 'application/json');
    } catch {
      send(res, 500, JSON.stringify({ suite, passed: 0, failed: 1, skipped: 0, logs: [output] }, null, 2), 'application/json');
    }
  });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (url.pathname === '/' || url.pathname === '/runner_gui.html') {
    return serveFile(res, path.join(root, 'runner_gui.html'), 'text/html');
  }
  if (url.pathname === '/api/run') return runSuite(req, res, url);
  if (url.pathname === '/api/health') return send(res, 200, JSON.stringify({ ok: true, port }), 'application/json');
  send(res, 404, 'Not found');
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Formini test runner: http://127.0.0.1:${port}`);
});

