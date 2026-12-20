import { mkdir, appendFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
const directory = new URL('../logs/', import.meta.url);
const file = new URL('requests.log', directory);
let queue = Promise.resolve();
export function logger(req, res, next) {
  const start = Date.now();
  req.requestId = randomUUID();
  res.setHeader('X-Request-Id', req.requestId);
  res.on('finish', () => {
    const line = `[${new Date().toISOString()}] ${req.method} ${req.originalUrl.replace(/[\r\n]/g, '')} ${res.statusCode} ${Date.now() - start}ms ${req.requestId}`;
    console.log(line);
    queue = queue.then(async () => {
      await mkdir(directory, { recursive: true });
      await appendFile(file, line + '\n');
    }).catch(err => console.error('Logging error:', err));
  });
  next();
}
