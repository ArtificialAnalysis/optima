import { writeFile } from 'node:fs/promises';

const url = 'https://github.com/ArtificialAnalysis/optima/releases/latest/download/reference.json';
const response = await fetch(url);
if (!response.ok) throw new Error(`${url} answered ${response.status}`);
const reference = await response.json();
if (!Array.isArray(reference.commands) || reference.commands.length === 0) {
  throw new Error(`${url} has no commands`);
}
await writeFile(new URL('../src/reference.json', import.meta.url), JSON.stringify(reference, null, 2));
console.log(`reference.json: ${reference.commands.length} commands`);
