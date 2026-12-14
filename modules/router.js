import { readFile } from 'node:fs/promises';
import { URL } from 'node:url';
import { getAll, getById, create } from './storage.js';
function json(res, status, data, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...headers });
  res.end(JSON.stringify(data));
}
function error(res, status, message, headers) { return json(res, status, { error: message }, headers); }
function validate(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return 'Expected a JSON object';
  if (typeof data.title !== 'string' || !data.title.trim()) return 'Title is required';
  if (typeof data.city !== 'string' || !data.city.trim()) return 'City is required';
  if (!['Astana','Almaty','Shymkent','Karaganda','Uralsk','Aktobe','Atyrau','Aktau','Pavlodar','Semey','Oskemen','Kostanay','Kyzylorda','Taraz','Petropavl','Kokshetau','Turkistan','Taldykorgan','Zhezkazgan','Konaev'].some(city => city.toLowerCase() === data.city.trim().toLowerCase())) return 'Choose a supported city in Kazakhstan';
  if (!Number.isInteger(data.rooms) || data.rooms < 1) return 'Rooms must be a positive integer';
  if (!Number.isFinite(data.pricePerMonth) || data.pricePerMonth <= 0) return 'Monthly price must be positive';
  if (typeof data.furnished !== 'boolean') return 'Furnished must be a boolean';
}
const staticFiles = { '/': ['index.html','text/html'], '/style.css': ['style.css','text/css'], '/app.js': ['app.js','text/javascript'] };
for (let i = 1; i <= 9; i++) staticFiles[`/images/interior-${i}.webp`] = [`images/interior-${i}.webp`, 'image/webp'];
export async function route(req, res) {
  try {
    const { pathname, searchParams } = new URL(req.url, 'http://localhost');
    const method = req.method;
    const isList = pathname === '/api/listings';
    const match = pathname.match(/^\/api\/listings\/([^/]+)$/);
    if (isList || match) {
      const allow = isList ? 'GET, POST' : 'GET';
      if (!allow.split(', ').includes(method)) return error(res, 405, 'Method Not Allowed', { Allow: allow });
      if (method === 'GET') {
        if (match) {
          const item = await getById(match[1]);
          return item ? json(res, 200, item) : error(res, 404, `Listing with id ${match[1]} not found`);
        }
        const city = searchParams.get('city');
        let items = await getAll();
        if (city !== null) items = items.filter(item => item.city.toLowerCase() === city.trim().toLowerCase());
        return json(res, 200, items);
      }
      let body = '';
      for await (const chunk of req) body += chunk.toString();
      let data;
      try { data = JSON.parse(body); } catch { return error(res, 400, 'Invalid JSON'); }
      const message = validate(data);
      if (message) return error(res, 400, message);
      const { title, city, rooms, pricePerMonth, furnished } = data;
      return json(res, 201, await create({ title: title.trim(), city: city.trim(), rooms, pricePerMonth, furnished }));
    }
    if (method === 'GET' && Object.hasOwn(staticFiles, pathname)) {
      const [file, type] = staticFiles[pathname];
      const content = await readFile(new URL(`../public/${file}`, import.meta.url));
      res.writeHead(200, { 'Content-Type': type.startsWith('image/') ? type : `${type}; charset=utf-8` });
      return res.end(content);
    }
    if (pathname === '/api' || pathname.startsWith('/api/')) return error(res, 404, 'API path not found');
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end('<h1>404 Not Found</h1><a href="/">Back to home</a>');
  } catch (err) {
    console.error(err);
    if (!res.headersSent) error(res, 500, 'Internal Server Error');
    else res.end();
  }
}
