import http from 'node:http';
import { route } from './modules/router.js';
import { logRequest } from './modules/logger.js';
const port = process.env.PORT || 3000;
const server = http.createServer((req, res) => {
  logRequest(req, res);
  route(req, res);
});
server.listen(port, () => console.log(`Server running at http://localhost:${port}`));
