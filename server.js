const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ttf': 'font/ttf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
};

const CUSTOMER_PREFIXES = [
  '/shop', '/categories', '/product', '/vendors', '/store',
  '/cart', '/checkout', '/wishlist', '/account', '/login', '/register', '/success'
];

function sendFile(res, filePath, status = 200) {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(status, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    res.end(data);
  });
}

function redirect(res, location) {
  res.writeHead(302, { Location: location });
  res.end();
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = decodeURIComponent(url.pathname);
  const qs = url.search || '';

  // Portal entry points
  if (pathname === '/' || pathname === '/index.html' || pathname === '/pages' || pathname === '/pages/' || pathname === '/pages/index.html') {
    return sendFile(res, path.join(ROOT, 'pages', 'index.html'));
  }
  if (pathname === '/vendor' || pathname === '/vendor/' || pathname === '/vendor/index.html' || pathname === '/pages/vendor' || pathname === '/pages/vendor/' || pathname === '/pages/vendor/index.html') {
    return sendFile(res, path.join(ROOT, 'pages', 'vendor', 'index.html'));
  }
  if (pathname === '/admin' || pathname === '/admin/' || pathname === '/admin/index.html' || pathname === '/pages/admin' || pathname === '/pages/admin/' || pathname === '/pages/admin/index.html') {
    return sendFile(res, path.join(ROOT, 'pages', 'admin', 'index.html'));
  }

  // Static assets (prevent directory traversal)
  if (pathname.startsWith('/assets/') || pathname.startsWith('/images/') || pathname.startsWith('/fonts/')) {
    const safePath = path.normalize(path.join(ROOT, pathname));
    if (!safePath.startsWith(ROOT)) {
      res.writeHead(403);
      return res.end('Forbidden');
    }
    return sendFile(res, safePath);
  }

  // Clean URL redirects to hash routes for direct access & refresh
  if (pathname.startsWith('/vendor/')) {
    const sub = pathname.slice('/vendor'.length);
    return redirect(res, `/vendor#${sub}${qs}`);
  }
  if (pathname.startsWith('/admin/')) {
    const sub = pathname.slice('/admin'.length);
    return redirect(res, `/admin#${sub}${qs}`);
  }
  if (CUSTOMER_PREFIXES.some(p => pathname === p || pathname.startsWith(p + '/'))) {
    return redirect(res, `/#${pathname}${qs}`);
  }

  // Unknown route -> styled 404 in storefront
  return redirect(res, '/#/404');
});

server.listen(PORT, HOST, () => {
  console.log(`Nexora Marketplace running at http://localhost:${PORT} (bound to ${HOST}:${PORT})`);
  console.log(`  Storefront:    http://localhost:${PORT}/`);
  console.log(`  Vendor Portal: http://localhost:${PORT}/vendor`);
  console.log(`  Admin Console: http://localhost:${PORT}/admin`);
});
