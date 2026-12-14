import { appendFile, mkdir } from 'node:fs/promises';
const directory = new URL('../logs/', import.meta.url);
const file = new URL('requests.log', directory);
let queue = Promise.resolve();
export function logRequest(req, res) {
  const start = Date.now();
  res.on('finish', () => {
    const line = `[${new Date().toISOString()}] ${req.method} ${req.url} ${res.statusCode} ${Date.now() - start}ms`;
    console.log(line);
    queue = queue.then(async () => {
      await mkdir(directory, { recursive: true });
      await appendFile(file, line + '\n');
    }).catch(error => console.error('Logging error:', error));
  });
}
