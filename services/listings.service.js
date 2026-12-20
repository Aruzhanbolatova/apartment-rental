import { randomUUID } from 'node:crypto';
import * as repo from '../repositories/listings.repository.js';
import { HttpError } from '../utils/httpError.js';
import { checkListing, cities } from '../utils/listingValidation.js';
function find(items, id) {
  const item = items.find(item => String(item.id) === String(id));
  if (!item) throw new HttpError(404, `Listing with ID ${id} not found`);
  return item;
}
function positive(value, name, fallback, max = Number.MAX_SAFE_INTEGER) {
  if (value === undefined) return fallback;
  if (typeof value !== 'string' || !/^\d+$/.test(value) || !Number.isSafeInteger(Number(value)) || Number(value) < 1 || Number(value) > max) throw new HttpError(400, `Invalid ${name}`);
  return Number(value);
}
export async function list(query) {
  const allowed = ['city','search','sort','order','page','limit'];
  for (const key of Object.keys(query)) if (!allowed.includes(key) || typeof query[key] !== 'string') throw new HttpError(400, `Invalid query parameter: ${key}`);
  const { city, search, sort = 'id', order = 'asc' } = query;
  if (city !== undefined && !cities.some(c => c.toLowerCase() === city.trim().toLowerCase())) throw new HttpError(400, 'Invalid city');
  if (search !== undefined && !search.trim()) throw new HttpError(400, 'Search cannot be empty');
  if (!['id','rooms','pricePerMonth','title'].includes(sort) || !['asc','desc'].includes(order)) throw new HttpError(400, 'Invalid sort or order');
  const page = positive(query.page, 'page', 1);
  const limit = positive(query.limit, 'limit', 9, 100);
  let items = await repo.getAll();
  if (city) items = items.filter(i => i.city.toLowerCase() === city.trim().toLowerCase());
  if (search) items = items.filter(i => `${i.title} ${i.city}`.toLowerCase().includes(search.trim().toLowerCase()));
  items.sort((a,b) => (typeof a[sort] === 'number' && typeof b[sort] === 'number' ? a[sort] - b[sort] : String(a[sort]).localeCompare(String(b[sort]), undefined, {numeric:true})) * (order === 'asc' ? 1 : -1));
  const totalItems = items.length;
  return { data: items.slice((page-1)*limit, page*limit), pagination: {page, limit, totalItems, totalPages: Math.ceil(totalItems/limit)} };
}
export async function get(id) { return find(await repo.getAll(), id); }
export function create(data) { return repo.changeListings(items => { const item = {id: randomUUID(), ...data}; items.push(item); return item; }); }
export function update(id, data, partial) {
  return repo.changeListings(items => {
    const current = find(items, id);
    const {id: existingId, ...fields} = current;
    const updated = {id: existingId, ...checkListing(partial ? {...fields, ...data} : data)};
    items[items.indexOf(current)] = updated;
    return updated;
  });
}
export function remove(id) { return repo.changeListings((items, viewings) => {
  const item = find(items, id);
  if (viewings.some(v => String(v.listingId) === String(id))) throw new HttpError(409, 'Cannot delete a listing with a viewing request');
  items.splice(items.indexOf(item), 1);
}); }
export async function stats() {
  const items = await repo.getAll();
  const viewings = await repo.getViewings();
  return {total:items.length, cities:new Set(items.map(i=>i.city)).size, averagePrice:items.length ? Math.round(items.reduce((sum,i)=>sum+i.pricePerMonth,0)/items.length) : 0, viewingRequests:viewings.length};
}
export function requestViewing(id, data) { return repo.changeViewings((viewings, items) => {
  const item = find(items,id);
  if (viewings.some(v=>String(v.listingId)===String(id) && v.date===data.date && v.name.toLowerCase()===data.name.toLowerCase())) throw new HttpError(409,'This viewing request already exists');
  const viewing = {id:randomUUID(), listingId:item.id, ...data}; viewings.push(viewing); return viewing;
}); }
