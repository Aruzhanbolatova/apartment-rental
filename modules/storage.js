import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const file = fileURLToPath(new URL('../data/listings.json', import.meta.url));
let queue = Promise.resolve();
function exclusive(action) {
  const result = queue.then(action);
  queue = result.catch(() => {});
  return result;
}
async function readData() {
  try {
    const data = JSON.parse(await readFile(file, 'utf8'));
    if (!Array.isArray(data)) throw new Error('Expected an array');
    return data;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, '[]');
    return [];
  }
}
export function getAll() { return exclusive(readData); }
export async function getById(id) {
  return (await getAll()).find(item => String(item.id) === id);
}
export function create(data) {
  return exclusive(async () => {
    const items = await readData();
    const id = Math.max(0, ...items.map(item => item.id)) + 1;
    const item = { id, ...data };
    items.push(item);
    await writeFile(file, JSON.stringify(items, null, 2));
    return item;
  });
}
