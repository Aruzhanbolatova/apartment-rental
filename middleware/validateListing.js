import { HttpError } from '../utils/httpError.js';
import { checkListing } from '../utils/listingValidation.js';
export function validateListing(req, res, next) {
  try { req.validated = checkListing(req.body, req.method === 'PATCH'); next(); }
  catch (err) { next(err); }
}
export function validateViewing(req, res, next) {
  const name = req.body?.name;
  const date = req.body?.date;
  if (typeof name !== 'string' || !name.trim() || name.length > 100 || typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0,10) !== date || date < new Date().toISOString().slice(0,10)) return next(new HttpError(400, 'Enter a name and a valid viewing date (today or later)'));
  req.validated = { name: name.trim(), date };
  next();
}
