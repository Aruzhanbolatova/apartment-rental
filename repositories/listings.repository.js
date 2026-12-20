import { readFile, writeFile, rename } from 'node:fs/promises';
const file = new URL('../data/listings.json', import.meta.url);
const viewingFile = new URL('../data/viewings.json', import.meta.url);
let queue = Promise.resolve();
async function read(path) {
  const data = JSON.parse(await readFile(path, 'utf8'));
  if (!Array.isArray(data)) throw new Error('Expected an array in storage');
  return data;
}
async function write(path, data) {
  const temp = new URL(path.href + '.tmp');
  await writeFile(temp, JSON.stringify(data, null, 2) + '\n');
  await rename(temp, path);
}
function exclusive(action) {
  const result = queue.then(action);
  queue = result.catch(() => {});
  return result;
}
export const getAll = () => read(file);
export const getViewings = () => read(viewingFile);
export function changeListings(action) {
  return exclusive(async () => {
    const items = await read(file);
    const viewings = await read(viewingFile);
    const result = action(items, viewings);
    await write(file, items);
    return result;
  });
}
export function changeViewings(action) {
  return exclusive(async () => {
    const items = await read(file);
    const viewings = await read(viewingFile);
    const result = action(viewings, items);
    await write(viewingFile, viewings);
    return result;
  });
}
