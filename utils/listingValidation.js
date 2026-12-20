import { HttpError } from './httpError.js';
export const cities = ['Astana','Almaty','Shymkent','Karaganda','Uralsk','Aktobe','Atyrau','Aktau','Pavlodar','Semey','Oskemen','Kostanay','Kyzylorda','Taraz','Petropavl','Kokshetau','Turkistan','Taldykorgan','Zhezkazgan','Konaev'];
const fields = ['title', 'city', 'rooms', 'pricePerMonth', 'furnished'];
export function checkListing(body, partial = false) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Expected a JSON object');
  const details = [];
  const add = (field, message) => details.push({ field, message });
  const data = {};
  for (const key of Object.keys(body)) if (!fields.includes(key)) add(key, key === 'id' ? 'ID is protected' : 'Unknown field');
  if (partial && !Object.keys(body).length) add('body', 'Provide at least one field');
  for (const field of fields) {
    if (!Object.hasOwn(body, field)) { if (!partial) add(field, 'Required field'); continue; }
    const value = body[field];
    if (field === 'title') {
      if (typeof value !== 'string' || !value.trim() || value.trim().length > 120) add(field, 'Title must contain 1–120 characters');
      else data[field] = value.trim();
    } else if (field === 'city') {
      const city = typeof value === 'string' && cities.find(c => c.toLowerCase() === value.trim().toLowerCase());
      if (!city) add(field, 'Choose a supported city in Kazakhstan'); else data[field] = city;
    } else if (field === 'rooms') {
      if (!Number.isInteger(value) || value < 1 || value > 20) add(field, 'Rooms must be an integer from 1 to 20'); else data[field] = value;
    } else if (field === 'pricePerMonth') {
      if (!Number.isFinite(value) || value <= 0 || value > 100000000) add(field, 'Price must be positive and at most 100000000 KZT'); else data[field] = value;
    } else if (typeof value !== 'boolean') add(field, 'Furnished must be a boolean'); else data[field] = value;
  }
  if (details.length) throw new HttpError(400, 'Invalid listing data', details);
  return data;
}
