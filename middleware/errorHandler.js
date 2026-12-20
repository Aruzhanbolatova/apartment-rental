import { HttpError } from '../utils/httpError.js';
export function notFound(req, res, next) {
  next(new HttpError(404, 'Route not found'));
}
export function methodNotAllowed(allow) {
  return (req, res, next) => {
    res.setHeader('Allow', allow);
    next(new HttpError(405, 'Method not allowed'));
  };
}
const labels = { 400: 'Bad Request', 404: 'Not Found', 405: 'Method Not Allowed', 409: 'Conflict', 413: 'Payload Too Large', 500: 'Internal Server Error' };
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  const status = err instanceof HttpError ? err.status : err.type === 'entity.parse.failed' ? 400 : err.type === 'entity.too.large' ? 413 : 500;
  if (status === 500) console.error(err);
  const message = status === 500 ? 'An unexpected server error occurred' : err.type === 'entity.parse.failed' ? 'Invalid JSON' : err.message;
  const body = { error: err.details ? 'Validation failed' : labels[status], message, requestId: req.requestId };
  if (err.details) body.details = err.details;
  res.status(status).json(body);
}
