import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8'
};

export async function serveStaticFile({ pathname, publicDir, res }) {
  if (pathname === '/' || pathname === '/index.html') {
    const html = await readFile(join(publicDir, 'index.html'));
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
    return true;
  }

  const filePath = join(publicDir, pathname.replace(/^\/+/, ''));
  if (!filePath.startsWith(publicDir) || !existsSync(filePath)) {
    return false;
  }

  const content = await readFile(filePath);
  const contentType = mimeTypes[extname(filePath)] || 'application/octet-stream';
  res.writeHead(200, { 'Content-Type': contentType });
  res.end(content);
  return true;
}
